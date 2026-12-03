/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章数据模型
 */
const { li_query } = require('../config/li_db');

async function li_find_articles(li_filter = {}) {
  const li_where = [];
  const li_params = [];

  if (li_filter.categoryId) {
    li_where.push('a.li_category_id = ?');
    li_params.push(li_filter.categoryId);
  }
  if (li_filter.keyword) {
    li_where.push('(a.li_title LIKE ? OR a.li_summary LIKE ?)');
    li_params.push(`%${li_filter.keyword}%`, `%${li_filter.keyword}%`);
  }
  if (li_filter.hot === 1) {
    li_where.push('a.li_is_hot = 1');
  }

  const li_where_sql = li_where.length ? `WHERE ${li_where.join(' AND ')}` : '';
  const li_page = li_filter.page > 0 ? li_filter.page : 1;
  const li_page_size = li_filter.pageSize > 0 ? li_filter.pageSize : 9;
  const li_offset = (li_page - 1) * li_page_size;

  const li_count_rows = await li_query(
    `SELECT COUNT(*) AS li_total FROM li_article a ${li_where_sql}`,
    li_params
  );

  const li_rows = await li_query(
    `SELECT a.li_id, a.li_category_id, c.li_name AS li_category_name, a.li_title,
            a.li_summary, a.li_author, a.li_read_count, a.li_is_hot, a.li_publish_time
       FROM li_article a
       LEFT JOIN li_category c ON c.li_id = a.li_category_id
       ${li_where_sql}
      ORDER BY a.li_publish_time DESC, a.li_id DESC
      LIMIT ? OFFSET ?`,
    [...li_params, li_page_size, li_offset]
  );

  return {
    li_list: li_rows,
    li_total: li_count_rows[0].li_total,
    li_page,
    li_pageSize: li_page_size
  };
}

async function li_find_article_by_id(li_id) {
  const li_rows = await li_query(
    `SELECT a.li_id, a.li_category_id, c.li_name AS li_category_name, a.li_title,
            a.li_summary, a.li_content, a.li_author, a.li_read_count,
            a.li_is_hot, a.li_publish_time
       FROM li_article a
       LEFT JOIN li_category c ON c.li_id = a.li_category_id
      WHERE a.li_id = ?`,
    [li_id]
  );
  return li_rows[0] || null;
}

async function li_increase_article_read(li_id) {
  await li_query('UPDATE li_article SET li_read_count = li_read_count + 1 WHERE li_id = ?', [li_id]);
}

async function li_find_related_articles(li_category_id, li_exclude_id, li_limit = 3) {
  return li_query(
    `SELECT li_id, li_title, li_publish_time
       FROM li_article
      WHERE li_category_id = ? AND li_id <> ?
      ORDER BY li_publish_time DESC
      LIMIT ?`,
    [li_category_id, li_exclude_id, li_limit]
  );
}

async function li_find_latest_articles(li_exclude_id, li_limit = 3) {
  return li_query(
    `SELECT li_id, li_title, li_publish_time
       FROM li_article
      WHERE li_id <> ?
      ORDER BY li_publish_time DESC
      LIMIT ?`,
    [li_exclude_id, li_limit]
  );
}

module.exports = {
  li_find_articles,
  li_find_article_by_id,
  li_increase_article_read,
  li_find_related_articles,
  li_find_latest_articles
};
