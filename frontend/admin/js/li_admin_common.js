/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 管理后台公共脚本：登录守卫、顶部栏、退出登录、确认框与分页渲染
 * 依赖：../js/li_api.js、../js/li_common.js（页面中先引入）
 */

/* ============================================================
 * 一、后台导航配置
 * ============================================================ */
const LI_ADMIN_NAV_ITEMS = [
  { li_key: 'index', li_label: '仪表盘', li_href: 'index.html' },
  { li_key: 'articles', li_label: '文章', li_href: 'articles.html' },
  { li_key: 'exercises', li_label: '动作', li_href: 'exercises.html' },
  { li_key: 'plans', li_label: '计划', li_href: 'plans.html' },
  { li_key: 'users', li_label: '用户', li_href: 'users.html' }
];

/* ============================================================
 * 二、登录守卫
 * ============================================================ */

/**
 * 后台页面守卫：仅管理员可进入，否则跳转后台登录页
 * @returns {object|null} 管理员用户对象；未通过时返回 null
 */
function li_admin_guard() {
  const li_token = localStorage.getItem('li_token');
  const li_user = typeof li_get_user === 'function' ? li_get_user() : null;

  if (!li_token || !li_user || li_user.li_role !== 'admin') {
    console.warn('[li_admin] 未登录或非管理员，跳转登录页', li_user);
    window.location.replace('login.html');
    return null;
  }

  return li_user;
}

/* ============================================================
 * 三、顶部栏
 * ============================================================ */

/**
 * 渲染统一后台顶部栏（品牌 + 导航 + 用户区）
 * @param {string} li_active 当前导航标识，如 index / articles
 * @returns {object|null} 当前管理员用户
 */
function li_admin_mount(li_active) {
  const li_user = typeof li_get_user === 'function' ? li_get_user() : null;
  const li_name = (li_user && (li_user.li_nickname || li_user.li_username)) || '管理员';

  const li_nav_html = LI_ADMIN_NAV_ITEMS.map((li_item) => {
    const li_is_active = li_item.li_key === li_active;
    return `<a class="li_admin_nav_link${li_is_active ? ' li_active' : ''}" href="${li_item.li_href}"${li_is_active ? ' aria-current="page"' : ''}>${li_item.li_label}</a>`;
  }).join('');

  const li_top_html = `
    <header class="li_admin_top">
      <a class="li_admin_brand" href="index.html">
        <span class="li_admin_brand_logo" aria-hidden="true">力</span>
        <span class="li_admin_brand_text">力之云 · 管理后台<small>LI ADMIN</small></span>
      </a>
      <nav class="li_admin_nav" aria-label="后台导航">${li_nav_html}</nav>
      <div class="li_admin_user">
        <span class="li_admin_user_name" title="${li_escape_html(li_name)}">${li_escape_html(li_name)}</span>
        <a class="li_admin_user_link" href="../index.html">返回前台</a>
        <button type="button" class="li_admin_logout" id="li_admin_logout">退出登录</button>
      </div>
    </header>`;

  const li_host = document.getElementById('li_admin_layout');
  if (li_host) {
    li_host.innerHTML = li_top_html;
  } else if (!document.querySelector('.li_admin_top')) {
    document.body.insertAdjacentHTML('afterbegin', li_top_html);
  }

  const li_logout_btn = document.getElementById('li_admin_logout');
  if (li_logout_btn) {
    li_logout_btn.addEventListener('click', li_admin_logout);
  }

  console.log('[li_admin] 顶部栏已挂载', li_active, li_user);
  return li_user;
}

/**
 * 退出后台：清除本地登录态并回到后台登录页
 */
function li_admin_logout() {
  if (typeof li_clear_auth === 'function') {
    li_clear_auth();
  } else {
    localStorage.removeItem('li_token');
    localStorage.removeItem('li_user');
  }
  window.location.replace('login.html');
}

/* ============================================================
 * 四、确认框与分页
 * ============================================================ */

/**
 * 删除等危险操作前的确认（自定义弹窗，不调用浏览器原生 confirm）
 * @param {string} li_message 提示文案
 * @param {{title?:string, okText?:string}} li_options 可选配置
 * @returns {Promise<boolean>}
 */
