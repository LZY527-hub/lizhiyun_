/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 公共工具：转义、格式化、登录态、底部 TabBar、抽屉、提示与页面壳初始化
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
    1: 'images/li_article_beginner.jpg',
    2: 'images/li_article_strength.jpg',
    3: 'images/li_article_fatloss.jpg',
    4: 'images/li_article_stretch.jpg',
    5: 'images/li_article_nutrition.jpg',
    6: 'images/li_article_knee.jpg',
    7: 'images/li_article_fatloss.jpg',
    8: 'images/li_article_women.jpg'
  };
  return li_image_map[li_category_id] || 'images/li_article_strength.jpg';
}

/**
 * 按文章编号返回与内容匹配的封面图，未命中时退回分类图
 */
function li_get_article_image(li_id, li_category_id) {
  const li_article_image_map = {
    1: 'images/li_article_beginner.jpg',
    2: 'images/li_article_strength.jpg',
    3: 'images/li_article_protein.jpg',
    4: 'images/li_article_stretch.jpg',
    5: 'images/li_article_preworkout.jpg',
    6: 'images/li_article_knee.jpg',
    7: 'images/li_article_fatloss.jpg',
    8: 'images/li_article_women.jpg',
    9: 'images/li_article_squat.jpg',
    10: 'images/li_article_postworkout.jpg'
  };
  return li_article_image_map[li_id] || li_get_category_image(li_category_id);
}

/* ============================================================
 * 四、底部 TabBar
 * ============================================================ */
const LI_TABBAR_ITEMS = [
  { li_tab: 'home', li_label: '首页', li_href: 'index.html', li_icon: 'li_icon_bookmark' },
  { li_tab: 'exercise', li_label: '动作', li_href: 'exercises.html', li_icon: 'li_icon_more' },
  { li_tab: 'knowledge', li_label: '科普', li_href: 'knowledge.html', li_icon: 'li_icon_info' },
  { li_tab: 'profile', li_label: '我的', li_href: 'profile.html', li_icon: 'li_icon_user' }
];

const LI_TAB_FILENAME_MAP = {
  'index.html': 'home',
  'home.html': 'home',
  'exercises.html': 'exercise',
  'exercise-detail.html': 'exercise',
  'knowledge.html': 'knowledge',
  'knowledge-detail.html': 'knowledge',
  'profile.html': 'profile',
  'mine.html': 'profile',
  'login.html': 'profile',
  'register.html': 'profile'
};

