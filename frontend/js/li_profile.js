/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 「我的」页交互：登录态展示、收藏统计与列表、本地训练记录、菜单与后台入口
 */

const LI_PROFILE_GOAL_LABEL = {
  loss: '减脂',
  maintain: '维持',
  gain: '增肌'
};

const li_profile_state = {
  li_user: null,
  li_fav_type: 'article',
  li_fav_loaded: { article: false, exercise: false },
  li_fav_list: { article: [], exercise: [] },
  li_fav_total: { article: 0, exercise: 0 }
};

/* ============================================================
 * 一、通用工具
 * ============================================================ */
function li_profile_el(li_id) {
  return document.getElementById(li_id);
}

/**
 * 读取本地训练历史（li_tools.js 以 unshift 写入，最新一条在数组首位）
 */
function li_profile_read_history(li_key) {
  try {
    const li_raw = localStorage.getItem(li_key);
    const li_list = li_raw ? JSON.parse(li_raw) : [];
    return Array.isArray(li_list) ? li_list : [];
  } catch (li_err) {
    console.error('[li_profile] 本地记录解析失败', li_key, li_err);
    return [];
  }
}

function li_profile_role_badge(li_role) {
  return li_role === 'admin'
    ? '<span class="li_role_badge li_role_badge_admin">管理员</span>'
    : '<span class="li_role_badge">普通用户</span>';
}

function li_profile_avatar_html(li_user) {
  const li_avatar = li_user && li_user.li_avatar ? String(li_user.li_avatar) : '';
  if (li_avatar) {
    const li_alt = li_user.li_nickname || li_user.li_username || '用户头像';
    return `<img src="${li_escape_html(li_avatar)}" alt="${li_escape_html(li_alt)}">`;
  }
  const li_name = (li_user && (li_user.li_nickname || li_user.li_username)) || '我';
  return li_escape_html(String(li_name).trim().charAt(0) || '我');
}

/**
 * 控制需要登录才能查看的区块
 */
function li_profile_show_logged(li_logged) {
  ['li_profile_stats', 'li_recent_section', 'li_favorites'].forEach((li_id) => {
    const li_el = li_profile_el(li_id);
    if (li_el) li_el.hidden = !li_logged;
  });
  const li_logout = li_profile_el('li_logout');
  if (li_logout) li_logout.hidden = !li_logged;
}

/* ============================================================
 * 二、用户卡片与访客卡片
 * ============================================================ */
function li_profile_render_guest() {
  const li_box = li_profile_el('li_profile_card');
  if (!li_box) return;
  li_box.innerHTML = `
    <div class="li_profile_head li_profile_head_card">
      <span class="li_avatar"><i class="li_iconfont li_icon_user"></i></span>
      <div class="li_profile_meta">
        <h1>访客</h1>
        <p>登录后同步收藏与训练记录</p>
      </div>
    </div>
    <div class="li_guest_actions">
      <a class="li_btn" href="login.html?redirect=profile.html">登录</a>
      <a class="li_btn li_btn_ghost" href="register.html">注册</a>
    </div>`;
  li_profile_show_logged(false);
}

function li_profile_render_user(li_user) {
  const li_box = li_profile_el('li_profile_card');
  if (!li_box) return;
  const li_nickname = li_user.li_nickname || li_user.li_username || '力之云用户';
  li_box.innerHTML = `
    <div class="li_profile_head li_profile_head_card">
      <span class="li_avatar">${li_profile_avatar_html(li_user)}</span>
      <div class="li_profile_meta">
        <h1>${li_escape_html(li_nickname)}${li_profile_role_badge(li_user.li_role)}</h1>
        <p>@${li_escape_html(li_user.li_username || '')}</p>
      </div>
    </div>`;
  li_profile_show_logged(true);
}

/* ============================================================
 * 三、收藏统计与列表
 * ============================================================ */
function li_profile_paint_stat(li_type) {
  const li_el = li_profile_el(li_type === 'article' ? 'li_stat_article' : 'li_stat_exercise');
  if (li_el) li_el.textContent = String(li_profile_state.li_fav_total[li_type] || 0);
}

