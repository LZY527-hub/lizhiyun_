/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台用户管理：搜索、角色/状态筛选、分页、新增/编辑弹层与删除
 * 依赖：../js/li_api.js、../js/li_common.js、li_admin_common.js
 */

/* ============================================================
 * 一、状态与工具
 * ============================================================ */
const li_user_state = {
  li_page: 1,
  li_page_size: 10,
  li_keyword: '',
  li_role: '',
  li_status: ''
};

let li_user_editing_id = null;

function li_user_q(li_id) {
  return document.getElementById(li_id);
}

function li_user_show_error(li_message) {
  const li_error = li_user_q('li_user_form_error');
  li_error.textContent = li_message || '';
  li_error.classList.toggle('li_show', Boolean(li_message));
  if (li_message) console.error('[li_admin_users] 表单校验', li_message);
}

/* ============================================================
 * 二、列表与分页
 * ============================================================ */
function li_user_render_rows(li_list) {
  const li_box = li_user_q('li_user_table');
  if (!li_list.length) {
    li_box.innerHTML = '<div class="li_admin_empty">暂无数据</div>';
    return;
  }

  const li_rows = li_list.map((li_item) => {
    const li_is_admin = li_item.li_role === 'admin';
    const li_is_enabled = Number(li_item.li_status) === 1;
    return `
      <tr>
        <td>${li_escape_html(li_item.li_id)}</td>
        <td>${li_escape_html(li_item.li_username || '')}</td>
        <td>${li_escape_html(li_item.li_nickname || '')}</td>
        <td class="li_admin_cell_email">${li_escape_html(li_item.li_email || '')}</td>
        <td><span class="li_admin_badge${li_is_admin ? ' li_on' : ''}">${li_is_admin ? '管理员' : '普通用户'}</span></td>
        <td><span class="li_admin_badge${li_is_enabled ? ' li_on' : ' li_off'}">${li_is_enabled ? '正常' : '禁用'}</span></td>
        <td>${li_escape_html(li_format_date(li_item.li_created_at))}</td>
        <td>
          <div class="li_admin_row_actions">
            <button type="button" class="li_admin_btn li_admin_btn_sm" data-li-action="edit" data-li-id="${li_item.li_id}">编辑</button>
            <button type="button" class="li_admin_btn li_admin_btn_sm li_danger" data-li-action="delete" data-li-id="${li_item.li_id}">删除</button>
          </div>
        </td>
      </tr>`;
  }).join('');

  li_box.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>ID</th><th>用户名</th><th>昵称</th><th>邮箱</th>
          <th>角色</th><th>状态</th><th>注册时间</th><th>操作</th>
        </tr>
      </thead>
      <tbody>${li_rows}</tbody>
    </table>`;
}

async function li_user_load_list(li_page) {
  li_user_state.li_page = Math.max(1, Number(li_page) || 1);
  const li_box = li_user_q('li_user_table');

  const li_params = new URLSearchParams();
  li_params.set('page', li_user_state.li_page);
  li_params.set('pageSize', li_user_state.li_page_size);
  if (li_user_state.li_keyword) li_params.set('keyword', li_user_state.li_keyword);
  if (li_user_state.li_role) li_params.set('role', li_user_state.li_role);
  if (li_user_state.li_status !== '') li_params.set('status', li_user_state.li_status);

  li_box.innerHTML = '<div class="li_admin_empty">加载中…</div>';

  try {
    const li_data = await li_admin_request(`/users?${li_params.toString()}`);
    const li_list = (li_data && li_data.li_list) || [];
    console.log('[li_admin_users] 列表数据', li_data);

    if (!li_list.length && li_user_state.li_page > 1) {
      li_user_load_list(li_user_state.li_page - 1);
      return;
    }

    li_user_render_rows(li_list);
    li_admin_render_pager(li_user_q('li_user_pager'), {
      total: li_data.li_total,
      page: li_data.li_page,
      pageSize: li_data.li_pageSize
    }, li_user_load_list);
  } catch (li_err) {
    console.error('[li_admin_users] 列表加载失败', li_err);
    li_box.innerHTML = `<div class="li_admin_empty">${li_escape_html(li_err.message || '列表加载失败，请稍后重试')}</div>`;
    li_toast(li_err.message || '列表加载失败', 'error');
  }
}

/* ============================================================
 * 三、弹层：新增与编辑
 * ============================================================ */
function li_user_close_modal() {
  li_user_q('li_user_modal').classList.remove('li_show');
}

function li_user_set_username_readonly(li_readonly) {
  const li_username = li_user_q('li_user_username');
  li_username.readOnly = Boolean(li_readonly);
  li_username.classList.toggle('li_readonly', Boolean(li_readonly));
  li_user_q('li_user_username_note').textContent = li_readonly
    ? '编辑时用户名不可修改'
    : '4-16 位字母、数字或下划线';
}

function li_user_open_create() {
  li_user_editing_id = null;
  li_user_q('li_user_form').reset();
  li_user_q('li_user_role').value = 'user';
  li_user_q('li_user_status').value = '1';
  li_user_set_username_readonly(false);
  li_user_q('li_user_modal_title').textContent = '新增用户';
  li_user_show_error('');
  li_user_q('li_user_modal').classList.add('li_show');
}

async function li_user_open_edit(li_id) {
  try {
    const li_data = await li_admin_request(`/users/${li_id}`);
    const li_detail = (li_data && li_data.li_detail) || {};
    console.log('[li_admin_users] 用户详情', li_detail);

    li_user_editing_id = li_detail.li_id || li_id;
    li_user_set_username_readonly(true);
    li_user_q('li_user_username').value = li_detail.li_username || '';
    li_user_q('li_user_password').value = '';
    li_user_q('li_user_nickname').value = li_detail.li_nickname || '';
    li_user_q('li_user_email').value = li_detail.li_email || '';
    li_user_q('li_user_role').value = li_detail.li_role === 'admin' ? 'admin' : 'user';
    li_user_q('li_user_status').value = String(Number(li_detail.li_status) === 1 ? 1 : 0);

    li_user_q('li_user_modal_title').textContent = '编辑用户';
    li_user_show_error('');
    li_user_q('li_user_modal').classList.add('li_show');
  } catch (li_err) {
    console.error('[li_admin_users] 详情加载失败', li_err);
    li_toast(li_err.message || '用户详情加载失败', 'error');
  }
}

async function li_user_submit(li_event) {
  li_event.preventDefault();

  const li_password = li_user_q('li_user_password').value;
  const li_payload = {
    li_username: li_user_q('li_user_username').value.trim(),
    li_nickname: li_user_q('li_user_nickname').value.trim(),
    li_email: li_user_q('li_user_email').value.trim(),
    li_role: li_user_q('li_user_role').value,
    li_status: Number(li_user_q('li_user_status').value)
  };

  const li_is_edit = Boolean(li_user_editing_id);
  if (!li_payload.li_username) return li_user_show_error('请输入用户名');
  if (!li_is_edit && !li_password) return li_user_show_error('新增用户时请输入密码');
  if (li_password && !/^(?=.*[A-Za-z])(?=.*\d).{6,20}$/.test(li_password)) {
    return li_user_show_error('密码需为 6-20 位且同时包含字母和数字');
  }
  if (!li_payload.li_nickname) return li_user_show_error('请输入昵称');
  if (li_payload.li_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(li_payload.li_email)) {
    return li_user_show_error('邮箱格式不正确');
  }
  if (li_password) li_payload.li_password = li_password;

  const li_submit = li_user_q('li_user_submit');
  li_submit.disabled = true;
  li_submit.textContent = '保存中…';
  li_user_show_error('');

  try {
    const li_path = li_is_edit ? `/users/${li_user_editing_id}` : '/users';
    const li_data = await li_admin_request(li_path, {
      method: li_is_edit ? 'PUT' : 'POST',
      body: li_payload
    });
    console.log('[li_admin_users] 保存成功', li_data);
    li_toast(li_is_edit ? '用户已更新' : '用户已新增', 'success');
    li_user_close_modal();
    li_user_load_list(li_user_state.li_page);
  } catch (li_err) {
    console.error('[li_admin_users] 保存失败', li_err);
    li_user_show_error(li_err.message || '保存失败，请稍后重试');
    li_toast(li_err.message || '保存失败', 'error');
  } finally {
    li_submit.disabled = false;
    li_submit.textContent = '保存';
  }
}

/* ============================================================
 * 四、删除与事件绑定
 * ============================================================ */
async function li_user_delete(li_id) {
  if (!(await li_admin_confirm('确定删除这个用户吗？删除后不可恢复。'))) return;

  try {
    await li_admin_request(`/users/${li_id}`, { method: 'DELETE' });
    console.log('[li_admin_users] 删除成功', li_id);
    li_toast('删除成功', 'success');
    li_user_load_list(li_user_state.li_page);
  } catch (li_err) {
    console.error('[li_admin_users] 删除失败', li_err);
    li_toast(li_err.message || '删除失败', 'error');
  }
}

function li_user_bind_events() {
  li_user_q('li_user_search_form').addEventListener('submit', (li_event) => {
    li_event.preventDefault();
    li_user_state.li_keyword = li_user_q('li_user_keyword').value.trim();
    li_user_state.li_role = li_user_q('li_user_filter_role').value;
    li_user_state.li_status = li_user_q('li_user_filter_status').value;
    li_user_load_list(1);
  });

  li_user_q('li_user_filter_role').addEventListener('change', () => {
    li_user_state.li_role = li_user_q('li_user_filter_role').value;
    li_user_load_list(1);
  });

  li_user_q('li_user_filter_status').addEventListener('change', () => {
    li_user_state.li_status = li_user_q('li_user_filter_status').value;
    li_user_load_list(1);
  });

  li_user_q('li_user_add').addEventListener('click', li_user_open_create);
  li_user_q('li_user_form').addEventListener('submit', li_user_submit);
  li_user_q('li_user_table').addEventListener('click', (li_event) => {
    const li_btn = li_event.target.closest('button[data-li-action]');
    if (!li_btn) return;
    const li_id = li_btn.dataset.liId;
    if (li_btn.dataset.liAction === 'edit') li_user_open_edit(li_id);
    if (li_btn.dataset.liAction === 'delete') li_user_delete(li_id);
  });

  li_user_q('li_user_modal').querySelectorAll('[data-li-close]').forEach((li_btn) => {
    li_btn.addEventListener('click', li_user_close_modal);
  });
  li_user_q('li_user_modal').addEventListener('click', (li_event) => {
    if (li_event.target === li_user_q('li_user_modal')) li_user_close_modal();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (!li_admin_guard()) return;
  li_admin_mount('users');

  li_user_bind_events();
  li_user_load_list(1);
});
