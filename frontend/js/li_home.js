/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 首页逻辑：统计、轮播、快捷入口、分类、热门文章、精选动作、训练计划、留言与 Canvas 动效
 */

/* ============================================================
 * 一、轮播
 * ============================================================ */
const li_carousel_state = {
  li_track: null,
  li_dots: null,
  li_count: 0,
  li_index: 0,
  li_timer: null,
  li_ticking: false
};

const li_carousel_base_slides = [
  {
    li_href: 'knowledge.html',
    li_image: 'images/li_hero_gym.jpg',
    li_title: '训练从看懂原理开始',
    li_desc: '力量训练、减脂、拉伸与营养，一站读完'
  },
  {
    li_href: 'exercises.html',
    li_image: 'images/li_article_strength.jpg',
    li_title: '先把动作做标准',
    li_desc: '深蹲、硬拉、卧推的分步要领与常见错误'
  },
  {
    li_href: 'plans.html',
    li_image: 'images/li_plan_home.jpg',
    li_title: '挑一份能坚持的计划',
    li_desc: '新手适应、减脂、增肌都有对应安排'
  }
];

function li_carousel_html(li_slide) {
  return `
    <a class="li_carousel_item" href="${li_slide.li_href}">
      <img src="${li_slide.li_image}" alt="${li_escape_html(li_slide.li_title)}">
      <div class="li_carousel_caption">
        <h3>${li_escape_html(li_slide.li_title)}</h3>
        <p>${li_escape_html(li_slide.li_desc)}</p>
      </div>
    </a>`;
}

function li_carousel_mark(li_index) {
  li_carousel_state.li_index = li_index;
  li_carousel_state.li_dots.querySelectorAll('.li_carousel_dot').forEach((li_dot, li_i) => {
    li_dot.classList.toggle('li_active', li_i === li_index);
  });
}

function li_carousel_scroll_to(li_index) {
  const li_track = li_carousel_state.li_track;
  const li_items = li_track.querySelectorAll('.li_carousel_item');
  const li_item = li_items[li_index];
  if (!li_item) return;
  const li_track_rect = li_track.getBoundingClientRect();
  const li_item_rect = li_item.getBoundingClientRect();
  const li_left = li_track.scrollLeft
    + (li_item_rect.left - li_track_rect.left)
    - (li_track.clientWidth - li_item_rect.width) / 2;
  li_track.scrollTo({ left: Math.max(0, li_left), behavior: 'smooth' });
}

function li_carousel_sync_dots() {
  const li_track = li_carousel_state.li_track;
  const li_dots = li_carousel_state.li_dots;
  const li_count = li_track.querySelectorAll('.li_carousel_item').length;
  li_carousel_state.li_count = li_count;

  li_dots.innerHTML = Array.from({ length: li_count }, (li_item, li_index) => `
    <button type="button" class="li_carousel_dot ${li_index === li_carousel_state.li_index ? 'li_active' : ''}"
      data-index="${li_index}" aria-label="第 ${li_index + 1} 张推荐"></button>`).join('');

  li_dots.querySelectorAll('.li_carousel_dot').forEach((li_dot) => {
    li_dot.addEventListener('click', () => {
      const li_index = Number(li_dot.dataset.index);
      li_carousel_stop();
      li_carousel_mark(li_index);
      li_carousel_scroll_to(li_index);
      li_carousel_start();
    });
  });
}

function li_carousel_stop() {
  if (li_carousel_state.li_timer) {
    clearInterval(li_carousel_state.li_timer);
    li_carousel_state.li_timer = null;
  }
}

function li_carousel_start() {
  li_carousel_stop();
  if (li_carousel_state.li_count < 2) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  li_carousel_state.li_timer = setInterval(() => {
    const li_next = (li_carousel_state.li_index + 1) % li_carousel_state.li_count;
    li_carousel_mark(li_next);
    li_carousel_scroll_to(li_next);
  }, 4000);
}

function li_carousel_append(li_slides) {
  if (!li_slides.length) return;
  li_carousel_state.li_track.insertAdjacentHTML('beforeend', li_slides.map(li_carousel_html).join(''));
  li_carousel_sync_dots();
  li_carousel_start();
}