async function li_profile_fetch_favorites(li_type) {
  try {
    const li_data = await li_request(`/favorites?type=${li_type}`);
    const li_list = li_data && Array.isArray(li_data.li_list) ? li_data.li_list : [];
    const li_total = li_data && li_data.li_total != null ? Number(li_data.li_total) : li_list.length;

    li_profile_state.li_fav_list[li_type] = li_list;
    li_profile_state.li_fav_total[li_type] = Number.isFinite(li_total) ? li_total : li_list.length;
  } catch (li_err) {
    console.error(`[li_profile] ${li_type} 收藏加载失败`, li_err);
    li_profile_state.li_fav_list[li_type] = [];
    li_profile_state.li_fav_total[li_type] = 0;
  }
  li_profile_state.li_fav_loaded[li_type] = true;
  li_profile_paint_stat(li_type);
}

function li_profile_fav_title(li_item, li_type) {
  const li_title = li_item.li_title
    || li_item.li_name
    || li_item.li_target_title
    || li_item.li_target_name
    || li_item.li_article_title
    || li_item.li_exercise_name;
  if (li_title) return li_title;
  return li_type === 'article' ? '未命名文章' : '未命名动作';
}

function li_profile_fav_id(li_item) {
  if (li_item.li_target_id != null) return li_item.li_target_id;
  if (li_item.li_id != null) return li_item.li_id;
  return '';
}

function li_profile_render_favorites() {
  const li_box = li_profile_el('li_fav_list');
  if (!li_box) return;

  const li_type = li_profile_state.li_fav_type;
  const li_list = li_profile_state.li_fav_list[li_type] || [];
  const li_total_box = li_profile_el('li_fav_total');
  if (li_total_box) li_total_box.textContent = `共 ${li_profile_state.li_fav_total[li_type] || 0} 条`;

  if (!li_profile_state.li_fav_loaded[li_type]) {
    li_render_skeleton(li_box, 2);
    return;
  }

  if (!li_list.length) {
    li_render_empty(li_box, li_type === 'article'
      ? '还没有收藏文章，去科普页挑几篇吧'
      : '还没有收藏动作，去动作库看看吧');
    return;
  }

  const li_detail_page = li_type === 'article' ? 'knowledge-detail.html?id=' : 'exercise-detail.html?id=';
  li_box.innerHTML = li_list.map((li_item) => {
    const li_id = li_profile_fav_id(li_item);
    const li_time = li_item.li_created_at || li_item.li_time || li_item.li_create_time || '';
    return `
      <a class="li_fav_item" href="${li_detail_page}${encodeURIComponent(li_id)}">
        <span class="li_fav_text">
          <strong>${li_escape_html(li_profile_fav_title(li_item, li_type))}</strong>
          <small>${li_escape_html(li_format_date(li_time) || '时间未知')}</small>
        </span>
        <i class="li_iconfont li_icon_arrow_right"></i>
      </a>`;
  }).join('');
}

async function li_profile_load_favorites() {
  const li_box = li_profile_el('li_fav_list');
  if (li_box) li_render_skeleton(li_box, 2);
  await Promise.all(['article', 'exercise'].map((li_type) => li_profile_fetch_favorites(li_type)));
  li_profile_render_favorites();
}

function li_profile_bind_tabs() {
  document.querySelectorAll('[data-li-fav-tab]').forEach((li_btn) => {
    li_btn.addEventListener('click', () => {
      const li_type = li_btn.dataset.liFavTab;
      if (!li_type || li_type === li_profile_state.li_fav_type) return;

      li_profile_state.li_fav_type = li_type;
      document.querySelectorAll('[data-li-fav-tab]').forEach((li_tab) => {
        const li_active = li_tab.dataset.liFavTab === li_type;
        li_tab.classList.toggle('li_active', li_active);
        li_tab.setAttribute('aria-selected', li_active ? 'true' : 'false');
      });
      li_profile_render_favorites();
    });
  });
}

/* ============================================================
 * 四、最近训练记录
 * ============================================================ */
