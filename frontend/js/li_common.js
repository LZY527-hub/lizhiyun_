/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 公共工具：导航交互、格式化、转义
 */

function li_escape_html(li_text) {
  return String(li_text == null ? '' : li_text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function li_format_date(li_value) {
  if (!li_value) return '';
  const li_date = new Date(li_value);
  if (Number.isNaN(li_date.getTime())) return String(li_value).slice(0, 10);
  const li_year = li_date.getFullYear();
  const li_month = String(li_date.getMonth() + 1).padStart(2, '0');
  const li_day = String(li_date.getDate()).padStart(2, '0');
  return `${li_year}-${li_month}-${li_day}`;
}

function li_get_query(li_name) {
  const li_params = new URLSearchParams(window.location.search);
  return li_params.get(li_name) || '';
}

function li_render_error(li_container, li_message) {
  if (!li_container) return;
  li_container.innerHTML = `<div class="li_empty">${li_escape_html(li_message)}</div>`;
}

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

function li_init_nav() {
  const li_toggle = document.querySelector('.li_nav_toggle');
  const li_nav = document.querySelector('.li_nav');
  if (!li_toggle || !li_nav) return;
  li_toggle.addEventListener('click', () => {
    li_nav.classList.toggle('li_nav_open');
  });
  li_nav.querySelectorAll('a').forEach((li_link) => {
    li_link.addEventListener('click', () => li_nav.classList.remove('li_nav_open'));
  });
}

document.addEventListener('DOMContentLoaded', li_init_nav);

/**
 * 滚动视觉：导航栏阴影、阅读进度条、回到顶部按钮
 */
function li_init_scroll_ui() {
  const li_header = document.querySelector('.li_header');
  const li_back_top = document.createElement('button');
  li_back_top.type = 'button';
  li_back_top.className = 'li_back_top';
  li_back_top.setAttribute('aria-label', '回到顶部');
  li_back_top.innerHTML = '<i class="li_iconfont li_icon_top"></i>';
  document.body.appendChild(li_back_top);
  li_back_top.addEventListener('click', () => {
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
    if (li_header) {
      li_header.classList.toggle('li_scrolled', li_top > 10);
    }
    li_back_top.classList.toggle('li_show', li_top > 420);
    if (li_progress) {
      const li_max = document.documentElement.scrollHeight - window.innerHeight;
      const li_ratio = li_max > 0 ? Math.min(1, li_top / li_max) : 0;
      li_progress.firstElementChild.style.width = `${li_ratio * 100}%`;
    }
  };

  window.addEventListener('scroll', li_on_scroll, { passive: true });
  li_on_scroll();
}

/**
 * 区块滚动入场动画
 */
function li_init_reveal() {
  if (!('IntersectionObserver' in window)) return;
  const li_items = document.querySelectorAll('.li_section');
  const li_observer = new IntersectionObserver((li_entries) => {
    li_entries.forEach((li_entry) => {
      if (li_entry.isIntersecting) {
        li_entry.target.classList.add('li_reveal_show');
        li_observer.unobserve(li_entry.target);
      }
    });
  }, { threshold: 0.06 });
  li_items.forEach((li_el) => {
    li_el.classList.add('li_reveal');
    li_observer.observe(li_el);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  li_init_scroll_ui();
  li_init_reveal();
});