function li_carousel_init() {
  li_carousel_state.li_track = document.getElementById('li_carousel_track');
  li_carousel_state.li_dots = document.getElementById('li_carousel_dots');
  if (!li_carousel_state.li_track || !li_carousel_state.li_dots) return;

  li_carousel_state.li_track.innerHTML = li_carousel_base_slides.map(li_carousel_html).join('');
  li_carousel_sync_dots();
  li_carousel_start();

  // 手指滑动时暂停自动播放，松手后恢复
  li_carousel_state.li_track.addEventListener('pointerdown', li_carousel_stop);
  li_carousel_state.li_track.addEventListener('pointerup', li_carousel_start);
  li_carousel_state.li_track.addEventListener('pointercancel', li_carousel_start);

  // 滚动时同步指示点
  li_carousel_state.li_track.addEventListener('scroll', () => {
    if (li_carousel_state.li_ticking) return;
    li_carousel_state.li_ticking = true;
    requestAnimationFrame(() => {
      const li_track = li_carousel_state.li_track;
      const li_rect = li_track.getBoundingClientRect();
      const li_center = li_rect.left + li_rect.width / 2;
      let li_best = 0;
      let li_best_gap = Infinity;
      li_track.querySelectorAll('.li_carousel_item').forEach((li_item, li_index) => {
        const li_item_rect = li_item.getBoundingClientRect();
        const li_gap = Math.abs(li_item_rect.left + li_item_rect.width / 2 - li_center);
        if (li_gap < li_best_gap) {
          li_best_gap = li_gap;
          li_best = li_index;
        }
      });
      if (li_best !== li_carousel_state.li_index) li_carousel_mark(li_best);
      li_carousel_state.li_ticking = false;
    });
  }, { passive: true });
}

/* ============================================================
 * 二、数据加载
 * ============================================================ */
function li_format_number(li_value) {
  const li_number = Number(li_value);
  return Number.isFinite(li_number) ? li_number.toLocaleString('zh-CN') : '--';
}

/**
 * 统计数字缓动增长，提升首屏观感
 */
function li_count_up(li_el, li_target) {
  if (!li_el) return;
  const li_end = Number(li_target);
  if (!Number.isFinite(li_end)) {
    li_el.textContent = '--';
    return;
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || li_end <= 0) {
    li_el.textContent = li_format_number(li_end);
    return;
  }
  const li_start = performance.now();
  const li_duration = 900;
  const li_tick = (li_now) => {
    const li_progress = Math.min(1, (li_now - li_start) / li_duration);
    const li_eased = 1 - Math.pow(1 - li_progress, 3);
    li_el.textContent = li_format_number(Math.round(li_end * li_eased));
    if (li_progress < 1) requestAnimationFrame(li_tick);
  };
  requestAnimationFrame(li_tick);
}

async function li_load_stats() {
  try {
    const li_data = await li_request('/stats');
    const li_stats = li_data.li_stats || {};
    li_count_up(document.getElementById('li_stat_article'), li_stats.li_article_count);
    li_count_up(document.getElementById('li_stat_exercise'), li_stats.li_exercise_count);
    li_count_up(document.getElementById('li_stat_plan'), li_stats.li_plan_count);
    li_count_up(document.getElementById('li_stat_read'), li_stats.li_read_total);
  } catch (li_err) {
    console.error('[li_home] 统计数据加载失败', li_err);
  }
}

async function li_load_categories() {
  const li_grid = document.getElementById('li_category_grid');
  try {
    const li_data = await li_request('/categories');
    if (!li_data.li_list || !li_data.li_list.length) {
      li_render_empty(li_grid, '暂无分类');
      return;
    }
    li_grid.innerHTML = li_data.li_list
      .map((li_item) => `
        <a class="li_home_cat" href="knowledge.html?categoryId=${li_item.li_id}">
          <strong>${li_escape_html(li_item.li_name)}</strong>
          <small>${li_escape_html(li_item.li_description || '查看相关科普文章')}</small>
        </a>`)
      .join('');
  } catch (li_err) {
    console.error('[li_home] 分类加载失败', li_err);
    li_render_empty(li_grid, '分类加载失败，请确认后端服务是否启动');
  }
}

