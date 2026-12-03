/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 全局搜索：文章 / 动作 / 计划并行搜索、结果 Tab 过滤、搜索历史
 */
const LI_SEARCH_HISTORY_STORE = 'li_search_history';
const LI_SEARCH_HISTORY_LIMIT = 8;

const li_search_state = {
  li_keyword: '',
  li_tab: 'all',
  li_articles: [],
  li_exercises: [],
  li_plans: [],
  li_loading: false
};

/* ============================================================
 * 一、搜索历史（localStorage: li_search_history）
 * ============================================================ */
function li_read_history() {
  try {
    const li_raw = localStorage.getItem(LI_SEARCH_HISTORY_STORE);
    const li_list = JSON.parse(li_raw || '[]');
    if (!Array.isArray(li_list)) return [];
    return li_list
      .filter((li_item) => typeof li_item === 'string' && li_item.trim())
      .slice(0, LI_SEARCH_HISTORY_LIMIT);
  } catch (li_err) {
    console.error('[li_search] 搜索历史读取失败', li_err);
    return [];
  }
}

function li_write_history(li_keyword) {
  const li_word = String(li_keyword || '').trim();
  if (!li_word) return;
  const li_list = li_read_history().filter((li_item) => li_item !== li_word);
  li_list.unshift(li_word);
  try {
    localStorage.setItem(
      LI_SEARCH_HISTORY_STORE,
      JSON.stringify(li_list.slice(0, LI_SEARCH_HISTORY_LIMIT))
    );
  } catch (li_err) {
    console.error('[li_search] 搜索历史写入失败', li_err);
  }
}

function li_render_history() {
  const li_box = document.getElementById('li_search_history_box');
  const li_chips = document.getElementById('li_history_chips');
  if (!li_box || !li_chips) return;

  const li_list = li_read_history();
  li_box.hidden = li_list.length === 0;
  if (!li_list.length) {
    li_chips.innerHTML = '';
    return;
  }

  li_chips.innerHTML = li_list
    .map((li_word) => `<button type="button" class="li_chip" data-word="${li_escape_html(li_word)}">${li_escape_html(li_word)}</button>`)
    .join('');

  li_chips.querySelectorAll('.li_chip').forEach((li_chip) => {
    li_chip.addEventListener('click', () => {
      const li_word = li_chip.dataset.word || '';
      const li_input = document.getElementById('li_search_input');
      if (li_input) li_input.value = li_word;
      li_execute_search(li_word);
    });
  });
}

function li_bind_history_clear() {
  const li_clear = document.getElementById('li_history_clear');
  if (!li_clear) return;
  li_clear.addEventListener('click', () => {
    try {
      localStorage.removeItem(LI_SEARCH_HISTORY_STORE);
    } catch (li_err) {
      console.error('[li_search] 搜索历史清空失败', li_err);
    }
    li_render_history();
    li_toast('搜索历史已清空');
  });
}

/* ============================================================
 * 二、结果卡片
 * ============================================================ */
function li_search_article_html(li_item) {
  const li_keyword = li_search_state.li_keyword;
  return `
    <a class="li_article_card" href="knowledge-detail.html?id=${li_item.li_id}">
      <div class="li_card_cover">
        <img src="${li_get_article_image(li_item.li_id, li_item.li_category_id)}" alt="${li_escape_html(li_item.li_title)}">
      </div>
      <div class="li_card_body">
        <span class="li_tag">${li_escape_html(li_item.li_category_name || '科普')}</span>
        <h3>${li_highlight_keyword(li_item.li_title, li_keyword)}</h3>
        <p>${li_highlight_keyword(li_item.li_summary, li_keyword)}</p>
        <div class="li_meta">
          <span>${li_escape_html(li_item.li_author)}</span>
          <span><i class="li_iconfont li_icon_clock"></i>${li_format_date(li_item.li_publish_time)} · <i class="li_iconfont li_icon_bookmark"></i>${li_item.li_read_count}</span>
        </div>
      </div>
    </a>`;
}