function li_profile_render_recent() {
  const li_box = li_profile_el('li_recent_grid');
  if (!li_box) return;

  const li_tdee = li_profile_read_history('li_tdee_history')[0];
  const li_plan = li_profile_read_history('li_plan_history')[0];

  const li_calorie_card = li_tdee
    ? `<div class="li_recent_card li_card">
        <h3>最近计算</h3>
        <p class="li_recent_main">
          BMR <b>${li_escape_html(li_tdee.li_bmr)}</b> /
          TDEE <b>${li_escape_html(li_tdee.li_tdee)}</b> /
          目标 <b>${li_escape_html(LI_PROFILE_GOAL_LABEL[li_tdee.li_goal] || li_tdee.li_goal || '未知')}</b>
        </p>
        <p class="li_recent_sub">${li_escape_html(li_format_date(li_tdee.li_time) || '')}</p>
      </div>`
    : `<div class="li_recent_card li_card li_recent_placeholder">
        <h3>最近计算</h3>
        <p>还没有热量计算记录，去训练工具算一次吧。</p>
      </div>`;

  const li_plan_card = li_plan
    ? `<div class="li_recent_card li_card">
        <h3>最近计划</h3>
        <p class="li_recent_main">
          <b>${li_escape_html(LI_PROFILE_GOAL_LABEL[li_plan.li_goal] || li_plan.li_goal || '训练')}</b>
          · 每周 <b>${li_escape_html(li_plan.li_days_per_week)}</b> 天
        </p>
        <p class="li_recent_sub">${li_escape_html(li_format_date(li_plan.li_time) || '')}</p>
      </div>`
    : `<div class="li_recent_card li_card li_recent_placeholder">
        <h3>最近计划</h3>
        <p>还没有训练计划记录，去训练工具生成一份吧。</p>
      </div>`;

  li_box.innerHTML = li_calorie_card + li_plan_card;
}

/* ============================================================
 * 五、菜单与退出登录
 * ============================================================ */
function li_profile_bind_menu() {
  const li_fav_link = li_profile_el('li_menu_fav');
  if (li_fav_link) {
    li_fav_link.addEventListener('click', (li_event) => {
      if (li_is_login()) return;
      li_event.preventDefault();
      li_toast('请先登录后查看收藏', 'info');
    });
  }

  const li_logout = li_profile_el('li_logout');
  if (li_logout) {
    li_logout.addEventListener('click', () => {
      li_clear_auth();
      li_toast('已退出登录', 'success');
      setTimeout(() => window.location.reload(), 260);
    });
  }
}

/* ============================================================
 * 六、登录态刷新与初始化
 * ============================================================ */
async function li_profile_refresh_user() {
  if (!li_is_login()) return null;
  try {
    const li_data = await li_request('/auth/me');
    const li_user = li_data && li_data.li_user ? li_data.li_user : null;
    if (li_user) {
      li_set_auth(localStorage.getItem('li_token'), li_user);
      li_profile_state.li_user = li_user;
    }
    return li_user;
  } catch (li_err) {
    // 401 已由 li_api 统一跳转登录页，这里不额外提示
    return null;
  }
}

async function li_profile_init() {
  li_profile_bind_tabs();
  li_profile_bind_menu();

  if (!li_is_login()) {
    li_profile_render_guest();
    return;
  }

  const li_cached = li_get_user();
  if (li_cached && typeof li_cached === 'object') {
    li_profile_state.li_user = li_cached;
  }

  if (li_profile_state.li_user) {
    li_profile_render_user(li_profile_state.li_user);
  } else {
    li_profile_show_logged(true);
    const li_card = li_profile_el('li_profile_card');
    if (li_card) li_card.innerHTML = '<div class="li_loading">正在同步账号信息...</div>';
  }

  const li_user = await li_profile_refresh_user();
  if (li_user) {
    li_profile_render_user(li_user);
  } else if (li_profile_state.li_user) {
    li_profile_render_user(li_profile_state.li_user);
  } else {
    li_profile_render_guest();
    return;
  }

  li_profile_render_recent();
  await li_profile_load_favorites();
}

document.addEventListener('DOMContentLoaded', li_profile_init);