async function li_load_hot_articles() {
  const li_grid = document.getElementById('li_hot_grid');
  try {
    const li_data = await li_request('/articles?hot=1&pageSize=5');
    if (!li_data.li_list || !li_data.li_list.length) {
      li_render_empty(li_grid, '暂无热门文章');
      return;
    }
    li_grid.innerHTML = li_data.li_list
      .map((li_item) => `
        <a class="li_article_card" href="knowledge-detail.html?id=${li_item.li_id}">
          <div class="li_card_cover">
            <img src="${li_get_article_image(li_item.li_id, li_item.li_category_id)}" alt="${li_escape_html(li_item.li_title)}">
          </div>
          <div class="li_card_body">
            <span class="li_tag">${li_escape_html(li_item.li_category_name || '科普')}</span>
            <h3>${li_escape_html(li_item.li_title)}</h3>
            <p>${li_escape_html(li_item.li_summary)}</p>
            <div class="li_meta">
              <span>${li_escape_html(li_item.li_author)}</span>
              <span><i class="li_iconfont li_icon_clock"></i>${li_format_date(li_item.li_publish_time)} · <i class="li_iconfont li_icon_bookmark"></i>${li_item.li_read_count}</span>
            </div>
          </div>
        </a>`)
      .join('');

    // 用热门文章补充轮播内容
    li_carousel_append(li_data.li_list.slice(0, 2).map((li_item) => ({
      li_href: `knowledge-detail.html?id=${li_item.li_id}`,
      li_image: li_get_article_image(li_item.li_id, li_item.li_category_id),
      li_title: li_item.li_title,
      li_desc: li_item.li_summary || '热门科普文章'
    })));
  } catch (li_err) {
    console.error('[li_home] 热门文章加载失败', li_err);
    li_render_empty(li_grid, '热门文章加载失败');
  }
}

async function li_load_exercises() {
  const li_grid = document.getElementById('li_exercise_grid');
  try {
    const li_data = await li_request('/exercises');
    if (!li_data.li_list || !li_data.li_list.length) {
      li_render_empty(li_grid, '暂无动作数据');
      return;
    }
    li_grid.innerHTML = li_data.li_list
      .slice(0, 5)
      .map((li_item, li_index) => `
        <a class="li_ex_card" href="exercise-detail.html?id=${li_item.li_id}">
          <div class="li_ex_top">
            <span class="li_tag li_tag_cyan">${li_escape_html(li_item.li_body_part)}</span>
            <span class="li_ex_num">${String(li_index + 1).padStart(2, '0')}</span>
          </div>
          <h3>${li_escape_html(li_item.li_name)}</h3>
          <p class="li_ex_target">${li_escape_html(li_item.li_target)}</p>
          <div class="li_ex_foot">
            <span class="li_tag li_tag_gray">${li_escape_html(li_item.li_difficulty)}</span>
            <span class="li_tag li_tag_gray">${li_escape_html(li_item.li_equipment)}</span>
          </div>
        </a>`)
      .join('');
  } catch (li_err) {
    console.error('[li_home] 动作加载失败', li_err);
    li_render_empty(li_grid, '动作数据加载失败');
  }
}

async function li_load_plans() {
  const li_grid = document.getElementById('li_plan_grid');
  try {
    const li_data = await li_request('/plans');
    if (!li_data.li_list || !li_data.li_list.length) {
      li_render_empty(li_grid, '暂无训练计划');
      return;
    }
    li_grid.innerHTML = li_data.li_list
      .slice(0, 3)
      .map((li_item) => `
        <a class="li_plan_card" href="plans.html?planId=${li_item.li_id}">
          <span class="li_tag">${li_escape_html(li_item.li_goal)}</span>
          <h3>${li_escape_html(li_item.li_name)}</h3>
          <p>${li_escape_html(li_item.li_description)}</p>
          <div class="li_plan_info">
            <span>周期 <b>${li_item.li_weeks} 周</b></span>
            <span>每周 <b>${li_item.li_days_per_week} 天</b></span>
            <span>单次 <b>${li_item.li_duration_min} 分钟</b></span>
          </div>
        </a>`)
      .join('');
  } catch (li_err) {
    console.error('[li_home] 计划加载失败', li_err);
    li_render_empty(li_grid, '训练计划加载失败');
  }
}

/* ============================================================
 * 三、留言与搜索
 * ============================================================ */
function li_bind_message_form() {
  const li_form = document.getElementById('li_message_form');
  const li_note = document.getElementById('li_form_note');
  const li_submit = document.getElementById('li_message_submit');
  if (!li_form) return;

  li_form.addEventListener('submit', async (li_event) => {
    li_event.preventDefault();
    const li_payload = {
      li_name: li_form.li_name.value.trim(),
      li_contact: li_form.li_contact.value.trim(),
      li_content: li_form.li_content.value.trim()
    };

    if (!li_payload.li_name) {
      li_note.textContent = '请先填写昵称。';
      li_toast('请先填写昵称', 'error');
      return;
    }
    if (li_payload.li_content.length < 5) {
      li_note.textContent = '留言内容至少 5 个字，方便我们理解你的问题。';
      li_toast('留言内容至少 5 个字', 'error');
      return;
    }

    li_note.textContent = '正在提交...';
    li_submit.disabled = true;
    li_submit.textContent = '提交中...';
    try {
      await li_request('/messages', { method: 'POST', body: li_payload });
      li_form.reset();
      li_note.textContent = '留言提交成功，感谢你的反馈！';
      li_toast('留言提交成功', 'success');
    } catch (li_err) {
      console.error('[li_home] 留言提交失败', li_err);
      li_note.textContent = li_err.message || '提交失败，请稍后重试。';
      li_toast(li_err.message || '提交失败，请稍后重试', 'error');
    } finally {
      li_submit.disabled = false;
      li_submit.textContent = '提交留言';
    }
  });
}

