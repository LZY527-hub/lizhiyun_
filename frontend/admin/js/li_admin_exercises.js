/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台动作管理：搜索、部位/难度筛选、分页、新增/编辑弹层与删除
 * 依赖：../js/li_api.js、../js/li_common.js、li_admin_common.js
 */

/* ============================================================
 * 一、状态与工具
 * ============================================================ */
const LI_EXERCISE_BODY_PARTS = ['全身', '核心', '背部', '胸部', '腿部', '臀部'];

const li_exercise_state = {
  li_page: 1,
  li_page_size: 10,
  li_keyword: '',
  li_body_part: '',
  li_difficulty: ''
};

let li_exercise_editing_id = null;

function li_exercise_q(li_id) {
  return document.getElementById(li_id);
}

function li_exercise_show_error(li_message) {
  const li_error = li_exercise_q('li_exercise_form_error');
  li_error.textContent = li_message || '';
  li_error.classList.toggle('li_show', Boolean(li_message));
  if (li_message) console.error('[li_admin_exercises] 表单校验', li_message);
}

function li_exercise_level_class(li_level) {
  if (li_level === '入门') return ' li_level_1';
  if (li_level === '高阶') return ' li_level_3';
  return ' li_level_2';
}

/* ============================================================
 * 二、部位下拉（来自前台动作接口的 li_bodyParts）
 * ============================================================ */
async function li_exercise_load_body_parts() {
  let li_parts = LI_EXERCISE_BODY_PARTS.slice();

  try {
    const li_data = await li_request('/exercises');
    if (li_data && Array.isArray(li_data.li_bodyParts) && li_data.li_bodyParts.length) {
      li_parts = li_data.li_bodyParts;
    }
    console.log('[li_admin_exercises] 部位选项', li_parts);
  } catch (li_err) {
    console.error('[li_admin_exercises] 部位加载失败，使用默认选项', li_err);
    li_toast('部位选项加载失败，已使用默认值', 'error');
  }

  const li_options = li_parts.map((li_part) => (
    `<option value="${li_escape_html(li_part)}">${li_escape_html(li_part)}</option>`
  )).join('');

  li_exercise_q('li_exercise_filter_body').innerHTML = `<option value="">全部部位</option>${li_options}`;
  li_exercise_q('li_exercise_body').innerHTML = li_options;
}

/* ============================================================
 * 三、列表与分页
 * ============================================================ */