function li_search_exercise_html(li_item) {
  const li_keyword = li_search_state.li_keyword;
  return `
    <a class="li_ex_card" href="exercise-detail.html?id=${li_item.li_id}">
      <div class="li_ex_top">
        <span class="li_tag li_tag_cyan">${li_escape_html(li_item.li_body_part)}</span>
        <span class="li_ex_num">动作</span>
      </div>
      <h3>${li_highlight_keyword(li_item.li_name, li_keyword)}</h3>
      <p class="li_ex_target">${li_highlight_keyword(li_item.li_target, li_keyword)}</p>
      <div class="li_ex_foot">
        <span class="li_tag li_tag_gray">${li_escape_html(li_item.li_difficulty)}</span>
        <span class="li_tag li_tag_gray">${li_escape_html(li_item.li_equipment)}</span>
      </div>
    </a>`;
}

function li_search_plan_html(li_item) {
  const li_keyword = li_search_state.li_keyword;
  return `
    <a class="li_plan_card" href="plans.html">
      <span class="li_tag">${li_highlight_keyword(li_item.li_goal, li_keyword)}</span>
      <h3>${li_highlight_keyword(li_item.li_name, li_keyword)}</h3>
      <p>${li_highlight_keyword(li_item.li_description, li_keyword)}</p>
      <div class="li_plan_info">
        <span>人群 <b>${li_escape_html(li_item.li_level)}</b></span>
        <span>周期 <b>${li_item.li_weeks} 周</b></span>
        <span>每周 <b>${li_item.li_days_per_week} 天</b></span>
      </div>
    </a>`;
}

/* ============================================================
 * 三、结果渲染与 Tab 过滤（不重复请求）
 * ============================================================ */
function li_search_counts() {
  return {
    li_article: li_search_state.li_articles.length,
    li_exercise: li_search_state.li_exercises.length,
    li_plan: li_search_state.li_plans.length,
    li_total: li_search_state.li_articles.length
      + li_search_state.li_exercises.length
      + li_search_state.li_plans.length
  };
}

function li_search_section_html(li_title, li_count, li_grid_class, li_cards) {
  if (!li_count) return '';
  return `
    <section class="li_result_group">
      <div class="li_result_head">
        <h2>${li_title}</h2>
        <span>${li_count} 条</span>
      </div>
      <div class="${li_grid_class}">${li_cards}</div>
    </section>`;
}

function li_render_results() {
  const li_box = document.getElementById('li_search_results');
  if (!li_box) return;

  const li_keyword = li_search_state.li_keyword;
  if (!li_keyword) {
    li_render_empty(li_box, '输入关键词，搜索科普文章、标准动作与训练计划');
    return;
  }

  const li_counts = li_search_counts();
  if (!li_counts.li_total) {
    li_render_empty(li_box, `没有找到与“${li_keyword}”相关的内容，换个关键词试试`);
    return;
  }

  const li_tab = li_search_state.li_tab;
  const li_sections = [];

  if (li_tab === 'all' || li_tab === 'article') {
    li_sections.push(li_search_section_html(
      '科普文章',
      li_counts.li_article,
      'li_card_grid',
      li_search_state.li_articles.map(li_search_article_html).join('')
    ));
  }
  if (li_tab === 'all' || li_tab === 'exercise') {
    li_sections.push(li_search_section_html(
      '标准动作',
      li_counts.li_exercise,
      'li_ex_grid',
      li_search_state.li_exercises.map(li_search_exercise_html).join('')
    ));
  }
  if (li_tab === 'all' || li_tab === 'plan') {
    li_sections.push(li_search_section_html(
      '训练计划',
      li_counts.li_plan,
      'li_plan_grid',
      li_search_state.li_plans.map(li_search_plan_html).join('')
    ));
  }

  const li_content = li_sections.filter(Boolean).join('');
  if (!li_content) {
    const li_labels = { article: '文章', exercise: '动作', plan: '计划' };
    li_render_empty(li_box, `“${li_keyword}”下没有${li_labels[li_tab] || ''}结果`);
    return;
  }

  li_box.innerHTML = `<p class="li_search_summary">“${li_escape_html(li_keyword)}” 共找到 ${li_counts.li_total} 条结果</p>${li_content}`;
}

function li_bind_tabs() {
  const li_tabs = document.getElementById('li_search_tabs');
  if (!li_tabs) return;

  li_tabs.querySelectorAll('.li_tab').forEach((li_tab) => {
    li_tab.addEventListener('click', () => {
      const li_value = li_tab.dataset.tab || 'all';
      if (li_value === li_search_state.li_tab) return;
      li_search_state.li_tab = li_value;
      li_tabs.querySelectorAll('.li_tab').forEach((li_item) => {
        li_item.classList.toggle('li_active', li_item.dataset.tab === li_value);
      });
      if (li_search_state.li_keyword) li_render_results();
    });
  });
}

