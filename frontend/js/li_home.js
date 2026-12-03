/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 首页逻辑：统计、分类、热门文章、精选动作、训练计划、留言提交
 */

async function li_load_stats() {
  try {
    const li_data = await li_request('/stats');
    const li_stats = li_data.li_stats;
    document.getElementById('li_stat_article').textContent = li_stats.li_article_count;
    document.getElementById('li_stat_exercise').textContent = li_stats.li_exercise_count;
    document.getElementById('li_stat_plan').textContent = li_stats.li_plan_count;
    document.getElementById('li_stat_read').textContent = li_stats.li_read_total;
  } catch (li_err) {
    console.error('[li_home] 统计数据加载失败', li_err);
  }
}

async function li_load_categories() {
  const li_grid = document.getElementById('li_category_grid');
  try {
    const li_data = await li_request('/categories');
    li_grid.innerHTML = li_data.li_list
      .map((li_item, li_index) => `
        <a class="li_cat_card" href="knowledge.html?categoryId=${li_item.li_id}">
          <span class="li_cat_index">${String(li_index + 1).padStart(2, '0')}</span>
          <h3>${li_escape_html(li_item.li_name)}</h3>
          <p>${li_escape_html(li_item.li_description)}</p>
          <span class="li_cat_arrow">查看相关文章 →</span>
        </a>`)
      .join('');
  } catch (li_err) {
    console.error('[li_home] 分类加载失败', li_err);
    li_render_error(li_grid, '分类加载失败，请确认后端服务是否启动');
  }
}

async function li_load_hot_articles() {
  const li_grid = document.getElementById('li_hot_grid');
  try {
    const li_data = await li_request('/articles?hot=1&pageSize=3');
    if (!li_data.li_list.length) {
      return li_render_error(li_grid, '暂无热门文章');
    }
    li_grid.innerHTML = li_data.li_list
      .map((li_item) => `
        <a class="li_article_card" href="knowledge-detail.html?id=${li_item.li_id}">
          <div class="li_card_cover">
            <img src="${li_get_category_image(li_item.li_category_id)}" alt="${li_escape_html(li_item.li_title)}">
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
  } catch (li_err) {
    console.error('[li_home] 热门文章加载失败', li_err);
    li_render_error(li_grid, '热门文章加载失败');
  }
}

async function li_load_exercises() {
  const li_grid = document.getElementById('li_exercise_grid');
  try {
    const li_data = await li_request('/exercises');
    li_grid.innerHTML = li_data.li_list
      .slice(0, 4)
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
            <span class="li_tag li_tag_gray">${li_escape_html(li_item.li_duration)}</span>
          </div>
        </a>`)
      .join('');
  } catch (li_err) {
    console.error('[li_home] 动作加载失败', li_err);
    li_render_error(li_grid, '动作数据加载失败');
  }
}

async function li_load_plans() {
  const li_grid = document.getElementById('li_plan_grid');
  try {
    const li_data = await li_request('/plans');
    li_grid.innerHTML = li_data.li_list
      .slice(0, 4)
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
    li_render_error(li_grid, '训练计划加载失败');
  }
}

function li_bind_message_form() {
  const li_form = document.getElementById('li_message_form');
  const li_note = document.getElementById('li_form_note');
  if (!li_form) return;

  li_form.addEventListener('submit', async (li_event) => {
    li_event.preventDefault();
    const li_payload = {
      li_name: li_form.li_name.value.trim(),
      li_contact: li_form.li_contact.value.trim(),
      li_content: li_form.li_content.value.trim()
    };
    if (!li_payload.li_name || li_payload.li_content.length < 5) {
      li_note.textContent = '请填写昵称，并让留言不少于 5 个字。';
      li_note.style.color = '#c2410c';
      return;
    }
    li_note.style.color = '';
    li_note.textContent = '正在提交...';
    try {
      await li_request('/messages', { method: 'POST', body: li_payload });
      li_form.reset();
      li_note.textContent = '留言提交成功，感谢你的反馈！';
      li_note.style.color = '#2f6b1c';
    } catch (li_err) {
      console.error('[li_home] 留言提交失败', li_err);
      li_note.textContent = li_err.message || '提交失败，请稍后重试。';
      li_note.style.color = '#c2410c';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  li_load_stats();
  li_load_categories();
  li_load_hot_articles();
  li_load_exercises();
  li_load_plans();
  li_bind_message_form();
});
