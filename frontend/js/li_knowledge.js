/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章列表：分类筛选 + 关键词搜索 + 分页
 */
const li_knowledge_state = {
  li_categoryId: Number(li_get_query('categoryId')) || 0,
  li_keyword: li_get_query('keyword') || '',
  li_page: 1,
  li_pageSize: 9
};

function li_render_chips(li_categories) {
  const li_chips = document.getElementById('li_category_chips');
  const li_all = `<button type="button" class="li_chip ${li_knowledge_state.li_categoryId === 0 ? 'li_active' : ''}" data-id="0">全部</button>`;
  li_chips.innerHTML = li_all + li_categories
    .map((li_item) => `<button type="button" class="li_chip ${li_knowledge_state.li_categoryId === li_item.li_id ? 'li_active' : ''}" data-id="${li_item.li_id}">${li_escape_html(li_item.li_name)}</button>`)
    .join('');

  li_chips.querySelectorAll('.li_chip').forEach((li_btn) => {
    li_btn.addEventListener('click', () => {
      li_knowledge_state.li_categoryId = Number(li_btn.dataset.id);
      li_knowledge_state.li_page = 1;
      li_render_chips(li_categories);
      li_load_articles();
    });
  });
}

function li_render_articles(li_data) {
  const li_grid = document.getElementById('li_article_grid');
  if (!li_data.li_list.length) {
    li_render_error(li_grid, '没有找到符合条件的文章，换个关键词试试');
    return;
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
}

function li_render_pager(li_data) {
  const li_pager = document.getElementById('li_pager');
  const li_total_pages = Math.max(1, Math.ceil(li_data.li_total / li_data.li_pageSize));
  if (li_total_pages <= 1) {
    li_pager.innerHTML = `<span class="li_meta">共 ${li_data.li_total} 篇文章</span>`;
    return;
  }
  const li_buttons = [];
  li_buttons.push(`<button type="button" data-page="${li_data.li_page - 1}" ${li_data.li_page === 1 ? 'disabled' : ''}>上一页</button>`);
  for (let li_i = 1; li_i <= li_total_pages; li_i += 1) {
    li_buttons.push(`<button type="button" data-page="${li_i}" class="${li_i === li_data.li_page ? 'li_active' : ''}">${li_i}</button>`);
  }
  li_buttons.push(`<button type="button" data-page="${li_data.li_page + 1}" ${li_data.li_page === li_total_pages ? 'disabled' : ''}>下一页</button>`);
  li_pager.innerHTML = li_buttons.join('');

  li_pager.querySelectorAll('button[data-page]').forEach((li_btn) => {
    li_btn.addEventListener('click', () => {
      const li_target = Number(li_btn.dataset.page);
      if (li_target < 1 || li_target > li_total_pages) return;
      li_knowledge_state.li_page = li_target;
      li_load_articles();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

async function li_load_articles() {
  const li_grid = document.getElementById('li_article_grid');
  const li_query = [
    `page=${li_knowledge_state.li_page}`,
    `pageSize=${li_knowledge_state.li_pageSize}`,
    li_knowledge_state.li_categoryId ? `categoryId=${li_knowledge_state.li_categoryId}` : '',
    li_knowledge_state.li_keyword ? `keyword=${encodeURIComponent(li_knowledge_state.li_keyword)}` : ''
  ].filter(Boolean).join('&');

  try {
    const li_data = await li_request(`/articles?${li_query}`);
    li_render_articles(li_data);
    li_render_pager(li_data);
  } catch (li_err) {
    console.error('[li_knowledge] 文章列表加载失败', li_err);
    li_render_error(li_grid, '文章加载失败，请确认后端服务是否启动');
  }
}

async function li_load_categories() {
  try {
    const li_data = await li_request('/categories');
    li_render_chips(li_data.li_list);
  } catch (li_err) {
    console.error('[li_knowledge] 分类加载失败', li_err);
  }
}

function li_bind_search() {
  const li_form = document.getElementById('li_search_form');
  const li_input = document.getElementById('li_keyword');
  li_input.value = li_knowledge_state.li_keyword;
  li_form.addEventListener('submit', (li_event) => {
    li_event.preventDefault();
    li_knowledge_state.li_keyword = li_input.value.trim();
    li_knowledge_state.li_page = 1;
    li_load_articles();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  li_load_categories();
  li_bind_search();
  li_load_articles();
});