/* ============================================================
 * 四、搜索请求
 * ============================================================ */
function li_plan_matches(li_item, li_keyword) {
  const li_word = li_keyword.toLowerCase();
  return [li_item.li_name, li_item.li_goal, li_item.li_description]
    .some((li_text) => String(li_text == null ? '' : li_text).toLowerCase().includes(li_word));
}

async function li_execute_search(li_keyword) {
  const li_word = String(li_keyword == null ? '' : li_keyword).trim();
  const li_input = document.getElementById('li_search_input');
  if (!li_word) {
    li_toast('请输入搜索关键词', 'error');
    if (li_input) li_input.focus();
    return;
  }
  if (li_search_state.li_loading) return;

  const li_box = document.getElementById('li_search_results');
  li_search_state.li_keyword = li_word;
  li_search_state.li_loading = true;
  li_search_state.li_tab = 'all';
  if (li_input) li_input.value = li_word;

  const li_tabs = document.getElementById('li_search_tabs');
  if (li_tabs) {
    li_tabs.querySelectorAll('.li_tab').forEach((li_tab) => {
      li_tab.classList.toggle('li_active', li_tab.dataset.tab === 'all');
    });
  }

  li_write_history(li_word);
  li_render_history();

  try {
    window.history.replaceState(null, '', `search.html?kw=${encodeURIComponent(li_word)}`);
  } catch (li_err) {
    console.error('[li_search] 地址栏更新失败', li_err);
  }

  li_render_skeleton(li_box, 3);

  try {
    const li_results = await Promise.allSettled([
      li_request(`/articles?keyword=${encodeURIComponent(li_word)}&page=1&pageSize=20`),
      li_request(`/exercises?keyword=${encodeURIComponent(li_word)}`),
      li_request('/plans')
    ]);

    let li_failed = 0;

    if (li_results[0].status === 'fulfilled') {
      li_search_state.li_articles = li_results[0].value.li_list || [];
    } else {
      li_search_state.li_articles = [];
      li_failed += 1;
      console.error('[li_search] 文章搜索失败', li_results[0].reason);
    }

    if (li_results[1].status === 'fulfilled') {
      li_search_state.li_exercises = li_results[1].value.li_list || [];
    } else {
      li_search_state.li_exercises = [];
      li_failed += 1;
      console.error('[li_search] 动作搜索失败', li_results[1].reason);
    }

    if (li_results[2].status === 'fulfilled') {
      const li_all_plans = li_results[2].value.li_list || [];
      li_search_state.li_plans = li_all_plans.filter((li_item) => li_plan_matches(li_item, li_word));
    } else {
      li_search_state.li_plans = [];
      li_failed += 1;
      console.error('[li_search] 计划搜索失败', li_results[2].reason);
    }

    if (li_failed === li_results.length) {
      li_render_empty(li_box, '搜索失败，请确认后端服务是否启动后重试');
      li_toast('搜索失败，请稍后重试', 'error');
      return;
    }
    if (li_failed > 0) {
      li_toast('部分内容加载失败，已展示可用的结果', 'error');
    }

    const li_counts = li_search_counts();
    console.log('[li_search] 搜索完成', {
      li_keyword: li_word,
      li_article_count: li_counts.li_article,
      li_exercise_count: li_counts.li_exercise,
      li_plan_count: li_counts.li_plan,
      li_total: li_counts.li_total
    });

    li_render_results();
  } catch (li_err) {
    console.error('[li_search] 搜索请求异常', li_err);
    li_render_empty(li_box, '搜索失败，请稍后重试');
    li_toast(li_err.message || '搜索失败，请稍后重试', 'error');
  } finally {
    li_search_state.li_loading = false;
  }
}

function li_bind_search_form() {
  const li_form = document.getElementById('li_search_form');
  const li_input = document.getElementById('li_search_input');
  if (!li_form || !li_input) return;

  li_form.addEventListener('submit', (li_event) => {
    li_event.preventDefault();
    li_execute_search(li_input.value);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const li_input = document.getElementById('li_search_input');
  const li_initial = (li_get_query('kw') || li_get_query('keyword')).trim();
  if (li_input) li_input.value = li_initial;

  li_bind_search_form();
  li_bind_tabs();
  li_bind_history_clear();
  li_render_history();

  if (li_initial) {
    li_execute_search(li_initial);
  } else {
    li_render_results();
  }
});
