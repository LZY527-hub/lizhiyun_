/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 首页统计数据模型
 */
const { li_query } = require('../config/li_db');

async function li_find_site_stats() {
  const li_rows = await li_query(
    `SELECT
       (SELECT COUNT(*) FROM li_article) AS li_article_count,
       (SELECT COUNT(*) FROM li_exercise) AS li_exercise_count,
       (SELECT COUNT(*) FROM li_plan) AS li_plan_count,
       (SELECT COUNT(*) FROM li_category) AS li_category_count,
       (SELECT CAST(COALESCE(SUM(li_read_count), 0) AS UNSIGNED) FROM li_article) AS li_read_total`
  );
  return li_rows[0];
}

module.exports = { li_find_site_stats };