function li_bind_hero_search() {
  const li_form = document.getElementById('li_hero_search');
  const li_input = document.getElementById('li_hero_keyword');
  if (!li_form || !li_input) return;

  li_form.addEventListener('submit', (li_event) => {
    li_event.preventDefault();
    const li_keyword = li_input.value.trim();
    window.location.href = `search.html?kw=${encodeURIComponent(li_keyword)}`;
  });
}

/* ============================================================
 * 四、首屏 Canvas 粒子动效
 * ============================================================ */
function li_init_hero_canvas() {
  const li_canvas = document.getElementById('li_hero_canvas');
  if (!li_canvas || !li_canvas.getContext) return;

  const li_ctx = li_canvas.getContext('2d');
  if (!li_ctx) return;

  const li_reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const li_dpr = Math.min(window.devicePixelRatio || 1, 2);
  let li_particles = [];
  let li_width = 0;
  let li_height = 0;
  let li_frame_id = null;

  function li_resize() {
    const li_rect = li_canvas.parentElement.getBoundingClientRect();
    li_width = Math.max(1, Math.round(li_rect.width));
    li_height = Math.max(1, Math.round(li_rect.height));
    li_canvas.width = Math.round(li_width * li_dpr);
    li_canvas.height = Math.round(li_height * li_dpr);
    li_ctx.setTransform(li_dpr, 0, 0, li_dpr, 0, 0);

    li_particles = Array.from({ length: 24 }, () => ({
      li_x: Math.random() * li_width,
      li_y: Math.random() * li_height,
      li_vx: (Math.random() - 0.5) * 0.18,
      li_vy: (Math.random() - 0.5) * 0.18,
      li_r: Math.random() * 1.8 + 0.7
    }));
  }

  function li_draw() {
    li_ctx.clearRect(0, 0, li_width, li_height);

    li_particles.forEach((li_p) => {
      if (!li_reduce) {
        li_p.li_x += li_p.li_vx;
        li_p.li_y += li_p.li_vy;
        if (li_p.li_x < 0 || li_p.li_x > li_width) li_p.li_vx *= -1;
        if (li_p.li_y < 0 || li_p.li_y > li_height) li_p.li_vy *= -1;
      }

      li_ctx.beginPath();
      li_ctx.arc(li_p.li_x, li_p.li_y, li_p.li_r, 0, Math.PI * 2);
      li_ctx.fillStyle = 'rgba(168, 240, 74, 0.62)';
      li_ctx.fill();
    });

    // 近距离粒子连线，形成缓慢的波纹感
    for (let li_i = 0; li_i < li_particles.length; li_i += 1) {
      for (let li_j = li_i + 1; li_j < li_particles.length; li_j += 1) {
        const li_a = li_particles[li_i];
        const li_b = li_particles[li_j];
        const li_gap = Math.hypot(li_a.li_x - li_b.li_x, li_a.li_y - li_b.li_y);
        if (li_gap > 92) continue;
        li_ctx.beginPath();
        li_ctx.moveTo(li_a.li_x, li_a.li_y);
        li_ctx.lineTo(li_b.li_x, li_b.li_y);
        li_ctx.strokeStyle = `rgba(92, 225, 230, ${0.2 * (1 - li_gap / 92)})`;
        li_ctx.lineWidth = 1;
        li_ctx.stroke();
      }
    }

    if (!li_reduce && !document.hidden) {
      li_frame_id = requestAnimationFrame(li_draw);
    }
  }

  li_resize();
  li_draw();

  window.addEventListener('resize', li_debounce(() => {
    if (li_frame_id) cancelAnimationFrame(li_frame_id);
    li_resize();
    li_draw();
  }, 250));
}

document.addEventListener('DOMContentLoaded', () => {
  li_carousel_init();
  li_init_hero_canvas();
  li_bind_hero_search();
  li_load_stats();
  li_load_categories();
  li_load_hot_articles();
  li_load_exercises();
  li_load_plans();
  li_bind_message_form();
});
