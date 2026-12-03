/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 动作详情页逻辑
 */

function li_render_exercise(li_detail) {
  document.title = `${li_detail.li_name} · 力之云`;

  document.getElementById('li_breadcrumb').innerHTML =
    `<a href="index.html">首页</a> / <a href="exercises.html">动作库</a> / <a href="exercises.html?bodyPart=${encodeURIComponent(li_detail.li_body_part)}">${li_escape_html(li_detail.li_body_part)}</a>`;

  document.getElementById('li_exercise_title').textContent = li_detail.li_name;
  document.getElementById('li_exercise_subtitle').textContent =
    `${li_detail.li_body_part} · ${li_detail.li_difficulty} · ${li_detail.li_equipment}`;

  document.getElementById('li_fact_list').innerHTML = `
    <li><span>训练部位</span><b>${li_escape_html(li_detail.li_body_part)}</b></li>
    <li><span>难度</span><b>${li_escape_html(li_detail.li_difficulty)}</b></li>
    <li><span>所需器械</span><b>${li_escape_html(li_detail.li_equipment)}</b></li>
    <li><span>主要肌群</span><b>${li_escape_html(li_detail.li_target)}</b></li>
    <li><span>建议量</span><b>${li_escape_html(li_detail.li_duration)}</b></li>
    <li><span>参考消耗</span><b>${li_escape_html(li_detail.li_calories)}</b></li>`;

  const li_steps = String(li_detail.li_steps).split('\n').filter((li_text) => li_text.trim());
  document.getElementById('li_step_list').innerHTML = li_steps
    .map((li_text) => `<div class="li_step">${li_escape_html(li_text)}</div>`)
    .join('');

  const li_tips = String(li_detail.li_tips).split('\n').filter((li_text) => li_text.trim());
  document.getElementById('li_tip_list').innerHTML = li_tips
    .map((li_text) => `<div class="li_tip_item">${li_escape_html(li_text)}</div>`)
    .join('');
}

async function li_load_exercise_detail() {
  const li_id = Number(li_get_query('id'));
  if (!li_id) {
    document.getElementById('li_exercise_title').textContent = '缺少动作编号';
    document.getElementById('li_step_list').innerHTML = '<div class="li_empty">请从动作库进入动作详情。</div>';
    return;
  }
  try {
    const li_data = await li_request(`/exercises/${li_id}`);
    li_render_exercise(li_data.li_detail);
  } catch (li_err) {
    console.error('[li_exercise_detail] 动作详情加载失败', li_err);
    document.getElementById('li_exercise_title').textContent = '动作加载失败';
    document.getElementById('li_step_list').innerHTML = `<div class="li_empty">${li_escape_html(li_err.message || '动作不存在')}</div>`;
  }
}

document.addEventListener('DOMContentLoaded', li_load_exercise_detail);