function li_exercise_render_rows(li_list) {
  const li_box = li_exercise_q('li_exercise_table');
  if (!li_list.length) {
    li_box.innerHTML = '<div class="li_admin_empty">暂无数据</div>';
    return;
  }

  const li_rows = li_list.map((li_item) => `
    <tr>
      <td>${li_escape_html(li_item.li_id)}</td>
      <td class="li_admin_cell_name">${li_escape_html(li_item.li_name)}</td>
      <td>${li_escape_html(li_item.li_body_part || '')}</td>
      <td><span class="li_admin_badge${li_exercise_level_class(li_item.li_difficulty)}">${li_escape_html(li_item.li_difficulty || '')}</span></td>
      <td>${li_escape_html(li_item.li_equipment || '')}</td>
      <td class="li_admin_cell_target">${li_escape_html(li_item.li_target || '')}</td>
      <td>${li_escape_html(li_item.li_duration || '')}</td>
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
          <th>ID</th><th>名称</th><th>部位</th><th>难度</th>
          <th>器材</th><th>目标肌群</th><th>时长</th><th>操作</th>
        </tr>
      </thead>
      <tbody>${li_rows}</tbody>
    </table>`;
}

async function li_exercise_load_list(li_page) {
  li_exercise_state.li_page = Math.max(1, Number(li_page) || 1);
  const li_box = li_exercise_q('li_exercise_table');

  const li_params = new URLSearchParams();
  li_params.set('page', li_exercise_state.li_page);
  li_params.set('pageSize', li_exercise_state.li_page_size);
  if (li_exercise_state.li_keyword) li_params.set('keyword', li_exercise_state.li_keyword);
  if (li_exercise_state.li_body_part) li_params.set('bodyPart', li_exercise_state.li_body_part);
  if (li_exercise_state.li_difficulty) li_params.set('difficulty', li_exercise_state.li_difficulty);

  li_box.innerHTML = '<div class="li_admin_empty">加载中…</div>';

  try {
    const li_data = await li_admin_request(`/exercises?${li_params.toString()}`);
    const li_list = (li_data && li_data.li_list) || [];
    console.log('[li_admin_exercises] 列表数据', li_data);

    if (!li_list.length && li_exercise_state.li_page > 1) {
      li_exercise_load_list(li_exercise_state.li_page - 1);
      return;
    }

    li_exercise_render_rows(li_list);
    li_admin_render_pager(li_exercise_q('li_exercise_pager'), {
      total: li_data.li_total,
      page: li_data.li_page,
      pageSize: li_data.li_pageSize
    }, li_exercise_load_list);
  } catch (li_err) {
    console.error('[li_admin_exercises] 列表加载失败', li_err);
    li_box.innerHTML = `<div class="li_admin_empty">${li_escape_html(li_err.message || '列表加载失败，请稍后重试')}</div>`;
    li_toast(li_err.message || '列表加载失败', 'error');
  }
}

/* ============================================================
 * 四、弹层：新增与编辑
 * ============================================================ */
function li_exercise_close_modal() {
  li_exercise_q('li_exercise_modal').classList.remove('li_show');
}

function li_exercise_open_create() {
  li_exercise_editing_id = null;
  li_exercise_q('li_exercise_form').reset();
  li_exercise_q('li_exercise_difficulty').value = '入门';
  li_exercise_q('li_exercise_modal_title').textContent = '新增动作';
  li_exercise_show_error('');
  li_exercise_q('li_exercise_modal').classList.add('li_show');
}

async function li_exercise_open_edit(li_id) {
  try {
    const li_data = await li_admin_request(`/exercises/${li_id}`);
    const li_detail = (li_data && li_data.li_detail) || {};
    console.log('[li_admin_exercises] 动作详情', li_detail);

    li_exercise_editing_id = li_detail.li_id || li_id;
    li_exercise_q('li_exercise_name').value = li_detail.li_name || '';
    li_exercise_q('li_exercise_body').value = li_detail.li_body_part || '';
    li_exercise_q('li_exercise_difficulty').value = li_detail.li_difficulty || '入门';
    li_exercise_q('li_exercise_equipment').value = li_detail.li_equipment || '';
    li_exercise_q('li_exercise_target').value = li_detail.li_target || '';
    li_exercise_q('li_exercise_steps').value = li_detail.li_steps || '';
    li_exercise_q('li_exercise_tips').value = li_detail.li_tips || '';
    li_exercise_q('li_exercise_duration').value = li_detail.li_duration || '';
    li_exercise_q('li_exercise_calories').value = li_detail.li_calories || '';

    li_exercise_q('li_exercise_modal_title').textContent = '编辑动作';
    li_exercise_show_error('');
    li_exercise_q('li_exercise_modal').classList.add('li_show');
  } catch (li_err) {
    console.error('[li_admin_exercises] 详情加载失败', li_err);
    li_toast(li_err.message || '动作详情加载失败', 'error');
  }
}

async function li_exercise_submit(li_event) {
  li_event.preventDefault();

  const li_payload = {
    li_name: li_exercise_q('li_exercise_name').value.trim(),
    li_body_part: li_exercise_q('li_exercise_body').value,
    li_difficulty: li_exercise_q('li_exercise_difficulty').value,
    li_equipment: li_exercise_q('li_exercise_equipment').value.trim(),
    li_target: li_exercise_q('li_exercise_target').value.trim(),
    li_steps: li_exercise_q('li_exercise_steps').value.trim(),
    li_tips: li_exercise_q('li_exercise_tips').value.trim(),
    li_duration: li_exercise_q('li_exercise_duration').value.trim(),
    li_calories: li_exercise_q('li_exercise_calories').value.trim()
  };

  if (!li_payload.li_name) return li_exercise_show_error('请输入动作名称');
  if (!li_payload.li_body_part) return li_exercise_show_error('请选择训练部位');
  if (!li_payload.li_difficulty) return li_exercise_show_error('请选择难度');
  if (!li_payload.li_steps) return li_exercise_show_error('请输入动作步骤');
  if (!li_payload.li_tips) return li_exercise_show_error('请输入常见错误与要点');

  const li_is_edit = Boolean(li_exercise_editing_id);
  const li_submit = li_exercise_q('li_exercise_submit');
  li_submit.disabled = true;
  li_submit.textContent = '保存中…';
  li_exercise_show_error('');

  try {
    const li_path = li_is_edit ? `/exercises/${li_exercise_editing_id}` : '/exercises';
    const li_data = await li_admin_request(li_path, {
      method: li_is_edit ? 'PUT' : 'POST',
      body: li_payload
    });
    console.log('[li_admin_exercises] 保存成功', li_data);
    li_toast(li_is_edit ? '动作已更新' : '动作已新增', 'success');
    li_exercise_close_modal();
    li_exercise_load_list(li_exercise_state.li_page);
  } catch (li_err) {
    console.error('[li_admin_exercises] 保存失败', li_err);
    li_exercise_show_error(li_err.message || '保存失败，请稍后重试');
    li_toast(li_err.message || '保存失败', 'error');
  } finally {
    li_submit.disabled = false;
    li_submit.textContent = '保存';
  }
}

/* ============================================================
 * 五、删除与事件绑定
 * ============================================================ */
async function li_exercise_delete(li_id) {
  if (!(await li_admin_confirm('确定删除这个动作吗？删除后不可恢复。'))) return;

  try {
    await li_admin_request(`/exercises/${li_id}`, { method: 'DELETE' });
    console.log('[li_admin_exercises] 删除成功', li_id);
    li_toast('删除成功', 'success');
    li_exercise_load_list(li_exercise_state.li_page);
  } catch (li_err) {
    console.error('[li_admin_exercises] 删除失败', li_err);
    li_toast(li_err.message || '删除失败', 'error');
  }
}

function li_exercise_bind_events() {
  li_exercise_q('li_exercise_search_form').addEventListener('submit', (li_event) => {
    li_event.preventDefault();
    li_exercise_state.li_keyword = li_exercise_q('li_exercise_keyword').value.trim();
    li_exercise_state.li_body_part = li_exercise_q('li_exercise_filter_body').value;
    li_exercise_state.li_difficulty = li_exercise_q('li_exercise_filter_difficulty').value;
    li_exercise_load_list(1);
  });

  li_exercise_q('li_exercise_filter_body').addEventListener('change', () => {
    li_exercise_state.li_body_part = li_exercise_q('li_exercise_filter_body').value;
    li_exercise_load_list(1);
  });

  li_exercise_q('li_exercise_filter_difficulty').addEventListener('change', () => {
    li_exercise_state.li_difficulty = li_exercise_q('li_exercise_filter_difficulty').value;
    li_exercise_load_list(1);
  });

  li_exercise_q('li_exercise_add').addEventListener('click', li_exercise_open_create);
  li_exercise_q('li_exercise_form').addEventListener('submit', li_exercise_submit);
  li_exercise_q('li_exercise_table').addEventListener('click', (li_event) => {
    const li_btn = li_event.target.closest('button[data-li-action]');
    if (!li_btn) return;
    const li_id = li_btn.dataset.liId;
    if (li_btn.dataset.liAction === 'edit') li_exercise_open_edit(li_id);
    if (li_btn.dataset.liAction === 'delete') li_exercise_delete(li_id);
  });

  li_exercise_q('li_exercise_modal').querySelectorAll('[data-li-close]').forEach((li_btn) => {
    li_btn.addEventListener('click', li_exercise_close_modal);
  });
  li_exercise_q('li_exercise_modal').addEventListener('click', (li_event) => {
    if (li_event.target === li_exercise_q('li_exercise_modal')) li_exercise_close_modal();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (!li_admin_guard()) return;
  li_admin_mount('exercises');

  li_exercise_bind_events();
  li_exercise_load_body_parts();
  li_exercise_load_list(1);
});
