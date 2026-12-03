/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台文章管理：搜索、分类筛选、分页、新增/编辑弹层与删除
 * 依赖：../js/li_api.js、../js/li_common.js、li_admin_common.js
 */

/* ============================================================
 * 一、状态与工具
 * ============================================================ */
const li_article_state = {
  li_page: 1,
  li_page_size: 10,
  li_keyword: '',
  li_category_id: ''
};

let li_article_categories = [];
let li_article_editing_id = null;

function li_article_q(li_id) {
  return document.getElementById(li_id);
}

/**
 * 接口时间转 datetime-local 需要的本地时间字符串（yyyy-mm-ddThh:mm）
 */
function li_article_to_input(li_value) {
  if (!li_value) return '';
  const li_date = new Date(li_value);
  if (Number.isNaN(li_date.getTime())) {
    const li_match = String(li_value).match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/);
    return li_match ? `${li_match[1]}T${li_match[2]}` : '';
  }
  const li_pad = (li_num) => String(li_num).padStart(2, '0');
  return `${li_date.getFullYear()}-${li_pad(li_date.getMonth() + 1)}-${li_pad(li_date.getDate())}`
    + `T${li_pad(li_date.getHours())}:${li_pad(li_date.getMinutes())}`;
}

function li_article_show_error(li_message) {
  const li_error = li_article_q('li_article_form_error');
  li_error.textContent = li_message || '';
  li_error.classList.toggle('li_show', Boolean(li_message));
  if (li_message) console.error('[li_admin_articles] 表单校验', li_message);
}

/* ============================================================
 * 二、分类下拉
 * ============================================================ */
async function li_article_load_categories() {
  const li_filter = li_article_q('li_article_filter_category');
  const li_form_select = li_article_q('li_article_category');

  try {
    const li_data = await li_request('/categories');
    li_article_categories = (li_data && li_data.li_list) || [];
    console.log('[li_admin_articles] 分类加载完成', li_article_categories);

    const li_options = li_article_categories.map((li_item) => (
      `<option value="${li_item.li_id}">${li_escape_html(li_item.li_name)}</option>`
    )).join('');

    li_filter.innerHTML = `<option value="">全部分类</option>${li_options}`;
    li_form_select.innerHTML = `<option value="">请选择分类</option>${li_options}`;
  } catch (li_err) {
    console.error('[li_admin_articles] 分类加载失败', li_err);
    li_form_select.innerHTML = '<option value="">分类加载失败</option>';
    li_toast(li_err.message || '分类加载失败', 'error');
  }
}

/* ============================================================
 * 三、列表与分页
 * ============================================================ */
