/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章列表：关键词搜索 + 分类 Tab + 搜索历史 + 加载更多
 */
const LI_SEARCH_HISTORY_KEY = 'li_search_history';
const LI_SEARCH_HISTORY_MAX = 8;

const li_knowledge_state = {
  li_categoryId: Number(li_get_query('categoryId')) || 0,
  li_keyword: li_get_query('keyword') || li_get_query('kw') || '',
  li_page: 0,
  li_pageSize: 6,
  li_total: 0,
  li_loaded: 0,
  li_loading: false
};

/* ============================================================
 * 一、搜索历史（localStorage）
 * ============================================================ */
function li_read_search_history() {
  try {
    const li_raw = localStorage.getItem(LI_SEARCH_HISTORY_KEY);
    const li_list = JSON.parse(li_raw || '[]');
    if (!Array.isArray(li_list)) return [];
    return li_list
      .filter((li_item) => typeof li_item === 'string' && li_item.trim())
      .slice(0, LI_SEARCH_HISTORY_MAX);
  } catch (li_err) {
    console.error('[li_knowledge] 搜索历史读取失败', li_err);
    return [];
  }
}

function li_write_search_history(li_keyword) {
  const li_word = String(li_keyword || '').trim();
  if (!li_word) return;
  const li_list = li_read_search_history().filter((li_item) => li_item !== li_word);
  li_list.unshift(li_word);
  try {
    localStorage.setItem(LI_SEARCH_HISTORY_KEY, JSON.stringify(li_list.slice(0, LI_SEARCH_HISTORY_MAX)));
  } catch (li_err) {
    console.error('[li_knowledge] 搜索历史写入失败', li_err);
  }
}

function li_render_search_history() {
  const li_box = document.getElementById('li_search_history');
  const li_chips = document.getElementById('li_history_chips');
  if (!li_box || !li_chips) return;

  const li_list = li_read_search_history();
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
      const li_input = document.getElementById('li_keyword');
      if (li_input) li_input.value = li_word;
      li_knowledge_state.li_keyword = li_word;
      li_load_articles(true);
    });
  });
}

function li_bind_clear_history() {
  const li_clear = document.getElementById('li_history_clear');
  if (!li_clear) return;
  li_clear.addEventListener('click', () => {
    try {
      localStorage.removeItem(LI_SEARCH_HISTORY_KEY);
    } catch (li_err) {
      console.error('[li_knowledge] 搜索历史清空失败', li_err);
    }
    li_render_search_history();
    li_toast('搜索历史已清空');
  });
}

/* ============================================================
 * 二、分类 Tab
 * ============================================================ */
function li_render_tabs(li_categories) {
  const li_tabs = document.getElementById('li_knowledge_tabs');
  if (!li_tabs) return;

  const li_all = `<button type="button" class="li_tab ${li_knowledge_state.li_categoryId === 0 ? 'li_active' : ''}" data-id="0" role="tab">全部</button>`;
  li_tabs.innerHTML = li_all + li_categories
    .map((li_item) => `
      <button type="button" class="li_tab ${li_knowledge_state.li_categoryId === li_item.li_id ? 'li_active' : ''}"
        data-id="${li_item.li_id}" role="tab">${li_escape_html(li_item.li_name)}</button>`)
    .join('');

  li_tabs.querySelectorAll('.li_tab').forEach((li_tab) => {
    li_tab.addEventListener('click', () => {
      const li_id = Number(li_tab.dataset.id);
      if (li_id === li_knowledge_state.li_categoryId) return;
      li_knowledge_state.li_categoryId = li_id;
      li_tabs.querySelectorAll('.li_tab').forEach((li_item) => {
        li_item.classList.toggle('li_active', Number(li_item.dataset.id) === li_id);
      });
      li_load_articles(true);
    });
  });

  const li_active = li_tabs.querySelector('.li_tab.li_active');
  if (li_active) li_tabs.scrollLeft = Math.max(0, li_active.offsetLeft - 24);
}

