/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 动作库列表：部位 / 难度筛选 + 关键词搜索 + 前端分批加载
 */
const li_exercise_state = {
  li_bodyPart: li_get_query('bodyPart') || '',
  li_difficulty: li_get_query('difficulty') || '',
  li_keyword: li_get_query('keyword') || li_get_query('kw') || '',
  li_bodyParts: [],
  li_all: [],
  li_shown: 0,
  li_batch: 8,
  li_loading: false
};

const li_exercise_difficulties = ['入门', '进阶', '高阶'];

/* ============================================================
 * 一、筛选 chips
 * ============================================================ */
function li_exercise_chip_html(li_value, li_label, li_active) {
  return `<button type="button" class="li_chip ${li_active ? 'li_active' : ''}" data-value="${li_escape_html(li_value)}">${li_escape_html(li_label)}</button>`;
}

function li_render_body_chips() {
  const li_box = document.getElementById('li_body_chips');
  if (!li_box) return;

  const li_parts = li_exercise_state.li_bodyParts.slice();
  if (li_exercise_state.li_bodyPart && !li_parts.includes(li_exercise_state.li_bodyPart)) {
    li_parts.unshift(li_exercise_state.li_bodyPart);
  }

  li_box.innerHTML = li_exercise_chip_html('', '全部', li_exercise_state.li_bodyPart === '')
    + li_parts.map((li_part) => li_exercise_chip_html(
      li_part,
      li_part,
      li_exercise_state.li_bodyPart === li_part
    )).join('');

  li_box.querySelectorAll('.li_chip').forEach((li_chip) => {
    li_chip.addEventListener('click', () => {
      li_exercise_state.li_bodyPart = li_chip.dataset.value || '';
      li_render_body_chips();
      li_fetch_exercises();
    });
  });
}

function li_render_difficulty_chips() {
  const li_box = document.getElementById('li_difficulty_chips');
  if (!li_box) return;

  const li_levels = li_exercise_difficulties.slice();
  if (li_exercise_state.li_difficulty && !li_levels.includes(li_exercise_state.li_difficulty)) {
    li_levels.unshift(li_exercise_state.li_difficulty);
  }

  li_box.innerHTML = li_exercise_chip_html('', '全部', li_exercise_state.li_difficulty === '')
    + li_levels.map((li_level) => li_exercise_chip_html(
      li_level,
      li_level,
      li_exercise_state.li_difficulty === li_level
    )).join('');

  li_box.querySelectorAll('.li_chip').forEach((li_chip) => {
    li_chip.addEventListener('click', () => {
      li_exercise_state.li_difficulty = li_chip.dataset.value || '';
      li_render_difficulty_chips();
      li_fetch_exercises();
    });
  });
}

/* ============================================================
 * 二、动作卡片与分批渲染
 * ============================================================ */
function li_exercise_card_html(li_item, li_index) {
  return `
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
        <span class="li_tag li_tag_gray">${li_escape_html(li_item.li_duration)}</span>
      </div>
    </a>`;
}

function li_exercise_paint_more() {
  const li_more = document.getElementById('li_exercise_more');
  const li_end = document.getElementById('li_exercise_end');
  if (!li_more || !li_end) return;

  const li_has_more = li_exercise_state.li_shown < li_exercise_state.li_all.length;
  li_more.hidden = !li_has_more;
  li_more.disabled = false;
  li_more.textContent = '加载更多';
  li_end.hidden = li_has_more || li_exercise_state.li_all.length === 0;
}

function li_render_next_batch() {
  const li_grid = document.getElementById('li_exercise_list');
  if (!li_grid) return;

  const li_start = li_exercise_state.li_shown;
  const li_items = li_exercise_state.li_all.slice(li_start, li_start + li_exercise_state.li_batch);
  if (!li_items.length) {
    li_exercise_paint_more();
    return;
  }

  li_grid.insertAdjacentHTML('beforeend', li_items
    .map((li_item, li_index) => li_exercise_card_html(li_item, li_start + li_index))
    .join(''));
  li_exercise_state.li_shown += li_items.length;
  li_exercise_paint_more();
}

/* ============================================================
 * 三、请求
 * ============================================================ */
async function li_fetch_exercises() {
  if (li_exercise_state.li_loading) return;
  li_exercise_state.li_loading = true;

  const li_grid = document.getElementById('li_exercise_list');
  const li_more = document.getElementById('li_exercise_more');
  const li_end = document.getElementById('li_exercise_end');

  const li_params = [];
  if (li_exercise_state.li_bodyPart) {
    li_params.push(`bodyPart=${encodeURIComponent(li_exercise_state.li_bodyPart)}`);
  }
  if (li_exercise_state.li_difficulty) {
    li_params.push(`difficulty=${encodeURIComponent(li_exercise_state.li_difficulty)}`);
  }
  if (li_exercise_state.li_keyword) {
    li_params.push(`keyword=${encodeURIComponent(li_exercise_state.li_keyword)}`);
  }

  li_grid.innerHTML = '';
  li_render_skeleton(li_grid, 3);
  if (li_more) {
    li_more.hidden = true;
    li_more.disabled = true;
  }
  if (li_end) li_end.hidden = true;

  try {
    const li_data = await li_request(`/exercises${li_params.length ? `?${li_params.join('&')}` : ''}`);
    li_exercise_state.li_bodyParts = Array.isArray(li_data.li_bodyParts) ? li_data.li_bodyParts : [];
    li_render_body_chips();
    li_render_difficulty_chips();

    li_exercise_state.li_all = li_data.li_list || [];
    li_exercise_state.li_shown = 0;
    li_grid.innerHTML = '';

    if (!li_exercise_state.li_all.length) {
      li_render_empty(li_grid, '没有找到匹配的动作，换个部位、难度或关键词试试');
      li_exercise_paint_more();
      return;
    }

    li_render_next_batch();
  } catch (li_err) {
    console.error('[li_exercises] 动作列表加载失败', li_err);
    li_render_empty(li_grid, '动作加载失败，请确认后端服务是否启动');
    li_exercise_paint_more();
  } finally {
    li_exercise_state.li_loading = false;
    if (li_more) li_more.disabled = false;
  }
}

function li_bind_exercise_search() {
  const li_form = document.getElementById('li_exercise_search');
  const li_input = document.getElementById('li_exercise_keyword');
  if (!li_form || !li_input) return;

  li_input.value = li_exercise_state.li_keyword;
  li_form.addEventListener('submit', (li_event) => {
    li_event.preventDefault();
    li_exercise_state.li_keyword = li_input.value.trim();
    li_fetch_exercises();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  li_bind_exercise_search();
  li_render_body_chips();
  li_render_difficulty_chips();
  document.getElementById('li_exercise_more').addEventListener('click', li_render_next_batch);
  li_fetch_exercises();
});