function li_article_render_rows(li_list) {
  const li_box = li_article_q('li_article_table');
  if (!li_list.length) {
    li_box.innerHTML = '<div class="li_admin_empty">暂无数据</div>';
    return;
  }

  const li_rows = li_list.map((li_item) => {
    const li_is_hot = Number(li_item.li_is_hot) === 1;
    return `
      <tr>
        <td>${li_escape_html(li_item.li_id)}</td>
        <td class="li_admin_cell_title">${li_escape_html(li_item.li_title)}</td>
        <td>${li_escape_html(li_item.li_category_name || '')}</td>
        <td>${li_escape_html(li_item.li_author || '')}</td>
        <td><span class="li_admin_badge${li_is_hot ? ' li_on' : ''}">${li_is_hot ? '热门' : '普通'}</span></td>
        <td>${li_escape_html(li_item.li_read_count == null ? 0 : li_item.li_read_count)}</td>
        <td>${li_escape_html(li_format_date(li_item.li_publish_time))}</td>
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
          <th>ID</th><th>标题</th><th>分类</th><th>作者</th>
          <th>热门</th><th>阅读量</th><th>发布时间</th><th>操作</th>
        </tr>
      </thead>
      <tbody>${li_rows}</tbody>
    </table>`;
}

async function li_article_load_list(li_page) {
  li_article_state.li_page = Math.max(1, Number(li_page) || 1);
  const li_box = li_article_q('li_article_table');

  const li_params = new URLSearchParams();
  li_params.set('page', li_article_state.li_page);
  li_params.set('pageSize', li_article_state.li_page_size);
  if (li_article_state.li_keyword) li_params.set('keyword', li_article_state.li_keyword);
  if (li_article_state.li_category_id) li_params.set('categoryId', li_article_state.li_category_id);

  li_box.innerHTML = '<div class="li_admin_empty">加载中…</div>';

  try {
    const li_data = await li_admin_request(`/articles?${li_params.toString()}`);
    const li_list = (li_data && li_data.li_list) || [];
    console.log('[li_admin_articles] 列表数据', li_data);

    if (!li_list.length && li_article_state.li_page > 1) {
      li_article_load_list(li_article_state.li_page - 1);
      return;
    }

    li_article_render_rows(li_list);
    li_admin_render_pager(li_article_q('li_article_pager'), {
      total: li_data.li_total,
      page: li_data.li_page,
      pageSize: li_data.li_pageSize
    }, li_article_load_list);
  } catch (li_err) {
    console.error('[li_admin_articles] 列表加载失败', li_err);
    li_box.innerHTML = `<div class="li_admin_empty">${li_escape_html(li_err.message || '列表加载失败，请稍后重试')}</div>`;
    li_toast(li_err.message || '列表加载失败', 'error');
  }
}

/* ============================================================
 * 四、弹层：新增与编辑
 * ============================================================ */
function li_article_close_modal() {
  li_article_q('li_article_modal').classList.remove('li_show');
}

function li_article_open_create() {
  li_article_editing_id = null;
  li_article_q('li_article_form').reset();
  li_article_q('li_article_hot').value = '0';
  li_article_q('li_article_modal_title').textContent = '新增文章';
  li_article_show_error('');
  li_article_q('li_article_modal').classList.add('li_show');
}

async function li_article_open_edit(li_id) {
  try {
    const li_data = await li_admin_request(`/articles/${li_id}`);
    const li_detail = (li_data && li_data.li_detail) || {};
    console.log('[li_admin_articles] 文章详情', li_detail);

    li_article_editing_id = li_detail.li_id || li_id;
    li_article_q('li_article_category').value = String(li_detail.li_category_id || '');
    li_article_q('li_article_title').value = li_detail.li_title || '';
    li_article_q('li_article_summary').value = li_detail.li_summary || '';
    li_article_q('li_article_content').value = li_detail.li_content || '';
    li_article_q('li_article_author').value = li_detail.li_author || '';
    li_article_q('li_article_hot').value = String(Number(li_detail.li_is_hot) === 1 ? 1 : 0);
    li_article_q('li_article_publish_time').value = li_article_to_input(li_detail.li_publish_time);

    li_article_q('li_article_modal_title').textContent = '编辑文章';
    li_article_show_error('');
    li_article_q('li_article_modal').classList.add('li_show');
  } catch (li_err) {
    console.error('[li_admin_articles] 详情加载失败', li_err);
    li_toast(li_err.message || '文章详情加载失败', 'error');
  }
}

async function li_article_submit(li_event) {
  li_event.preventDefault();

  const li_publish_input = li_article_q('li_article_publish_time').value;
  const li_is_edit = Boolean(li_article_editing_id);
  const li_payload = {
    li_category_id: Number(li_article_q('li_article_category').value),
    li_title: li_article_q('li_article_title').value.trim(),
    li_summary: li_article_q('li_article_summary').value.trim(),
    li_content: li_article_q('li_article_content').value.trim(),
    li_author: li_article_q('li_article_author').value.trim(),
    li_is_hot: Number(li_article_q('li_article_hot').value)
  };

  if (li_publish_input) {
    li_payload.li_publish_time = `${li_publish_input.replace('T', ' ')}:00`;
  } else if (!li_is_edit) {
    // 新增且未填写发布时间时，显式传当前时间（与数据库默认值 NOW() 等价，避免后端绑定空值）
    const li_now = new Date();
    const li_pad = (li_num) => String(li_num).padStart(2, '0');
    li_payload.li_publish_time = `${li_now.getFullYear()}-${li_pad(li_now.getMonth() + 1)}-${li_pad(li_now.getDate())}`
      + ` ${li_pad(li_now.getHours())}:${li_pad(li_now.getMinutes())}:${li_pad(li_now.getSeconds())}`;
  }

  if (!li_payload.li_category_id) return li_article_show_error('请选择文章分类');
  if (!li_payload.li_title) return li_article_show_error('请输入文章标题');
  if (!li_payload.li_content) return li_article_show_error('请输入文章正文');

  const li_submit = li_article_q('li_article_submit');
  li_submit.disabled = true;
  li_submit.textContent = '保存中…';
  li_article_show_error('');

  try {
    const li_path = li_is_edit ? `/articles/${li_article_editing_id}` : '/articles';
    const li_data = await li_admin_request(li_path, {
      method: li_is_edit ? 'PUT' : 'POST',
      body: li_payload
    });
    console.log('[li_admin_articles] 保存成功', li_data);
    li_toast(li_is_edit ? '文章已更新' : '文章已新增', 'success');
    li_article_close_modal();
    li_article_load_list(li_article_state.li_page);
  } catch (li_err) {
    console.error('[li_admin_articles] 保存失败', li_err);
    li_article_show_error(li_err.message || '保存失败，请稍后重试');
    li_toast(li_err.message || '保存失败', 'error');
  } finally {
    li_submit.disabled = false;
    li_submit.textContent = '保存';
  }
}

/* ============================================================
 * 五、删除与事件绑定
 * ============================================================ */
async function li_article_delete(li_id) {
  if (!(await li_admin_confirm('确定删除这篇文章吗？删除后不可恢复。'))) return;

  try {
    await li_admin_request(`/articles/${li_id}`, { method: 'DELETE' });
    console.log('[li_admin_articles] 删除成功', li_id);
    li_toast('删除成功', 'success');
    li_article_load_list(li_article_state.li_page);
  } catch (li_err) {
    console.error('[li_admin_articles] 删除失败', li_err);
    li_toast(li_err.message || '删除失败', 'error');
  }
}

function li_article_bind_events() {
  li_article_q('li_article_search_form').addEventListener('submit', (li_event) => {
    li_event.preventDefault();
    li_article_state.li_keyword = li_article_q('li_article_keyword').value.trim();
    li_article_state.li_category_id = li_article_q('li_article_filter_category').value;
    li_article_load_list(1);
  });

  li_article_q('li_article_filter_category').addEventListener('change', () => {
    li_article_state.li_category_id = li_article_q('li_article_filter_category').value;
    li_article_load_list(1);
  });

  li_article_q('li_article_add').addEventListener('click', li_article_open_create);
  li_article_q('li_article_form').addEventListener('submit', li_article_submit);
  li_article_q('li_article_table').addEventListener('click', (li_event) => {
    const li_btn = li_event.target.closest('button[data-li-action]');
    if (!li_btn) return;
    const li_id = li_btn.dataset.liId;
    if (li_btn.dataset.liAction === 'edit') li_article_open_edit(li_id);
    if (li_btn.dataset.liAction === 'delete') li_article_delete(li_id);
  });

  li_article_q('li_article_modal').querySelectorAll('[data-li-close]').forEach((li_btn) => {
    li_btn.addEventListener('click', li_article_close_modal);
  });
  li_article_q('li_article_modal').addEventListener('click', (li_event) => {
    if (li_event.target === li_article_q('li_article_modal')) li_article_close_modal();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (!li_admin_guard()) return;
  li_admin_mount('articles');

  li_article_bind_events();
  li_article_load_categories();
  li_article_load_list(1);
});
