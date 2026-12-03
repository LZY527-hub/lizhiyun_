/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * LLM 问答日志数据模型
 */
const { li_query } = require('../config/li_db');

async function li_create_llm_log(li_data = {}) {
  await li_query(
    `INSERT INTO li_llm_log (li_user_id, li_scene, li_context_title, li_question, li_answer)
     VALUES (?, ?, ?, ?, ?)`,
    [
      li_data.user_id || null,
      li_data.scene || 'general',
      li_data.context_title || '',
      li_data.question,
      li_data.answer
    ]
  );
}

// 近 7 天（含今天）的提问次数，供统计使用
async function li_count_recent_days() {
  const li_rows = await li_query(
    `SELECT COUNT(*) AS li_count
       FROM li_llm_log
      WHERE li_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)`
  );
  return li_rows.length ? Number(li_rows[0].li_count) : 0;
}

module.exports = { li_create_llm_log, li_count_recent_days };