async function li_load_categories() {
  try {
    const li_data = await li_request('/categories');
    li_render_tabs(li_data.li_list || []);
  } catch (li_err) {
    console.error('[li_knowledge] 分类加载失败', li_err);
    li_render_tabs([]);
  }
}

/* ============================================================
 * 三、文章列表与加载更多
 * ============================================================ */
function li_article_html(li_item) {
  const li_keyword = li_knowledge_state.li_keyword;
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

async function li_load_articles(li_reset) {
  if (li_knowledge_state.li_loading) return;

  const li_grid = document.getElementById('li_article_grid');
  const li_more = document.getElementById('li_load_more');
  const li_end = document.getElementById('li_list_end');
  if (!li_grid || !li_more || !li_end) return;

  const li_next_page = li_reset ? 1 : li_knowledge_state.li_page + 1;
  const li_params = [
    `page=${li_next_page}`,
    `pageSize=${li_knowledge_state.li_pageSize}`
  ];
  if (li_knowledge_state.li_categoryId) {
    li_params.push(`categoryId=${li_knowledge_state.li_categoryId}`);
  }
  if (li_knowledge_state.li_keyword) {
    li_params.push(`keyword=${encodeURIComponent(li_knowledge_state.li_keyword)}`);
  }

  li_knowledge_state.li_loading = true;
  li_more.disabled = true;
  li_more.textContent = '加载中...';
  if (li_reset) {
    li_grid.innerHTML = '';
    li_render_skeleton(li_grid, 2);
    li_end.hidden = true;
    li_more.hidden = false;
  }

  try {
    const li_data = await li_request(`/articles?${li_params.join('&')}`);
    const li_list = li_data.li_list || [];
    if (li_reset) li_grid.innerHTML = '';

    if (!li_list.length && (li_reset || !li_knowledge_state.li_loaded)) {
      li_render_empty(li_grid, '没有找到符合条件的文章，换个关键词或分类试试');
      li_more.hidden = true;
      li_end.hidden = true;
      return;
    }

    li_grid.insertAdjacentHTML('beforeend', li_list.map(li_article_html).join(''));
    if (li_reset) li_knowledge_state.li_loaded = 0;
    li_knowledge_state.li_page = li_next_page;
    li_knowledge_state.li_loaded += li_list.length;
    li_knowledge_state.li_total = Number(li_data.li_total) || li_knowledge_state.li_loaded;

    const li_has_more = li_knowledge_state.li_loaded < li_knowledge_state.li_total
      && li_list.length >= li_knowledge_state.li_pageSize;

    li_more.hidden = !li_has_more;
    li_end.hidden = li_has_more;
    if (!li_has_more) li_end.textContent = '已经到底了';
  } catch (li_err) {
    console.error('[li_knowledge] 文章列表加载失败', li_err);
    if (li_reset) {
      li_render_empty(li_grid, '文章加载失败，请确认后端服务是否启动');
      li_more.hidden = true;
      li_end.hidden = true;
    } else {
      li_toast(li_err.message || '加载更多失败，请稍后重试', 'error');
    }
  } finally {
    li_knowledge_state.li_loading = false;
    li_more.disabled = false;
    li_more.textContent = '加载更多';
  }
}

/* ============================================================
 * 四、搜索
 * ============================================================ */
function li_bind_search() {
  const li_form = document.getElementById('li_knowledge_search');
  const li_input = document.getElementById('li_keyword');
  if (!li_form || !li_input) return;

  li_input.value = li_knowledge_state.li_keyword;
  li_form.addEventListener('submit', (li_event) => {
    li_event.preventDefault();
    li_knowledge_state.li_keyword = li_input.value.trim();
    li_write_search_history(li_knowledge_state.li_keyword);
    li_render_search_history();
    li_load_articles(true);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  li_bind_search();
  li_bind_clear_history();
  li_render_search_history();
  li_load_categories();
  document.getElementById('li_load_more').addEventListener('click', () => li_load_articles(false));
  li_load_articles(true);
});