function li_admin_confirm(li_message, li_options = {}) {
  return new Promise((li_resolve) => {
    const li_prev = document.querySelector('.li_confirm_modal');
    if (li_prev) li_prev.remove();

    const li_title = li_options.title || '删除确认';
    const li_ok_text = li_options.okText || '确定删除';
    const li_mask = document.createElement('div');
    li_mask.className = 'li_admin_modal li_confirm_modal';
    li_mask.innerHTML = `
      <div class="li_admin_modal_panel li_confirm_panel" role="dialog" aria-modal="true" aria-labelledby="li_confirm_title" aria-describedby="li_confirm_message">
        <div class="li_admin_modal_head">
          <h3 id="li_confirm_title">${li_escape_html(li_title)}</h3>
          <button type="button" class="li_admin_modal_close li_confirm_close" aria-label="关闭">×</button>
        </div>
        <div class="li_admin_modal_body li_confirm_body">
          <span class="li_confirm_icon" aria-hidden="true">!</span>
          <p class="li_confirm_message" id="li_confirm_message">${li_escape_html(li_message || '确定执行该操作吗？')}</p>
        </div>
        <div class="li_admin_modal_foot">
          <button type="button" class="li_admin_btn li_confirm_cancel">取消</button>
          <button type="button" class="li_admin_btn li_confirm_danger">${li_escape_html(li_ok_text)}</button>
        </div>
      </div>`;
    document.body.appendChild(li_mask);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => li_mask.classList.add('li_show'));

    const li_close = (li_result) => {
      li_mask.classList.remove('li_show');
      document.removeEventListener('keydown', li_on_key);
      document.body.style.overflow = '';
      setTimeout(() => li_mask.remove(), 180);
      li_resolve(Boolean(li_result));
    };
    const li_on_key = (li_event) => {
      if (li_event.key === 'Escape') {
        li_event.preventDefault();
        li_close(false);
      } else if (li_event.key === 'Enter') {
        li_event.preventDefault();
        li_close(true);
      }
    };

    li_mask.querySelector('.li_confirm_cancel').addEventListener('click', () => li_close(false));
    li_mask.querySelector('.li_confirm_close').addEventListener('click', () => li_close(false));
    li_mask.querySelector('.li_confirm_danger').addEventListener('click', () => li_close(true));
    li_mask.addEventListener('click', (li_event) => {
      if (li_event.target === li_mask) li_close(false);
    });
    document.addEventListener('keydown', li_on_key);
    setTimeout(() => li_mask.querySelector('.li_confirm_cancel').focus(), 60);
  });
}

/**
 * 渲染上一页 / 页码信息 / 下一页，供列表页复用
 * @param {string|Element} li_container 分页容器
 * @param {{total:number,page:number,pageSize:number}} li_state 分页状态
 * @param {(li_page:number)=>void} li_on_change 页码变化回调
 */
function li_admin_render_pager(li_container, li_state = {}, li_on_change) {
  const li_box = typeof li_container === 'string'
    ? document.querySelector(li_container)
    : li_container;
  if (!li_box) return;

  const li_total = Math.max(0, Number(li_state.total) || 0);
  const li_page_size = Math.max(1, Number(li_state.pageSize) || 10);
  const li_total_pages = Math.max(1, Math.ceil(li_total / li_page_size));
  const li_page = Math.min(li_total_pages, Math.max(1, Number(li_state.page) || 1));

  li_box.classList.add('li_admin_pager');
  li_box.innerHTML = `
    <button type="button" class="li_admin_pager_btn" data-li-page="${li_page - 1}"${li_page <= 1 ? ' disabled' : ''}>上一页</button>
    <span class="li_admin_pager_info">第 ${li_page} / ${li_total_pages} 页 · 共 ${li_total} 条</span>
    <button type="button" class="li_admin_pager_btn" data-li-page="${li_page + 1}"${li_page >= li_total_pages ? ' disabled' : ''}>下一页</button>`;

  li_box.querySelectorAll('button[data-li-page]').forEach((li_btn) => {
    li_btn.addEventListener('click', () => {
      const li_next = Number(li_btn.dataset.liPage);
      if (li_next < 1 || li_next > li_total_pages || li_next === li_page) return;
      if (typeof li_on_change === 'function') li_on_change(li_next);
    });
  });
}
