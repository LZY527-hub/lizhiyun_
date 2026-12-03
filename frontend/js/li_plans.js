/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 训练计划：计划卡片 + 每日安排手风琴（同一时间只展开一个）
 */

/* ============================================================
 * 一、渲染
 * ============================================================ */
function li_plan_card_html(li_item) {
  return `
    <div class="li_plan_card" data-plan-id="${li_item.li_id}">
      <span class="li_tag">${li_escape_html(li_item.li_goal)}</span>
      <h3>${li_escape_html(li_item.li_name)}</h3>
      <p>${li_escape_html(li_item.li_description)}</p>
      <div class="li_plan_info">
        <span>人群 <b>${li_escape_html(li_item.li_level)}</b></span>
        <span>周期 <b>${li_item.li_weeks} 周</b></span>
        <span>每周 <b>${li_item.li_days_per_week} 天</b></span>
        <span>单次 <b>${li_item.li_duration_min} 分钟</b></span>
      </div>
      <button class="li_btn li_btn_small li_btn_outline li_toggle_schedule" type="button">展开每日安排</button>
      <div class="li_schedule"></div>
    </div>`;
}

function li_plan_schedule_html(li_schedule) {
  const li_lines = String(li_schedule || '')
    .split('\n')
    .filter((li_text) => li_text.trim());
  if (!li_lines.length) return '<p class="li_sched_loading">这份计划暂无详细安排。</p>';
  return li_lines
    .map((li_text, li_index) => `
      <div class="li_sched_row">
        <span class="li_sched_index">${li_index + 1}</span>
        <span class="li_sched_text">${li_escape_html(li_text)}</span>
      </div>`)
    .join('');
}

function li_plan_render(li_list) {
  const li_grid = document.getElementById('li_plan_list');
  if (!li_list.length) {
    li_render_empty(li_grid, '暂无训练计划');
    return;
  }
  li_grid.innerHTML = li_list.map(li_plan_card_html).join('');
  li_grid.querySelectorAll('.li_plan_card').forEach((li_card) => {
    li_card.addEventListener('click', () => li_plan_toggle(li_card));
  });
}

/* ============================================================
 * 二、手风琴
 * ============================================================ */
function li_plan_close_all() {
  document.querySelectorAll('#li_plan_list .li_plan_card').forEach((li_card) => {
    const li_box = li_card.querySelector('.li_schedule');
    const li_btn = li_card.querySelector('.li_toggle_schedule');
    if (li_box) li_box.classList.remove('li_show');
    if (li_btn) li_btn.textContent = '展开每日安排';
  });
}

async function li_plan_toggle(li_card) {
  const li_box = li_card.querySelector('.li_schedule');
  const li_btn = li_card.querySelector('.li_toggle_schedule');
  const li_plan_id = li_card.dataset.planId;
  if (!li_box || !li_plan_id) return;

  const li_was_open = li_box.classList.contains('li_show');
  li_plan_close_all();
  if (li_was_open) return;

  li_box.innerHTML = '<p class="li_sched_loading">正在加载每日安排...</p>';
  li_box.classList.add('li_show');
  if (li_btn) {
    li_btn.disabled = true;
    li_btn.textContent = '加载中...';
  }

  try {
    if (li_box.dataset.loaded !== '1') {
      const li_data = await li_request(`/plans/${li_plan_id}`);
      li_box.innerHTML = li_plan_schedule_html((li_data.li_detail || {}).li_schedule);
      li_box.dataset.loaded = '1';
    }
    if (li_box.classList.contains('li_show') && li_btn) li_btn.textContent = '收起安排';
  } catch (li_err) {
    console.error('[li_plans] 计划详情加载失败', li_err);
    li_box.innerHTML = '<p class="li_sched_loading">每日安排加载失败，请稍后重试。</p>';
    if (li_btn) li_btn.textContent = '展开每日安排';
    li_toast(li_err.message || '计划详情加载失败', 'error');
  } finally {
    if (li_btn) li_btn.disabled = false;
  }
}

/* ============================================================
 * 三、加载
 * ============================================================ */
async function li_load_plans() {
  const li_grid = document.getElementById('li_plan_list');
  li_render_skeleton(li_grid, 3);
  try {
    const li_data = await li_request('/plans');
    li_grid.innerHTML = '';
    li_plan_render(li_data.li_list || []);

    const li_plan_id = Number(li_get_query('planId'));
    if (li_plan_id) {
      const li_target = li_grid.querySelector(`.li_plan_card[data-plan-id="${li_plan_id}"]`);
      if (li_target) {
        li_plan_toggle(li_target);
        li_target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  } catch (li_err) {
    console.error('[li_plans] 计划列表加载失败', li_err);
    li_render_empty(li_grid, '训练计划加载失败，请确认后端服务是否启动');
  }
}

document.addEventListener('DOMContentLoaded', li_load_plans);
