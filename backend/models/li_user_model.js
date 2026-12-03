/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户数据模型
 */
const { li_query } = require('../config/li_db');

const LI_USER_PUBLIC_FIELDS = `li_id, li_username, li_nickname, li_avatar, li_email,
            li_role, li_status, li_last_login, li_created_at`;

// 登录校验需要密码哈希，仅限登录流程使用；对外返回前务必剔除 li_password
async function li_find_by_username(li_username) {
  const li_rows = await li_query(
    `SELECT ${LI_USER_PUBLIC_FIELDS}, li_password
       FROM li_user
      WHERE li_username = ?`,
    [li_username]
  );
  return li_rows[0] || null;
}

async function li_find_by_id(li_id) {
  const li_rows = await li_query(
    `SELECT ${LI_USER_PUBLIC_FIELDS}
       FROM li_user
      WHERE li_id = ?`,
    [li_id]
  );
  return li_rows[0] || null;
}

async function li_create_user(li_data) {
  const li_result = await li_query(
    `INSERT INTO li_user (li_username, li_password, li_nickname, li_email, li_role, li_status)
     VALUES (?, ?, ?, ?, 'user', 1)`,
    [li_data.li_username, li_data.li_password, li_data.li_nickname, li_data.li_email || '']
  );
  return li_find_by_id(li_result.insertId);
}

async function li_update_last_login(li_id) {
  await li_query('UPDATE li_user SET li_last_login = NOW() WHERE li_id = ?', [li_id]);
}

async function li_list_users(li_filter = {}) {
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

  const li_where_sql = li_where.length ? `WHERE ${li_where.join(' AND ')}` : '';
  const li_page = li_filter.page > 0 ? li_filter.page : 1;
  const li_page_size = li_filter.pageSize > 0 ? li_filter.pageSize : 10;
  const li_offset = (li_page - 1) * li_page_size;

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

const LI_USER_UPDATABLE_FIELDS = {
  li_username: 'li_username',
  li_password: 'li_password',
  li_nickname: 'li_nickname',
  li_avatar: 'li_avatar',
  li_email: 'li_email',
  li_role: 'li_role',
  li_status: 'li_status'
};

async function li_update_user(li_id, li_fields = {}) {
  const li_sets = [];
  const li_params = [];

  Object.keys(li_fields).forEach((li_key) => {
    if (LI_USER_UPDATABLE_FIELDS[li_key] && li_fields[li_key] !== undefined) {
      li_sets.push(`${LI_USER_UPDATABLE_FIELDS[li_key]} = ?`);
      li_params.push(li_fields[li_key]);
    }
  });

  if (!li_sets.length) {
    return li_find_by_id(li_id);
  }

  li_params.push(li_id);
  await li_query(`UPDATE li_user SET ${li_sets.join(', ')} WHERE li_id = ?`, li_params);
  return li_find_by_id(li_id);
}

async function li_delete_user(li_id) {
  const li_result = await li_query('DELETE FROM li_user WHERE li_id = ?', [li_id]);
  return li_result.affectedRows > 0;
}

module.exports = {
  li_find_by_username,
  li_find_by_id,
  li_create_user,
  li_update_last_login,
  li_list_users,
  li_update_user,
  li_delete_user
};
