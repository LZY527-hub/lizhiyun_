/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 留言反馈数据模型
 */
const { li_query } = require('../config/li_db');

async function li_create_message(li_data) {
  const li_result = await li_query(
    'INSERT INTO li_message (li_name, li_contact, li_content) VALUES (?, ?, ?)',
    [li_data.li_name, li_data.li_contact || '', li_data.li_content]
  );
  return li_result.insertId;
}

async function li_find_latest_messages(li_limit = 6) {
  return li_query(
    `SELECT li_id, li_name, li_content, li_created_at
       FROM li_message
      ORDER BY li_created_at DESC
      LIMIT ?`,
    [li_limit]
  );
}

module.exports = { li_create_message, li_find_latest_messages };
