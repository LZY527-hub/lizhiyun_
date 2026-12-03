/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户收藏数据模型
 */
const { li_query } = require('../config/li_db');

const LI_FAVORITE_TYPES = ['article', 'exercise'];

// 未指定 type 时分别查询文章、动作再合并，按收藏时间倒序
async function li_list_by_user(li_user_id, li_type) {
  const li_types = LI_FAVORITE_TYPES.includes(li_type) ? [li_type] : LI_FAVORITE_TYPES;
  const li_list = [];

  for (const li_current_type of li_types) {
    if (li_current_type === 'article') {
      const li_rows = await li_query(
        `SELECT f.li_id, f.li_target_type, f.li_target_id,
                a.li_title, f.li_created_at
           FROM li_favorite f
           INNER JOIN li_article a ON a.li_id = f.li_target_id
          WHERE f.li_user_id = ? AND f.li_target_type = 'article'
          ORDER BY f.li_created_at DESC, f.li_id DESC`,
        [li_user_id]
      );
      li_list.push(...li_rows);
    } else {
      const li_rows = await li_query(
        `SELECT f.li_id, f.li_target_type, f.li_target_id,
                e.li_name, e.li_target, f.li_created_at
           FROM li_favorite f
           INNER JOIN li_exercise e ON e.li_id = f.li_target_id
          WHERE f.li_user_id = ? AND f.li_target_type = 'exercise'
          ORDER BY f.li_created_at DESC, f.li_id DESC`,
        [li_user_id]
      );
      li_list.push(...li_rows);
    }
  }

  li_list.sort((li_a, li_b) => new Date(li_b.li_created_at) - new Date(li_a.li_created_at));
  return li_list;
}

async function li_is_favorited(li_user_id, li_type, li_target_id) {
  const li_rows = await li_query(
    `SELECT li_id
       FROM li_favorite
      WHERE li_user_id = ? AND li_target_type = ? AND li_target_id = ?`,
    [li_user_id, li_type, li_target_id]
  );
  return li_rows.length > 0;
}

async function li_add_favorite(li_user_id, li_type, li_target_id) {
  await li_query(
    `INSERT IGNORE INTO li_favorite (li_user_id, li_target_type, li_target_id)
     VALUES (?, ?, ?)`,
    [li_user_id, li_type, li_target_id]
  );
}

async function li_remove_favorite(li_user_id, li_type, li_target_id) {
  await li_query(
    `DELETE FROM li_favorite
      WHERE li_user_id = ? AND li_target_type = ? AND li_target_id = ?`,
    [li_user_id, li_type, li_target_id]
  );
}

module.exports = {
  li_list_by_user,
  li_is_favorited,
  li_add_favorite,
  li_remove_favorite
};
