/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 公共工具：转义、格式化、登录态、PC 顶部导航、抽屉、提示与页面壳初始化
 */

/* ============================================================
 * 一、基础工具
 * ============================================================ */

/**
 * HTML 转义，避免把接口数据当标签渲染
 */
function li_escape_html(li_text) {
  return String(li_text == null ? '' : li_text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 格式化为 yyyy-mm-dd
 */
function li_format_date(li_value) {
  if (!li_value) return '';
  const li_date = new Date(li_value);
  if (Number.isNaN(li_date.getTime())) return String(li_value).slice(0, 10);
  const li_year = li_date.getFullYear();
  const li_month = String(li_date.getMonth() + 1).padStart(2, '0');
  const li_day = String(li_date.getDate()).padStart(2, '0');
  return `${li_year}-${li_month}-${li_day}`;
}

/**
 * 读取地址栏查询参数
 */
function li_get_query(li_name) {
  const li_params = new URLSearchParams(window.location.search);
  return li_params.get(li_name) || '';
}

/**
 * 防抖
 */
function li_debounce(li_fn, li_delay = 300) {
  let li_timer = null;
  return function (...li_args) {
    clearTimeout(li_timer);
    li_timer = setTimeout(() => li_fn.apply(this, li_args), li_delay);
  };
}

/**
 * 关键词高亮：先转义再包 <mark class="li_mark">
 */
function li_highlight_keyword(li_text, li_keyword) {
  const li_safe = li_escape_html(li_text);
  const li_word = String(li_keyword == null ? '' : li_keyword).trim();
  if (!li_word) return li_safe;
  const li_pattern = li_escape_html(li_word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return li_safe.replace(new RegExp(`(${li_pattern})`, 'gi'), '<mark class="li_mark">$1</mark>');
}

/* ============================================================
 * 二、登录态（localStorage: li_token / li_user）
 * ============================================================ */
const LI_TOKEN_KEY = 'li_token';
const LI_USER_KEY = 'li_user';

function li_get_user() {
  const li_raw = localStorage.getItem(LI_USER_KEY);
  if (!li_raw) return null;
  try {
    return JSON.parse(li_raw);
  } catch (li_err) {
    console.error('[li_common] 用户信息解析失败', li_err);
    return null;
  }
}

function li_set_auth(li_token, li_user) {
  if (li_token) {
    localStorage.setItem(LI_TOKEN_KEY, String(li_token));
  }
  if (li_user) {
    localStorage.setItem(LI_USER_KEY, JSON.stringify(li_user));
  }
}

function li_clear_auth() {
  localStorage.removeItem(LI_TOKEN_KEY);
  localStorage.removeItem(LI_USER_KEY);
}

function li_is_login() {
  return Boolean(localStorage.getItem(LI_TOKEN_KEY));
}

/**
 * 未登录时跳转登录页；已登录返回 true
 */
function li_require_login(li_redirect_url) {
  if (li_is_login()) return true;
  const li_current = li_redirect_url
    || (window.location.pathname.replace(/^.*\//, '') || 'index.html') + window.location.search;
  window.location.href = `login.html?redirect=${encodeURIComponent(li_current)}`;
  return false;
}

/* ============================================================
 * 三、提示、空态与骨架屏
 * ============================================================ */
function li_toast(li_message, li_type = 'info') {
  const li_el = document.createElement('div');
  li_el.className = `li_toast li_toast_${li_type}`;
  li_el.setAttribute('role', 'status');
  li_el.textContent = li_message == null ? '' : String(li_message);
  document.body.appendChild(li_el);

  requestAnimationFrame(() => li_el.classList.add('li_show'));

  setTimeout(() => {
    li_el.classList.remove('li_show');
    setTimeout(() => li_el.remove(), 260);
  }, 1800);
}

function li_render_empty(li_container, li_message) {
  const li_box = typeof li_container === 'string'
    ? document.querySelector(li_container)
    : li_container;
  if (!li_box) return;
  li_box.innerHTML = `<div class="li_empty">${li_escape_html(li_message || '暂无内容')}</div>`;
}

/**
 * 兼容旧页面：错误提示复用空态样式
 */
function li_render_error(li_container, li_message) {
  li_render_empty(li_container, li_message || '加载失败，请稍后重试');
}

function li_render_skeleton(li_container, li_count = 3) {
  const li_box = typeof li_container === 'string'
    ? document.querySelector(li_container)
    : li_container;
  if (!li_box) return;
  const li_total = Math.max(1, Number(li_count) || 3);
  li_box.innerHTML = Array.from({ length: li_total }, () => '<div class="li_skeleton"></div>').join('');
}

/**
 * 兼容旧页面：按分类返回文章封面图
 */
function li_get_category_image(li_category_id) {
  const li_image_map = {
    1: 'images/li_article_strength.jpg',
    2: 'images/li_article_strength.jpg',
    3: 'images/li_article_fatloss.jpg',
    4: 'images/li_article_stretch.jpg',
    5: 'images/li_article_nutrition.jpg',
    6: 'images/li_article_stretch.jpg',
    7: 'images/li_article_fatloss.jpg',
    8: 'images/li_plan_home.jpg'
  };
  return li_image_map[li_category_id] || 'images/li_article_strength.jpg';
}

/* ============================================================
 * 四、PC 顶部导航
 * ============================================================ */
const LI_NAV_ITEMS = [
  { li_key: 'home', li_label: '首页', li_href: 'index.html' },
  { li_key: 'knowledge', li_label: '健身科普', li_href: 'knowledge.html' },
  { li_key: 'exercise', li_label: '动作库', li_href: 'exercises.html' },
  { li_key: 'plan', li_label: '训练计划', li_href: 'plans.html' },
  { li_key: 'tools', li_label: '训练工具', li_href: 'tools.html' },
  { li_key: 'about', li_label: '关于我们', li_href: 'about.html' }
];

const LI_NAV_FILENAME_MAP = {
  'index.html': 'home',
  'home.html': 'home',
  'knowledge.html': 'knowledge',
  'knowledge-detail.html': 'knowledge',
  'search.html': 'knowledge',
  'exercises.html': 'exercise',
  'exercise-detail.html': 'exercise',
  'plans.html': 'plan',
  'tools.html': 'tools',
  'about.html': 'about'
};

function li_infer_nav_key() {
  const li_file = window.location.pathname.replace(/^.*\//, '') || 'index.html';
  return LI_NAV_FILENAME_MAP[li_file] || '';
}

/**
 * 统一补全品牌与横向导航：内页原本只有返回键与标题，桌面端改为品牌 + 主导航
 */
function li_build_nav() {
  if (document.body.classList.contains('li_admin_page')) return;
  if (document.body.classList.contains('li_auth_page')) return;

  const li_header_inner = document.querySelector('.li_header_inner');
  if (!li_header_inner || li_header_inner.querySelector('.li_nav')) return;

  const li_brand = li_header_inner.querySelector('.li_brand');
  const li_brand_anchor = document.createElement('a');
  li_brand_anchor.className = 'li_brand';
  li_brand_anchor.href = 'index.html';
  li_brand_anchor.innerHTML = '<img src="images/li_logo.svg" alt="力之云站标"><span>力之云<small>FITNESS SCIENCE</small></span>';

  if (!li_brand) {
    li_header_inner.insertBefore(li_brand_anchor, li_header_inner.firstChild);
  } else if (!li_brand.querySelector('img')) {
    li_brand.replaceWith(li_brand_anchor);
  }

  const li_key = li_infer_nav_key();
  const li_nav = document.createElement('nav');
  li_nav.className = 'li_nav';
  li_nav.setAttribute('aria-label', '主导航');
  li_nav.innerHTML = LI_NAV_ITEMS.map((li_item) => `
    <a class="li_nav_link ${li_item.li_key === li_key ? 'li_active' : ''}" href="${li_item.li_href}">${li_item.li_label}</a>`).join('');

  const li_actions = li_header_inner.querySelector('.li_header_actions');
  li_header_inner.insertBefore(li_nav, li_actions || null);
}

/* ============================================================
 * 五、抽屉
 * ============================================================ */
function li_ensure_drawer_mask() {
  let li_mask = document.querySelector('.li_drawer_mask');
  if (!li_mask) {
    li_mask = document.createElement('div');
    li_mask.className = 'li_drawer_mask';
    document.body.appendChild(li_mask);
    li_mask.addEventListener('click', () => li_close_drawer());
  }
  return li_mask;
}

function li_open_drawer(li_target) {
  const li_drawer = typeof li_target === 'string'
    ? document.querySelector(li_target)
    : li_target;
  if (!li_drawer) return;
  li_drawer.classList.add('li_drawer_open');
  li_ensure_drawer_mask().classList.add('li_show');
  document.body.style.overflow = 'hidden';
}

function li_close_drawer(li_target) {
  const li_list = li_target
    ? [typeof li_target === 'string' ? document.querySelector(li_target) : li_target]
    : Array.from(document.querySelectorAll('.li_drawer'));
  li_list.forEach((li_drawer) => {
    if (li_drawer) li_drawer.classList.remove('li_drawer_open');
  });
  const li_mask = document.querySelector('.li_drawer_mask');
  if (li_mask) li_mask.classList.remove('li_show');
  document.body.style.overflow = '';
}

/* ============================================================
 * 六、滚动视觉与入场动画
 * ============================================================ */function li_init_back_top(li_header) {
  let li_button = document.querySelector('.li_back_top');
  if (!li_button) {
    li_button = document.createElement('button');
    li_button.type = 'button';
    li_button.className = 'li_back_top';
    li_button.setAttribute('aria-label', '回到顶部');
    li_button.innerHTML = '<i class="li_iconfont li_icon_top"></i>';
    document.body.appendChild(li_button);
  }
  li_button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  let li_progress = null;
  if (document.querySelector('.li_prose')) {
    li_progress = document.createElement('div');
    li_progress.className = 'li_reading_progress';
    li_progress.innerHTML = '<i></i>';
    document.body.appendChild(li_progress);
  }

  const li_on_scroll = () => {
    const li_top = window.scrollY;
    if (li_header) li_header.classList.toggle('li_scrolled', li_top > 8);
    li_button.classList.toggle('li_show', li_top > 360);
    if (li_progress) {
      const li_max = document.documentElement.scrollHeight - window.innerHeight;
      const li_ratio = li_max > 0 ? Math.min(1, li_top / li_max) : 0;
      li_progress.firstElementChild.style.width = `${li_ratio * 100}%`;
    }
  };

  window.addEventListener('scroll', li_on_scroll, { passive: true });
  li_on_scroll();
}

function li_init_reveal() {
  if (!('IntersectionObserver' in window)) return;
  const li_observer = new IntersectionObserver((li_entries) => {
    li_entries.forEach((li_entry) => {
      if (!li_entry.isIntersecting) return;
      li_entry.target.classList.add('li_reveal_show');
      li_observer.unobserve(li_entry.target);
    });
  }, { threshold: 0.06 });

  document.querySelectorAll('.li_section').forEach((li_el) => {
    li_el.classList.add('li_reveal');
    li_observer.observe(li_el);
  });
}

/* ============================================================
 * 七、页面壳初始化
 * ============================================================ */
function li_init_shell() {
  li_build_nav();
  li_init_back_top(document.querySelector('.li_header'));
  li_init_reveal();

  document.addEventListener('keydown', (li_event) => {
    if (li_event.key === 'Escape') li_close_drawer();
  });
}

document.addEventListener('DOMContentLoaded', li_init_shell);
