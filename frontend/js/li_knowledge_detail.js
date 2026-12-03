/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章详情：正文渲染、收藏、相关阅读、FitQ&A 助手抽屉
 */

const li_article_fav_state = {
  li_id: 0,
  li_active: false,
  li_busy: false
};

/* ============================================================
 * 一、渲染文章
 * ============================================================ */
function li_render_article(li_detail, li_related) {
  const li_id = li_detail.li_id;
  li_article_fav_state.li_id = li_id;
  document.title = `${li_detail.li_title} · 力之云`;

  const li_breadcrumb = document.getElementById('li_breadcrumb');
  li_breadcrumb.innerHTML = `<a href="index.html">首页</a> / `
    + `<a href="knowledge.html">健身科普</a> / `
    + `<a href="knowledge.html?categoryId=${li_detail.li_category_id}">${li_escape_html(li_detail.li_category_name || '分类')}</a>`;

  document.getElementById('li_detail_title').textContent = li_detail.li_title;

  const li_cover = document.getElementById('li_detail_cover');
  li_cover.innerHTML = `<img src="${li_get_article_image(li_detail.li_id, li_detail.li_category_id)}" alt="${li_escape_html(li_detail.li_title)}">`;
  li_cover.hidden = false;

  document.getElementById('li_article_info').innerHTML = `
    <span class="li_tag">${li_escape_html(li_detail.li_category_name || '科普')}</span>
    <span><i class="li_iconfont li_icon_user"></i> ${li_escape_html(li_detail.li_author)}</span>
    <span><i class="li_iconfont li_icon_clock"></i> ${li_format_date(li_detail.li_publish_time)}</span>
    <span><i class="li_iconfont li_icon_bookmark"></i> ${li_detail.li_read_count}</span>`;

  document.getElementById('li_fact_list').innerHTML = `
    <li><span>文章编号</span><b>#${li_id}</b></li>
    <li><span>所属分类</span><b>${li_escape_html(li_detail.li_category_name || '科普')}</b></li>
    <li><span>作者</span><b>${li_escape_html(li_detail.li_author)}</b></li>
    <li><span>发布时间</span><b>${li_format_date(li_detail.li_publish_time)}</b></li>
    <li><span>阅读量</span><b>${li_detail.li_read_count}</b></li>`;

  const li_paragraphs = String(li_detail.li_content || '')
    .split('\n')
    .filter((li_text) => li_text.trim());

  const li_content = document.getElementById('li_article_content');
  if (!li_paragraphs.length) {
    li_content.innerHTML = '<div class="li_empty">这篇文章还没有正文内容。</div>';
  } else {
    li_content.innerHTML = li_paragraphs
      .map((li_text, li_index) => `<p class="${li_index === 0 ? 'li_lead' : ''}">${li_escape_html(li_text)}</p>`)
      .join('');
  }

  const li_related_box = document.getElementById('li_related');
  if (li_related_box) {
    if (Array.isArray(li_related) && li_related.length) {
      li_related_box.innerHTML = `
        <h3>相关阅读</h3>
        <div class="li_related_list">
          ${li_related.map((li_item) => `
            <a class="li_related_item" href="knowledge-detail.html?id=${li_item.li_id}">
              <span>${li_escape_html(li_item.li_title)}</span>
              <span>${li_format_date(li_item.li_publish_time)}</span>
            </a>`).join('')}
        </div>`;
      li_related_box.hidden = false;
    } else {
      li_related_box.innerHTML = '';
      li_related_box.hidden = true;
    }
  }

  const li_intro = document.getElementById('li_ai_intro');
  if (li_intro) {
    li_intro.textContent = `正在阅读《${li_detail.li_title}》，可以问我这篇文章里的训练细节。`;
  }

  const li_ai_context = String(li_detail.li_summary || '').trim()
    || String(li_detail.li_content || '').replace(/\s+/g, ' ').slice(0, 300);
  li_ai_set_context({ contextTitle: li_detail.li_title, context: li_ai_context });

  li_init_favorite();
}

/* ============================================================
 * 二、收藏
 * ============================================================ */
function li_fav_paint() {
  const li_btn = document.getElementById('li_fav_btn');
  const li_text = document.getElementById('li_fav_text');
  if (!li_btn || !li_text) return;
  li_btn.classList.toggle('li_fav_active', li_article_fav_state.li_active);
  li_btn.setAttribute('aria-pressed', li_article_fav_state.li_active ? 'true' : 'false');
  li_text.textContent = li_article_fav_state.li_active ? '已收藏' : '收藏文章';
}

async function li_init_favorite() {
  li_article_fav_state.li_active = false;
  li_fav_paint();
  if (!li_is_login() || !li_article_fav_state.li_id) return;

  try {
    const li_data = await li_request(`/favorites/check?type=article&id=${li_article_fav_state.li_id}`);
    li_article_fav_state.li_active = Boolean(
      li_data.li_favorited ?? li_data.li_is_favorite ?? li_data.li_exists ?? li_data.favorited
    );
    li_fav_paint();
  } catch (li_err) {
    console.error('[li_knowledge_detail] 收藏状态获取失败', li_err);
  }
}

async function li_toggle_favorite() {
  const li_id = li_article_fav_state.li_id;
  if (!li_id) return;
  if (!li_require_login(`knowledge-detail.html?id=${li_id}`)) return;
  if (li_article_fav_state.li_busy) return;

  li_article_fav_state.li_busy = true;
  const li_btn = document.getElementById('li_fav_btn');
  if (li_btn) li_btn.disabled = true;

  try {
    if (li_article_fav_state.li_active) {
      await li_request(`/favorites/article/${li_id}`, { method: 'DELETE' });
      li_article_fav_state.li_active = false;
      li_toast('已取消收藏', 'success');
    } else {
      await li_request('/favorites', {
        method: 'POST',
        body: { li_target_type: 'article', li_target_id: li_id }
      });
      li_article_fav_state.li_active = true;
      li_toast('收藏成功', 'success');
    }
    li_fav_paint();
  } catch (li_err) {
    console.error('[li_knowledge_detail] 收藏操作失败', li_err);
    li_toast(li_err.message || '收藏失败，请稍后再试', 'error');
  } finally {
    li_article_fav_state.li_busy = false;
    if (li_btn) li_btn.disabled = false;
  }
}

/* ============================================================
 * 三、加载
 * ============================================================ */
async function li_load_article_detail() {
  const li_id = Number(li_get_query('id'));
  const li_content = document.getElementById('li_article_content');
  if (!li_id) {
    document.getElementById('li_detail_title').textContent = '缺少文章编号';
    li_render_empty(li_content, '请从科普列表进入文章详情。');
    return;
  }
  try {
    const li_data = await li_request(`/articles/${li_id}`);
    li_render_article(li_data.li_detail, li_data.li_related);
  } catch (li_err) {
    console.error('[li_knowledge_detail] 文章详情加载失败', li_err);
    document.getElementById('li_detail_title').textContent = '文章加载失败';
    li_render_empty(li_content, li_err.message || '文章不存在');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  li_ai_init({ scene: 'article' });
  document.getElementById('li_fav_btn').addEventListener('click', li_toggle_favorite);
  li_load_article_detail();
});
