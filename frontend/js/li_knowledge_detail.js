/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章详情页逻辑
 */

function li_render_article(li_detail, li_related) {
  const li_id = li_detail.li_id;
  document.title = `${li_detail.li_title} · 力之云`;

  document.getElementById('li_breadcrumb').innerHTML =
    `<a href="index.html">首页</a> / <a href="knowledge.html">健身科普</a> / <a href="knowledge.html?categoryId=${li_detail.li_category_id}">${li_escape_html(li_detail.li_category_name || '分类')}</a>`;

  const li_title = document.getElementById('li_detail_title');
  li_title.textContent = li_detail.li_title;

  document.getElementById('li_article_info').innerHTML = `
    <span class="li_tag">${li_escape_html(li_detail.li_category_name || '科普')}</span>
    <span>作者：${li_escape_html(li_detail.li_author)}</span>
    <span>发布：${li_format_date(li_detail.li_publish_time)}</span>
    <span>阅读：${li_detail.li_read_count}</span>`;

  document.getElementById('li_fact_list').innerHTML = `
    <li><span>文章编号</span><b>#${li_id}</b></li>
    <li><span>所属分类</span><b>${li_escape_html(li_detail.li_category_name || '科普')}</b></li>
    <li><span>作者</span><b>${li_escape_html(li_detail.li_author)}</b></li>
    <li><span>发布时间</span><b>${li_format_date(li_detail.li_publish_time)}</b></li>
    <li><span>阅读量</span><b>${li_detail.li_read_count}</b></li>`;

  const li_paragraphs = String(li_detail.li_content).split('\n').filter((li_item) => li_item.trim());
  document.getElementById('li_article_content').innerHTML = li_paragraphs
    .map((li_text, li_index) => `<p class="${li_index === 0 ? 'li_lead' : ''}">${li_escape_html(li_text)}</p>`)
    .join('');

  const li_related_box = document.getElementById('li_related');
  if (li_related_box && li_related.length) {
    li_related_box.innerHTML = `
      <h3>继续阅读</h3>
      <div class="li_related_list">
        ${li_related.map((li_item) => `
          <a class="li_related_item" href="knowledge-detail.html?id=${li_item.li_id}">
            <span>${li_escape_html(li_item.li_title)}</span>
            <span>${li_format_date(li_item.li_publish_time)}</span>
          </a>`).join('')}
      </div>`;
  } else {
    li_related_box.innerHTML = '';
  }
}

async function li_load_article_detail() {
  const li_id = Number(li_get_query('id'));
  if (!li_id) {
    document.getElementById('li_detail_title').textContent = '缺少文章编号';
    document.getElementById('li_article_content').innerHTML = '<div class="li_empty">请从科普列表进入文章详情。</div>';
    return;
  }
  try {
    const li_data = await li_request(`/articles/${li_id}`);
    li_render_article(li_data.li_detail, li_data.li_related);
  } catch (li_err) {
    console.error('[li_knowledge_detail] 文章详情加载失败', li_err);
    document.getElementById('li_detail_title').textContent = '文章加载失败';
    document.getElementById('li_article_content').innerHTML = `<div class="li_empty">${li_escape_html(li_err.message || '文章不存在')}</div>`;
  }
}

document.addEventListener('DOMContentLoaded', li_load_article_detail);
