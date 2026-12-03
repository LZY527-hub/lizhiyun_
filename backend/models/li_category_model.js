/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 分类数据模型
 */
const { li_query } = require('../config/li_db');

async function li_find_all_categories() {
  return li_query(
    `SELECT li_id, li_name, li_slug, li_description, li_icon, li_sort
       FROM li_category
      ORDER BY li_sort ASC, li_id ASC`
  );
}

async function li_find_category_by_id(li_id) {
  const li_rows = await li_query(
    `SELECT li_id, li_name, li_slug, li_description, li_icon, li_sort
       FROM li_category WHERE li_id = ?`,
    [li_id]
  );
  return li_rows[0] || null;
}

module.exports = { li_find_all_categories, li_find_category_by_id };
