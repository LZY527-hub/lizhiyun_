/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 训练计划数据模型
 */
const { li_query } = require('../config/li_db');

async function li_find_plans(li_goal) {
  if (li_goal) {
    return li_query(
      `SELECT li_id, li_name, li_goal, li_level, li_weeks, li_days_per_week,
              li_duration_min, li_description
         FROM li_plan WHERE li_goal = ? ORDER BY li_id ASC`,
      [li_goal]
    );
  }
  return li_query(
    `SELECT li_id, li_name, li_goal, li_level, li_weeks, li_days_per_week,
            li_duration_min, li_description
       FROM li_plan ORDER BY li_id ASC`
  );
}

async function li_find_plan_by_id(li_id) {
  const li_rows = await li_query(
    `SELECT li_id, li_name, li_goal, li_level, li_weeks, li_days_per_week,
            li_duration_min, li_description, li_schedule
       FROM li_plan WHERE li_id = ?`,
    [li_id]
  );
  return li_rows[0] || null;
}

module.exports = { li_find_plans, li_find_plan_by_id };
