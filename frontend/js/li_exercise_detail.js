/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 动作详情：步骤、要点、收藏与 FitQ&A 助手抽屉
 */

const li_exercise_fav_state = {
  li_id: 0,
  li_active: false,
  li_busy: false
};

/* ============================================================
 * 一、渲染动作
 * ============================================================ */
function li_render_exercise(li_detail) {
  const li_id = li_detail.li_id;
  li_exercise_fav_state.li_id = li_id;
  document.title = `${li_detail.li_name} · 力之云`;

  document.getElementById('li_breadcrumb').innerHTML =
    `<a href="index.html">首页</a> / <a href="exercises.html">动作库</a> / `
    + `<a href="exercises.html?bodyPart=${encodeURIComponent(li_detail.li_body_part)}">${li_escape_html(li_detail.li_body_part)}</a>`;

  document.getElementById('li_exercise_title').textContent = li_detail.li_name;
  document.getElementById('li_exercise_subtitle').textContent =
    `${li_detail.li_body_part} · ${li_detail.li_difficulty} · ${li_detail.li_equipment}`;

  document.getElementById('li_exercise_tags').innerHTML = `
    <span class="li_tag">${li_escape_html(li_detail.li_body_part)}</span>
    <span class="li_tag li_tag_cyan">${li_escape_html(li_detail.li_difficulty)}</span>
    <span class="li_tag li_tag_gray">${li_escape_html(li_detail.li_equipment)}</span>`;

  document.getElementById('li_fact_list').innerHTML = `
    <li><span>训练部位</span><b>${li_escape_html(li_detail.li_body_part)}</b></li>
    <li><span>难度</span><b>${li_escape_html(li_detail.li_difficulty)}</b></li>
    <li><span>所需器械</span><b>${li_escape_html(li_detail.li_equipment)}</b></li>
    <li><span>目标肌群</span><b>${li_escape_html(li_detail.li_target)}</b></li>
    <li><span>建议量</span><b>${li_escape_html(li_detail.li_duration)}</b></li>
    <li><span>参考消耗</span><b>${li_escape_html(li_detail.li_calories)}</b></li>`;

  const li_steps = String(li_detail.li_steps || '')
    .split('\n')
    .filter((li_text) => li_text.trim());
  document.getElementById('li_step_list').innerHTML = li_steps.length
    ? li_steps.map((li_text) => `<div class="li_step">${li_escape_html(li_text)}</div>`).join('')
    : '<div class="li_empty">暂无步骤说明。</div>';

  const li_tips = String(li_detail.li_tips || '')
    .split('\n')
    .filter((li_text) => li_text.trim());
  document.getElementById('li_tip_list').innerHTML = li_tips.length
    ? li_tips.map((li_text) => `<div class="li_tip_item">${li_escape_html(li_text)}</div>`).join('')
    : '<div class="li_empty">暂无要点提示。</div>';

  const li_intro = document.getElementById('li_ai_intro');
  if (li_intro) {
    li_intro.textContent = `正在查看「${li_detail.li_name}」，可以问我这个动作的细节。`;
  }

  const li_steps_text = String(li_detail.li_steps || '').replace(/\s+/g, ' ').slice(0, 200);
  li_ai_set_context({
    contextTitle: li_detail.li_name,
    context: `目标肌群：${li_detail.li_target}；动作步骤：${li_steps_text}`
  });

  li_init_favorite();
}

/* ============================================================
 * 二、收藏
 * ============================================================ */
function li_fav_paint() {
  const li_btn = document.getElementById('li_fav_btn');
  const li_text = document.getElementById('li_fav_text');
  if (!li_btn || !li_text) return;
  li_btn.classList.toggle('li_fav_active', li_exercise_fav_state.li_active);
  li_btn.setAttribute('aria-pressed', li_exercise_fav_state.li_active ? 'true' : 'false');
  li_text.textContent = li_exercise_fav_state.li_active ? '已收藏' : '收藏动作';
}

async function li_init_favorite() {
  li_exercise_fav_state.li_active = false;
  li_fav_paint();
  if (!li_is_login() || !li_exercise_fav_state.li_id) return;

  try {
    const li_data = await li_request(`/favorites/check?type=exercise&id=${li_exercise_fav_state.li_id}`);
    li_exercise_fav_state.li_active = Boolean(
      li_data.li_favorited ?? li_data.li_is_favorite ?? li_data.li_exists ?? li_data.favorited
    );
    li_fav_paint();
  } catch (li_err) {
    console.error('[li_exercise_detail] 收藏状态获取失败', li_err);
  }
}

async function li_toggle_favorite() {
  const li_id = li_exercise_fav_state.li_id;
  if (!li_id) return;
  if (!li_require_login(`exercise-detail.html?id=${li_id}`)) return;
  if (li_exercise_fav_state.li_busy) return;

  li_exercise_fav_state.li_busy = true;
  const li_btn = document.getElementById('li_fav_btn');
  if (li_btn) li_btn.disabled = true;

  try {
    if (li_exercise_fav_state.li_active) {
      await li_request(`/favorites/exercise/${li_id}`, { method: 'DELETE' });
      li_exercise_fav_state.li_active = false;
      li_toast('已取消收藏', 'success');
    } else {
      await li_request('/favorites', {
        method: 'POST',
        body: { li_target_type: 'exercise', li_target_id: li_id }
      });
      li_exercise_fav_state.li_active = true;
      li_toast('收藏成功', 'success');
    }
    li_fav_paint();
  } catch (li_err) {
    console.error('[li_exercise_detail] 收藏操作失败', li_err);
    li_toast(li_err.message || '收藏失败，请稍后再试', 'error');
  } finally {
    li_exercise_fav_state.li_busy = false;
    if (li_btn) li_btn.disabled = false;
  }
}

/* ============================================================
 * 三、加载
 * ============================================================ */
async function li_load_exercise_detail() {
  const li_id = Number(li_get_query('id'));
  if (!li_id) {
    document.getElementById('li_exercise_title').textContent = '缺少动作编号';
    document.getElementById('li_exercise_subtitle').textContent = '';
    li_render_empty(document.getElementById('li_step_list'), '请从动作库进入动作详情。');
    return;
  }
  try {
    const li_data = await li_request(`/exercises/${li_id}`);
    li_render_exercise(li_data.li_detail);
  } catch (li_err) {
    console.error('[li_exercise_detail] 动作详情加载失败', li_err);
    document.getElementById('li_exercise_title').textContent = '动作加载失败';
    document.getElementById('li_exercise_subtitle').textContent = '';
    li_render_empty(document.getElementById('li_step_list'), li_err.message || '动作不存在');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  li_ai_init({ scene: 'exercise' });
  document.getElementById('li_fav_btn').addEventListener('click', li_toggle_favorite);
  li_load_exercise_detail();
});
