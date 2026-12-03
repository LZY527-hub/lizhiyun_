/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章控制器
 */
const li_article_model = require('../models/li_article_model');
const { li_success, li_fail } = require('../utils/li_response');

async function li_get_articles(li_req, li_res) {
  try {
    const li_data = await li_article_model.li_find_articles({
      categoryId: Number(li_req.query.categoryId) || 0,
      keyword: (li_req.query.keyword || '').trim(),
      hot: Number(li_req.query.hot) || 0,
      page: Number(li_req.query.page) || 1,
      pageSize: Number(li_req.query.pageSize) || 9
    });
    li_success(li_res, li_data, '文章列表获取成功');
  } catch (li_err) {
    console.error('[li_article_controller]', li_err);
    li_fail(li_res, '文章列表获取失败');
  }
}

async function li_get_article_detail(li_req, li_res) {
  const li_id = Number(li_req.params.id);
  if (!li_id) {
    return li_fail(li_res, '文章编号不合法');
  }
  try {
    const li_detail = await li_article_model.li_find_article_by_id(li_id);
    if (!li_detail) {
      return li_fail(li_res, '文章不存在');
    }
    await li_article_model.li_increase_article_read(li_id);
    li_detail.li_read_count += 1;

    const li_related = await li_article_model.li_find_related_articles(
      li_detail.li_category_id,
      li_id,
      3
    );
    const li_related_list = li_related.length
      ? li_related
      : await li_article_model.li_find_latest_articles(li_id, 3);
    li_success(li_res, { li_detail, li_related: li_related_list }, '文章详情获取成功');
  } catch (li_err) {
    console.error('[li_article_controller]', li_err);
    li_fail(li_res, '文章详情获取失败');
  }
}

module.exports = { li_get_articles, li_get_article_detail };