function li_infer_tab() {
  const li_file = window.location.pathname.replace(/^.*\//, '') || 'index.html';
  return LI_TAB_FILENAME_MAP[li_file] || '';
}

/**
 * 页面没有写 TabBar 时自动注入，保证移动端始终有底部导航
 */
function li_build_tabbar() {
  if (document.querySelector('.li_tabbar')) return;
  if (document.body.classList.contains('li_auth_page')) return;
  if (document.body.classList.contains('li_admin_page')) return;
  if (document.body.dataset.liNoTabbar === '1') return;
  if (/(^|\/)admin(\/|$)|login\.html$|register\.html$/.test(window.location.pathname)) return;

  const li_nav = document.createElement('nav');
  li_nav.className = 'li_tabbar';
  li_nav.setAttribute('aria-label', '底部导航');
  li_nav.innerHTML = LI_TABBAR_ITEMS.map((li_item) => `
    <a class="li_tabbar_item" href="${li_item.li_href}" data-li-tab="${li_item.li_tab}">
      <i class="li_iconfont ${li_item.li_icon}"></i>
      <span>${li_item.li_label}</span>
    </a>`).join('');
  document.body.appendChild(li_nav);
}

function li_set_active_tabbar() {
  const li_current = document.body.dataset.liTab || li_infer_tab();
  document.querySelectorAll('.li_tabbar_item').forEach((li_item) => {
    li_item.classList.toggle('li_active', Boolean(li_current) && li_item.dataset.liTab === li_current);
  });
}

/* ============================================================
 * 五、抽屉与旧导航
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

/**
 * 旧版顶部导航：移动端折叠菜单开关
 */
function li_init_nav() {
  const li_toggle = document.querySelector('.li_nav_toggle');
  const li_nav = document.querySelector('.li_nav');
  if (!li_toggle || !li_nav) return;

  const li_close = () => {
    li_nav.classList.remove('li_nav_open');
    li_toggle.classList.remove('li_open');
    li_toggle.setAttribute('aria-label', '打开导航');
  };

  li_toggle.addEventListener('click', (li_event) => {
    li_event.stopPropagation();
    const li_open = li_nav.classList.toggle('li_nav_open');
    li_toggle.classList.toggle('li_open', li_open);
    li_toggle.setAttribute('aria-label', li_open ? '关闭导航' : '打开导航');
  });

  li_nav.querySelectorAll('a').forEach((li_link) => {
    li_link.addEventListener('click', li_close);
  });

  document.addEventListener('click', (li_event) => {
    if (!li_nav.classList.contains('li_nav_open')) return;
    if (!li_nav.contains(li_event.target) && !li_toggle.contains(li_event.target)) li_close();
  });
}

/* ============================================================
 * 六、滚动视觉与入场动画
 * ============================================================ */
function li_init_back_top(li_header) {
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
 * 六点五、全站 AI 答疑入口（页面没有抽屉时自动注入）
 * ============================================================ */
function li_build_ai_entry() {
  if (document.getElementById('li_ai_fab') || document.getElementById('li_ai_drawer')) return;

  const li_fab = document.createElement('button');
  li_fab.type = 'button';
  li_fab.className = 'li_fab';
  li_fab.id = 'li_ai_fab';
  li_fab.setAttribute('aria-label', '打开 FitQ&A 健身助手');
  li_fab.innerHTML = '<i class="li_iconfont li_icon_feedback"></i><span class="li_fab_text">AI 答疑</span>';
  document.body.appendChild(li_fab);

  const li_drawer = document.createElement('div');
  li_drawer.className = 'li_drawer';
  li_drawer.id = 'li_ai_drawer';
  li_drawer.setAttribute('role', 'dialog');
  li_drawer.setAttribute('aria-modal', 'true');
  li_drawer.setAttribute('aria-labelledby', 'li_ai_title');
  li_drawer.innerHTML = `
    <div class="li_drawer_head">
      <h3 id="li_ai_title">FitQ&amp;A 健身助手</h3>
      <button type="button" id="li_ai_close" aria-label="关闭助手">&times;</button>
    </div>
    <div class="li_drawer_body">
      <p class="li_ai_intro" id="li_ai_intro">训练、营养、康复有疑问？直接问我，我会用三两句话说清结论和注意事项。</p>
      <div class="li_chips" id="li_ai_suggest">
        <button type="button" class="li_chip" data-ask="新手一周应该练几次？">训练频率</button>
        <button type="button" class="li_chip" data-ask="增肌每天要吃多少蛋白质？">蛋白质摄入</button>
        <button type="button" class="li_chip" data-ask="跑步后膝盖疼怎么办？">膝盖不适</button>
      </div>
      <div class="li_ai_answer" id="li_ai_answer">有问题可以直接问我，我会先给结论，再说明原因。</div>
      <form class="li_ai_form" id="li_ai_form">
        <input type="text" id="li_ai_input" placeholder="输入你的问题" maxlength="100" aria-label="输入你的问题">
        <button class="li_btn li_btn_sm" type="submit">发送</button>
      </form>
    </div>`;
  document.body.appendChild(li_drawer);

  if (typeof li_ai_init === 'function') {
    li_ai_init({ scene: 'general' });
    return;
  }
  const li_script = document.createElement('script');
  li_script.src = 'js/li_ai.js';
  li_script.onload = () => li_ai_init({ scene: 'general' });
  document.body.appendChild(li_script);
}

/* ============================================================
 * 七、页面壳初始化
 * ============================================================ */
function li_init_shell() {
  li_build_tabbar();
  li_set_active_tabbar();
  li_init_nav();
  li_build_ai_entry();
  li_init_back_top(document.querySelector('.li_header'));
  li_init_reveal();

  document.addEventListener('keydown', (li_event) => {
    if (li_event.key === 'Escape') li_close_drawer();
  });
}

document.addEventListener('DOMContentLoaded', li_init_shell);
