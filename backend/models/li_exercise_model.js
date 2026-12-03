/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 动作库数据模型
 */
const { li_query } = require('../config/li_db');

async function li_find_exercises(li_filter = {}) {
  const li_where = [];
  const li_params = [];

  if (li_filter.bodyPart) {
    li_where.push('li_body_part = ?');
    li_params.push(li_filter.bodyPart);
  }
  if (li_filter.difficulty) {
    li_where.push('li_difficulty = ?');
    li_params.push(li_filter.difficulty);
  }
  if (li_filter.keyword) {
    li_where.push('(li_name LIKE ? OR li_target LIKE ?)');
    li_params.push(`%${li_filter.keyword}%`, `%${li_filter.keyword}%`);
  }

  const li_where_sql = li_where.length ? `WHERE ${li_where.join(' AND ')}` : '';

  return li_query(
    `SELECT li_id, li_name, li_body_part, li_difficulty, li_equipment,
            li_target, li_duration, li_calories
       FROM li_exercise
       ${li_where_sql}
      ORDER BY li_id ASC`,
    li_params
  );
}

async function li_find_exercise_by_id(li_id) {
  const li_rows = await li_query(
    `SELECT li_id, li_name, li_body_part, li_difficulty, li_equipment,
            li_target, li_steps, li_tips, li_duration, li_calories
       FROM li_exercise WHERE li_id = ?`,
    [li_id]
  );
  return li_rows[0] || null;
}

async function li_find_body_parts() {
  return li_query('SELECT DISTINCT li_body_part FROM li_exercise ORDER BY li_body_part ASC');
}

module.exports = { li_find_exercises, li_find_exercise_by_id, li_find_body_parts };
