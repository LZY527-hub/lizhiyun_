/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 动作库列表：按训练部位筛选 + 关键词搜索
 */
const li_exercise_state = {
  li_bodyPart: li_get_query('bodyPart') || '',
  li_keyword: '',
  li_bodyParts: []
};

function li_render_body_chips() {
  const li_chips = document.getElementById('li_body_chips');
  const li_all = `<button type="button" class="li_chip ${li_exercise_state.li_bodyPart === '' ? 'li_active' : ''}" data-part="">全部</button>`;
  li_chips.innerHTML = li_all + li_exercise_state.li_bodyParts
    .map((li_part) => `<button type="button" class="li_chip ${li_exercise_state.li_bodyPart === li_part ? 'li_active' : ''}" data-part="${li_escape_html(li_part)}">${li_escape_html(li_part)}</button>`)
    .join('');

  li_chips.querySelectorAll('.li_chip').forEach((li_btn) => {
    li_btn.addEventListener('click', () => {
      li_exercise_state.li_bodyPart = li_btn.dataset.part;
      li_render_body_chips();
      li_load_exercises();
    });
  });
}

async function li_load_exercises() {
  const li_grid = document.getElementById('li_exercise_list');
  const li_params = [];
  if (li_exercise_state.li_bodyPart) {
    li_params.push(`bodyPart=${encodeURIComponent(li_exercise_state.li_bodyPart)}`);
  }
  if (li_exercise_state.li_keyword) {
    li_params.push(`keyword=${encodeURIComponent(li_exercise_state.li_keyword)}`);
  }
  try {
    const li_data = await li_request(`/exercises?${li_params.join('&')}`);
    li_exercise_state.li_bodyParts = li_data.li_bodyParts;
    li_render_body_chips();

    if (!li_data.li_list.length) {
      li_render_error(li_grid, '没有找到匹配的动作，换个部位或关键词试试');
      return;
    }
    li_grid.innerHTML = li_data.li_list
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
            <span class="li_tag li_tag_gray">${li_escape_html(li_item.li_duration)}</span>
          </div>
        </a>`)
      .join('');
  } catch (li_err) {
    console.error('[li_exercises] 动作列表加载失败', li_err);
    li_render_error(li_grid, '动作加载失败，请确认后端服务是否启动');
  }
}

function li_bind_search() {
  const li_form = document.getElementById('li_exercise_search');
  const li_input = document.getElementById('li_exercise_keyword');
  li_form.addEventListener('submit', (li_event) => {
    li_event.preventDefault();
    li_exercise_state.li_keyword = li_input.value.trim();
    li_load_exercises();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  li_bind_search();
  li_load_exercises();
});
