/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台训练计划管理：搜索、分页、新增/编辑弹层与删除
 * 依赖：../js/li_api.js、../js/li_common.js、li_admin_common.js
 */

/* ============================================================
 * 一、状态与工具
 * ============================================================ */
const li_plan_state = {
  li_page: 1,
  li_page_size: 10,
  li_keyword: ''
};

let li_plan_editing_id = null;

function li_plan_q(li_id) {
  return document.getElementById(li_id);
}

function li_plan_show_error(li_message) {
  const li_error = li_plan_q('li_plan_form_error');
  li_error.textContent = li_message || '';
  li_error.classList.toggle('li_show', Boolean(li_message));
  if (li_message) console.error('[li_admin_plans] 表单校验', li_message);
}

/* ============================================================
 * 二、列表与分页
 * ============================================================ */
function li_plan_render_rows(li_list) {
  const li_box = li_plan_q('li_plan_table');
  if (!li_list.length) {
    li_box.innerHTML = '<div class="li_admin_empty">暂无数据</div>';
    return;
  }

  const li_rows = li_list.map((li_item) => `
    <tr>
      <td>${li_escape_html(li_item.li_id)}</td>
      <td class="li_admin_cell_name">${li_escape_html(li_item.li_name)}</td>
      <td>${li_escape_html(li_item.li_goal || '')}</td>
      <td>${li_escape_html(li_item.li_level || '')}</td>
      <td>${li_escape_html(li_item.li_weeks == null ? '' : li_item.li_weeks)}<span class="li_admin_plan_unit">周</span></td>
      <td>${li_escape_html(li_item.li_days_per_week == null ? '' : li_item.li_days_per_week)}<span class="li_admin_plan_unit">天</span></td>
      <td>${li_escape_html(li_item.li_duration_min == null ? '' : li_item.li_duration_min)}<span class="li_admin_plan_unit">分钟</span></td>
      <td>
        <div class="li_admin_row_actions">
          <button type="button" class="li_admin_btn li_admin_btn_sm" data-li-action="edit" data-li-id="${li_item.li_id}">编辑</button>
          <button type="button" class="li_admin_btn li_admin_btn_sm li_danger" data-li-action="delete" data-li-id="${li_item.li_id}">删除</button>
        </div>
      </td>
    </tr>`).join('');

  li_box.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>ID</th><th>名称</th><th>目标</th><th>适合人群</th>
          <th>周期</th><th>每周天数</th><th>单次时长</th><th>操作</th>
        </tr>
      </thead>
      <tbody>${li_rows}</tbody>
    </table>`;
}

async function li_plan_load_list(li_page) {
  li_plan_state.li_page = Math.max(1, Number(li_page) || 1);
  const li_box = li_plan_q('li_plan_table');

  const li_params = new URLSearchParams();
  li_params.set('page', li_plan_state.li_page);
  li_params.set('pageSize', li_plan_state.li_page_size);
  if (li_plan_state.li_keyword) li_params.set('keyword', li_plan_state.li_keyword);

  li_box.innerHTML = '<div class="li_admin_empty">加载中…</div>';

  try {
    const li_data = await li_admin_request(`/plans?${li_params.toString()}`);
    const li_list = (li_data && li_data.li_list) || [];
    console.log('[li_admin_plans] 列表数据', li_data);

    if (!li_list.length && li_plan_state.li_page > 1) {
      li_plan_load_list(li_plan_state.li_page - 1);
      return;
    }

    li_plan_render_rows(li_list);
    li_admin_render_pager(li_plan_q('li_plan_pager'), {
      total: li_data.li_total,
      page: li_data.li_page,
      pageSize: li_data.li_pageSize
    }, li_plan_load_list);
  } catch (li_err) {
    console.error('[li_admin_plans] 列表加载失败', li_err);
    li_box.innerHTML = `<div class="li_admin_empty">${li_escape_html(li_err.message || '列表加载失败，请稍后重试')}</div>`;
    li_toast(li_err.message || '列表加载失败', 'error');
  }
}

/* ============================================================
 * 三、弹层：新增与编辑
 * ============================================================ */
function li_plan_close_modal() {
  li_plan_q('li_plan_modal').classList.remove('li_show');
}

function li_plan_open_create() {
  li_plan_editing_id = null;
  li_plan_q('li_plan_form').reset();
  li_plan_q('li_plan_weeks').value = '4';
  li_plan_q('li_plan_days').value = '3';
  li_plan_q('li_plan_duration').value = '40';
  li_plan_q('li_plan_modal_title').textContent = '新增计划';
  li_plan_show_error('');
  li_plan_q('li_plan_modal').classList.add('li_show');
}

async function li_plan_open_edit(li_id) {
  try {
    const li_data = await li_admin_request(`/plans/${li_id}`);
    const li_detail = (li_data && li_data.li_detail) || {};
    console.log('[li_admin_plans] 计划详情', li_detail);

    li_plan_editing_id = li_detail.li_id || li_id;
    li_plan_q('li_plan_name').value = li_detail.li_name || '';
    li_plan_q('li_plan_goal').value = li_detail.li_goal || '';
    li_plan_q('li_plan_level').value = li_detail.li_level || '';
    li_plan_q('li_plan_weeks').value = li_detail.li_weeks == null ? '' : li_detail.li_weeks;
    li_plan_q('li_plan_days').value = li_detail.li_days_per_week == null ? '' : li_detail.li_days_per_week;
    li_plan_q('li_plan_duration').value = li_detail.li_duration_min == null ? '' : li_detail.li_duration_min;
    li_plan_q('li_plan_description').value = li_detail.li_description || '';
    li_plan_q('li_plan_schedule').value = li_detail.li_schedule || '';

    li_plan_q('li_plan_modal_title').textContent = '编辑计划';
    li_plan_show_error('');
    li_plan_q('li_plan_modal').classList.add('li_show');
  } catch (li_err) {
    console.error('[li_admin_plans] 详情加载失败', li_err);
    li_toast(li_err.message || '计划详情加载失败', 'error');
  }
}

async function li_plan_submit(li_event) {
  li_event.preventDefault();

  const li_payload = {
    li_name: li_plan_q('li_plan_name').value.trim(),
    li_goal: li_plan_q('li_plan_goal').value.trim(),
    li_level: li_plan_q('li_plan_level').value.trim(),
    li_weeks: Number(li_plan_q('li_plan_weeks').value),
    li_days_per_week: Number(li_plan_q('li_plan_days').value),
    li_duration_min: Number(li_plan_q('li_plan_duration').value),
    li_description: li_plan_q('li_plan_description').value.trim(),
    li_schedule: li_plan_q('li_plan_schedule').value.trim()
  };

  if (!li_payload.li_name) return li_plan_show_error('请输入计划名称');
  if (!li_payload.li_goal) return li_plan_show_error('请输入训练目标');
  if (!li_payload.li_level) return li_plan_show_error('请输入适合人群');
  if (!(li_payload.li_weeks > 0)) return li_plan_show_error('周期周数需大于 0');
  if (!(li_payload.li_days_per_week > 0)) return li_plan_show_error('每周训练天数需大于 0');
  if (!(li_payload.li_duration_min > 0)) return li_plan_show_error('单次时长需大于 0');
  if (!li_payload.li_description) return li_plan_show_error('请输入计划说明');
  if (!li_payload.li_schedule) return li_plan_show_error('请输入每周安排');

  const li_is_edit = Boolean(li_plan_editing_id);
  const li_submit = li_plan_q('li_plan_submit');
  li_submit.disabled = true;
  li_submit.textContent = '保存中…';
  li_plan_show_error('');

  try {
    const li_path = li_is_edit ? `/plans/${li_plan_editing_id}` : '/plans';
    const li_data = await li_admin_request(li_path, {
      method: li_is_edit ? 'PUT' : 'POST',
      body: li_payload
    });
    console.log('[li_admin_plans] 保存成功', li_data);
    li_toast(li_is_edit ? '计划已更新' : '计划已新增', 'success');
    li_plan_close_modal();
    li_plan_load_list(li_plan_state.li_page);
  } catch (li_err) {
    console.error('[li_admin_plans] 保存失败', li_err);
    li_plan_show_error(li_err.message || '保存失败，请稍后重试');
    li_toast(li_err.message || '保存失败', 'error');
  } finally {
    li_submit.disabled = false;
    li_submit.textContent = '保存';
  }
}

/* ============================================================
 * 四、删除与事件绑定
 * ============================================================ */
async function li_plan_delete(li_id) {
  if (!(await li_admin_confirm('确定删除这个训练计划吗？删除后不可恢复。'))) return;

  try {
    await li_admin_request(`/plans/${li_id}`, { method: 'DELETE' });
    console.log('[li_admin_plans] 删除成功', li_id);
    li_toast('删除成功', 'success');
    li_plan_load_list(li_plan_state.li_page);
  } catch (li_err) {
    console.error('[li_admin_plans] 删除失败', li_err);
    li_toast(li_err.message || '删除失败', 'error');
  }
}

function li_plan_bind_events() {
  li_plan_q('li_plan_search_form').addEventListener('submit', (li_event) => {
    li_event.preventDefault();
    li_plan_state.li_keyword = li_plan_q('li_plan_keyword').value.trim();
    li_plan_load_list(1);
  });

  li_plan_q('li_plan_add').addEventListener('click', li_plan_open_create);
  li_plan_q('li_plan_form').addEventListener('submit', li_plan_submit);
  li_plan_q('li_plan_table').addEventListener('click', (li_event) => {
    const li_btn = li_event.target.closest('button[data-li-action]');
    if (!li_btn) return;
    const li_id = li_btn.dataset.liId;
    if (li_btn.dataset.liAction === 'edit') li_plan_open_edit(li_id);
    if (li_btn.dataset.liAction === 'delete') li_plan_delete(li_id);
  });

  li_plan_q('li_plan_modal').querySelectorAll('[data-li-close]').forEach((li_btn) => {
    li_btn.addEventListener('click', li_plan_close_modal);
  });
  li_plan_q('li_plan_modal').addEventListener('click', (li_event) => {
    if (li_event.target === li_plan_q('li_plan_modal')) li_plan_close_modal();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (!li_admin_guard()) return;
  li_admin_mount('plans');

  li_plan_bind_events();
  li_plan_load_list(1);
});
