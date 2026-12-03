/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理数据模型：文章、动作、计划、用户 CRUD 与仪表盘统计
 */
const { li_query } = require('../config/li_db');

const LI_PAGE_SIZE_MAX = 50;

// 统一分页参数：page 默认 1，pageSize 默认 10、最大 50
function li_normalize_page(li_filter = {}) {
  const li_page = Number(li_filter.page) > 0 ? Math.floor(Number(li_filter.page)) : 1;
  let li_page_size = Number(li_filter.pageSize) > 0 ? Math.floor(Number(li_filter.pageSize)) : 10;
  if (li_page_size > LI_PAGE_SIZE_MAX) {
    li_page_size = LI_PAGE_SIZE_MAX;
  }
  return { li_page, li_page_size, li_offset: (li_page - 1) * li_page_size };
}

/* ==================== 文章 ==================== */

async function li_admin_list_articles(li_filter = {}) {
  const li_where = [];
  const li_params = [];

  if (li_filter.categoryId) {
    li_where.push('a.li_category_id = ?');
    li_params.push(li_filter.categoryId);
  }
  if (li_filter.keyword) {
    li_where.push('(a.li_title LIKE ? OR a.li_summary LIKE ? OR a.li_author LIKE ?)');
    li_params.push(`%${li_filter.keyword}%`, `%${li_filter.keyword}%`, `%${li_filter.keyword}%`);
  }

  const li_where_sql = li_where.length ? `WHERE ${li_where.join(' AND ')}` : '';
  const { li_page, li_page_size, li_offset } = li_normalize_page(li_filter);

  const li_count_rows = await li_query(
    `SELECT COUNT(*) AS li_total FROM li_article a ${li_where_sql}`,
    li_params
  );

  const li_rows = await li_query(
    `SELECT a.li_id, a.li_category_id, c.li_name AS li_category_name, a.li_title,
            a.li_summary, a.li_author, a.li_read_count, a.li_is_hot,
            a.li_publish_time, a.li_created_at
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

async function li_admin_find_article(li_id) {
  const li_rows = await li_query(
    `SELECT a.li_id, a.li_category_id, c.li_name AS li_category_name, a.li_title,
            a.li_summary, a.li_content, a.li_author, a.li_read_count,
            a.li_is_hot, a.li_publish_time, a.li_created_at
       FROM li_article a
       LEFT JOIN li_category c ON c.li_id = a.li_category_id
      WHERE a.li_id = ?`,
    [li_id]
  );
  return li_rows[0] || null;
}

async function li_admin_create_article(li_data) {
  const li_result = await li_query(
    `INSERT INTO li_article
       (li_category_id, li_title, li_summary, li_content, li_author, li_is_hot, li_publish_time)
     VALUES (?, ?, ?, ?, ?, ?, IFNULL(?, NOW()))`,
    [
      li_data.li_category_id,
      li_data.li_title,
      li_data.li_summary,
      li_data.li_content,
      li_data.li_author,
      li_data.li_is_hot,
      li_data.li_publish_time
    ]
  );
  return li_admin_find_article(li_result.insertId);
}

const LI_ARTICLE_FIELDS = [
  'li_category_id',
  'li_title',
  'li_summary',
  'li_content',
  'li_author',
  'li_is_hot',
  'li_publish_time'
];

async function li_admin_update_article(li_id, li_data = {}) {
  const li_sets = [];
  const li_params = [];

  LI_ARTICLE_FIELDS.forEach((li_key) => {
    if (li_data[li_key] !== undefined) {
      li_sets.push(`${li_key} = ?`);
      li_params.push(li_data[li_key]);
    }
  });

  if (!li_sets.length) {
    return li_admin_find_article(li_id);
  }

  li_params.push(li_id);
  await li_query(`UPDATE li_article SET ${li_sets.join(', ')} WHERE li_id = ?`, li_params);
  return li_admin_find_article(li_id);
}

async function li_admin_delete_article(li_id) {
  const li_result = await li_query('DELETE FROM li_article WHERE li_id = ?', [li_id]);
  return li_result.affectedRows > 0;
}

/* ==================== 动作 ==================== */

async function li_admin_list_exercises(li_filter = {}) {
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
  const { li_page, li_page_size, li_offset } = li_normalize_page(li_filter);

  const li_count_rows = await li_query(
    `SELECT COUNT(*) AS li_total FROM li_exercise ${li_where_sql}`,
    li_params
  );

  const li_rows = await li_query(
    `SELECT li_id, li_name, li_body_part, li_difficulty, li_equipment,
            li_target, li_duration, li_calories, li_created_at
       FROM li_exercise
       ${li_where_sql}
      ORDER BY li_id DESC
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

async function li_admin_find_exercise(li_id) {
  const li_rows = await li_query(
    `SELECT li_id, li_name, li_body_part, li_difficulty, li_equipment,
            li_target, li_steps, li_tips, li_duration, li_calories, li_created_at
       FROM li_exercise WHERE li_id = ?`,
    [li_id]
  );
  return li_rows[0] || null;
}

async function li_admin_create_exercise(li_data) {
  const li_result = await li_query(
    `INSERT INTO li_exercise
       (li_name, li_body_part, li_difficulty, li_equipment, li_target,
        li_steps, li_tips, li_duration, li_calories)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      li_data.li_name,
      li_data.li_body_part,
      li_data.li_difficulty,
      li_data.li_equipment,
      li_data.li_target,
      li_data.li_steps,
      li_data.li_tips,
      li_data.li_duration,
      li_data.li_calories
    ]
  );
  return li_admin_find_exercise(li_result.insertId);
}

const LI_EXERCISE_FIELDS = [
  'li_name',
  'li_body_part',
  'li_difficulty',
  'li_equipment',
  'li_target',
  'li_steps',
  'li_tips',
  'li_duration',
  'li_calories'
];

async function li_admin_update_exercise(li_id, li_data = {}) {
  const li_sets = [];
  const li_params = [];

  LI_EXERCISE_FIELDS.forEach((li_key) => {
    if (li_data[li_key] !== undefined) {
      li_sets.push(`${li_key} = ?`);
      li_params.push(li_data[li_key]);
    }
  });

  if (!li_sets.length) {
    return li_admin_find_exercise(li_id);
  }

  li_params.push(li_id);
  await li_query(`UPDATE li_exercise SET ${li_sets.join(', ')} WHERE li_id = ?`, li_params);
  return li_admin_find_exercise(li_id);
}

async function li_admin_delete_exercise(li_id) {
  const li_result = await li_query('DELETE FROM li_exercise WHERE li_id = ?', [li_id]);
  return li_result.affectedRows > 0;
}

/* ==================== 训练计划 ==================== */

async function li_admin_list_plans(li_filter = {}) {
  const li_where = [];
  const li_params = [];

  if (li_filter.keyword) {
    li_where.push('(li_name LIKE ? OR li_goal LIKE ? OR li_level LIKE ?)');
    li_params.push(`%${li_filter.keyword}%`, `%${li_filter.keyword}%`, `%${li_filter.keyword}%`);
  }

  const li_where_sql = li_where.length ? `WHERE ${li_where.join(' AND ')}` : '';
  const { li_page, li_page_size, li_offset } = li_normalize_page(li_filter);

  const li_count_rows = await li_query(
    `SELECT COUNT(*) AS li_total FROM li_plan ${li_where_sql}`,
    li_params
  );

  const li_rows = await li_query(
    `SELECT li_id, li_name, li_goal, li_level, li_weeks, li_days_per_week,
            li_duration_min, li_description, li_created_at
       FROM li_plan
       ${li_where_sql}
      ORDER BY li_id DESC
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

async function li_admin_find_plan(li_id) {
  const li_rows = await li_query(
    `SELECT li_id, li_name, li_goal, li_level, li_weeks, li_days_per_week,
            li_duration_min, li_description, li_schedule, li_created_at
       FROM li_plan WHERE li_id = ?`,
    [li_id]
  );
  return li_rows[0] || null;
}

async function li_admin_create_plan(li_data) {
  const li_result = await li_query(
    `INSERT INTO li_plan
       (li_name, li_goal, li_level, li_weeks, li_days_per_week,
        li_duration_min, li_description, li_schedule)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      li_data.li_name,
      li_data.li_goal,
      li_data.li_level,
      li_data.li_weeks,
      li_data.li_days_per_week,
      li_data.li_duration_min,
      li_data.li_description,
      li_data.li_schedule
    ]
  );
  return li_admin_find_plan(li_result.insertId);
}

const LI_PLAN_FIELDS = [
  'li_name',
  'li_goal',
  'li_level',
  'li_weeks',
  'li_days_per_week',
  'li_duration_min',
  'li_description',
  'li_schedule'
];

async function li_admin_update_plan(li_id, li_data = {}) {
  const li_sets = [];
  const li_params = [];

  LI_PLAN_FIELDS.forEach((li_key) => {
    if (li_data[li_key] !== undefined) {
      li_sets.push(`${li_key} = ?`);
      li_params.push(li_data[li_key]);
    }
  });

  if (!li_sets.length) {
    return li_admin_find_plan(li_id);
  }

  li_params.push(li_id);
  await li_query(`UPDATE li_plan SET ${li_sets.join(', ')} WHERE li_id = ?`, li_params);
  return li_admin_find_plan(li_id);
}

async function li_admin_delete_plan(li_id) {
  const li_result = await li_query('DELETE FROM li_plan WHERE li_id = ?', [li_id]);
  return li_result.affectedRows > 0;
}

/* ==================== 用户 ==================== */

const LI_USER_PUBLIC_FIELDS = `li_id, li_username, li_nickname, li_avatar, li_email,
            li_role, li_status, li_last_login, li_created_at`;

async function li_admin_list_users(li_filter = {}) {
  const li_where = [];
  const li_params = [];

  if (li_filter.keyword) {
    li_where.push('(li_username LIKE ? OR li_nickname LIKE ? OR li_email LIKE ?)');
    li_params.push(
      `%${li_filter.keyword}%`,
      `%${li_filter.keyword}%`,
      `%${li_filter.keyword}%`
    );
  }
  if (li_filter.role === 'user' || li_filter.role === 'admin') {
    li_where.push('li_role = ?');
    li_params.push(li_filter.role);
  }
  if (li_filter.status === 0 || li_filter.status === 1) {
    li_where.push('li_status = ?');
    li_params.push(li_filter.status);
  }

  const li_where_sql = li_where.length ? `WHERE ${li_where.join(' AND ')}` : '';
  const { li_page, li_page_size, li_offset } = li_normalize_page(li_filter);

  const li_count_rows = await li_query(
    `SELECT COUNT(*) AS li_total FROM li_user ${li_where_sql}`,
    li_params
  );

  const li_rows = await li_query(
    `SELECT ${LI_USER_PUBLIC_FIELDS}
       FROM li_user
       ${li_where_sql}
      ORDER BY li_id DESC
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

async function li_admin_find_user(li_id) {
  const li_rows = await li_query(
    `SELECT ${LI_USER_PUBLIC_FIELDS} FROM li_user WHERE li_id = ?`,
    [li_id]
  );
  return li_rows[0] || null;
}

async function li_admin_find_user_by_username(li_username, li_exclude_id = 0) {
  const li_rows = await li_query(
    `SELECT ${LI_USER_PUBLIC_FIELDS} FROM li_user WHERE li_username = ? AND li_id <> ?`,
    [li_username, li_exclude_id]
  );
  return li_rows[0] || null;
}

async function li_admin_create_user(li_data) {
  const li_result = await li_query(
    `INSERT INTO li_user
       (li_username, li_password, li_nickname, li_email, li_role, li_status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      li_data.li_username,
      li_data.li_password,
      li_data.li_nickname,
      li_data.li_email,
      li_data.li_role,
      li_data.li_status
    ]
  );
  return li_admin_find_user(li_result.insertId);
}

const LI_USER_FIELDS = [
  'li_username',
  'li_password',
  'li_nickname',
  'li_email',
  'li_role',
  'li_status'
];

async function li_admin_update_user(li_id, li_data = {}) {
  const li_sets = [];
  const li_params = [];

  LI_USER_FIELDS.forEach((li_key) => {
    if (li_data[li_key] !== undefined) {
      li_sets.push(`${li_key} = ?`);
      li_params.push(li_data[li_key]);
    }
  });

  if (!li_sets.length) {
    return li_admin_find_user(li_id);
  }

  li_params.push(li_id);
  await li_query(`UPDATE li_user SET ${li_sets.join(', ')} WHERE li_id = ?`, li_params);
  return li_admin_find_user(li_id);
}

async function li_admin_delete_user(li_id) {
  const li_result = await li_query('DELETE FROM li_user WHERE li_id = ?', [li_id]);
  return li_result.affectedRows > 0;
}

/* ==================== 仪表盘统计 ==================== */

// 近 7 天（含今天）日期数组，格式 YYYY-MM-DD，升序
function li_recent_dates(li_days = 7) {
  const li_dates = [];
  const li_today = new Date();
  li_today.setHours(0, 0, 0, 0);
  for (let li_i = li_days - 1; li_i >= 0; li_i -= 1) {
    const li_day = new Date(li_today.getTime() - li_i * 24 * 60 * 60 * 1000);
    const li_y = li_day.getFullYear();
    const li_m = String(li_day.getMonth() + 1).padStart(2, '0');
    const li_d = String(li_day.getDate()).padStart(2, '0');
    li_dates.push(`${li_y}-${li_m}-${li_d}`);
  }
  return li_dates;
}

// 把分组结果按日期补 0 并升序输出
function li_fill_trend(li_rows, li_dates) {
  const li_map = {};
  li_rows.forEach((li_row) => {
    li_map[li_row.li_date] = Number(li_row.li_count);
  });
  return li_dates.map((li_date) => ({
    li_date,
    li_count: li_map[li_date] || 0
  }));
}

async function li_admin_overview() {
  const li_count_rows = await li_query(
    `SELECT
       (SELECT COUNT(*) FROM li_article) AS li_article_count,
       (SELECT COUNT(*) FROM li_exercise) AS li_exercise_count,
       (SELECT COUNT(*) FROM li_plan) AS li_plan_count,
       (SELECT COUNT(*) FROM li_user) AS li_user_count,
       (SELECT COUNT(*) FROM li_favorite) AS li_favorite_count,
       (SELECT COUNT(*) FROM li_llm_log
         WHERE li_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)) AS li_llm_count_7d`
  );

  const li_category_stats = await li_query(
    `SELECT c.li_name, COUNT(a.li_id) AS li_count
       FROM li_category c
       LEFT JOIN li_article a ON a.li_category_id = c.li_id
      GROUP BY c.li_id, c.li_name, c.li_sort
      ORDER BY c.li_sort ASC`
  );

  const li_body_stats = await li_query(
    `SELECT li_body_part, COUNT(*) AS li_count
       FROM li_exercise
      GROUP BY li_body_part
      ORDER BY li_count DESC, li_body_part ASC`
  );

  const li_user_rows = await li_query(
    `SELECT DATE_FORMAT(li_created_at, '%Y-%m-%d') AS li_date, COUNT(*) AS li_count
       FROM li_user
      WHERE li_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
      GROUP BY li_date
      ORDER BY li_date ASC`
  );

  const li_llm_rows = await li_query(
    `SELECT DATE_FORMAT(li_created_at, '%Y-%m-%d') AS li_date, COUNT(*) AS li_count
       FROM li_llm_log
      WHERE li_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
      GROUP BY li_date
      ORDER BY li_date ASC`
  );

  const li_dates = li_recent_dates(7);

  return {
    li_article_count: Number(li_count_rows[0].li_article_count),
    li_exercise_count: Number(li_count_rows[0].li_exercise_count),
    li_plan_count: Number(li_count_rows[0].li_plan_count),
    li_user_count: Number(li_count_rows[0].li_user_count),
    li_llm_count_7d: Number(li_count_rows[0].li_llm_count_7d),
    li_favorite_count: Number(li_count_rows[0].li_favorite_count),
    li_category_stats,
    li_body_stats,
    li_user_trend: li_fill_trend(li_user_rows, li_dates),
    li_llm_trend: li_fill_trend(li_llm_rows, li_dates)
  };
}

module.exports = {
  li_admin_list_articles,
  li_admin_find_article,
  li_admin_create_article,
  li_admin_update_article,
  li_admin_delete_article,
  li_admin_list_exercises,
  li_admin_find_exercise,
  li_admin_create_exercise,
  li_admin_update_exercise,
  li_admin_delete_exercise,
  li_admin_list_plans,
  li_admin_find_plan,
  li_admin_create_plan,
  li_admin_update_plan,
  li_admin_delete_plan,
  li_admin_list_users,
  li_admin_find_user,
  li_admin_find_user_by_username,
  li_admin_create_user,
  li_admin_update_user,
  li_admin_delete_user,
  li_admin_overview
};
