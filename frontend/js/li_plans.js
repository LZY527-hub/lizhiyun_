/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 训练计划列表：点击展开每周安排
 */

function li_render_plans(li_list) {
  const li_grid = document.getElementById('li_plan_list');
  if (!li_list.length) {
    li_render_error(li_grid, '暂无训练计划');
    return;
  }
  li_grid.innerHTML = li_list
    .map((li_item) => `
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
        <button type="button" class="li_btn li_btn_small li_btn_outline li_toggle_schedule">展开每周安排</button>
        <div class="li_schedule"></div>
      </div>`)
    .join('');

  li_grid.querySelectorAll('.li_toggle_schedule').forEach((li_btn) => {
    li_btn.addEventListener('click', () => li_toggle_schedule(li_btn));
  });
}

async function li_toggle_schedule(li_btn) {
  const li_card = li_btn.closest('.li_plan_card');
  const li_box = li_card.querySelector('.li_schedule');
  const li_plan_id = li_card.dataset.planId;

  if (li_box.classList.contains('li_show')) {
    li_box.classList.remove('li_show');
    li_btn.textContent = '展开每周安排';
    return;
  }

  if (!li_box.dataset.loaded) {
    li_btn.textContent = '加载中...';
    try {
      const li_data = await li_request(`/plans/${li_plan_id}`);
      li_box.textContent = li_data.li_detail.li_schedule;
      li_box.dataset.loaded = '1';
    } catch (li_err) {
      console.error('[li_plans] 计划详情加载失败', li_err);
      li_btn.textContent = '展开每周安排';
      li_box.textContent = '计划详情加载失败，请稍后重试。';
      li_box.classList.add('li_show');
      return;
    }
  }
  li_box.classList.add('li_show');
  li_btn.textContent = '收起安排';
}

async function li_load_plans() {
  const li_grid = document.getElementById('li_plan_list');
  try {
    const li_data = await li_request('/plans');
    li_render_plans(li_data.li_list);

    const li_plan_id = Number(li_get_query('planId'));
    if (li_plan_id) {
      const li_target = li_grid.querySelector(`.li_plan_card[data-plan-id="${li_plan_id}"] .li_toggle_schedule`);
      if (li_target) {
        li_target.click();
        li_target.closest('.li_plan_card').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  } catch (li_err) {
    console.error('[li_plans] 计划列表加载失败', li_err);
    li_render_error(li_grid, '训练计划加载失败，请确认后端服务是否启动');
  }
}

document.addEventListener('DOMContentLoaded', li_load_plans);
