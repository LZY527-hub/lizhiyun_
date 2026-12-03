/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户收藏控制器
 */
const li_favorite_model = require('../models/li_favorite_model');
const { li_success, li_fail } = require('../utils/li_response');

const LI_FAVORITE_TYPES = ['article', 'exercise'];

function li_parse_type(li_value) {
  return LI_FAVORITE_TYPES.includes(li_value) ? li_value : '';
}

async function li_get_favorites(li_req, li_res) {
  const li_type_raw = (li_req.query.type || '').trim();
  if (li_type_raw && !li_parse_type(li_type_raw)) {
    return li_fail(li_res, 'type 只能是 article 或 exercise');
  }

  try {
    const li_list = await li_favorite_model.li_list_by_user(
      li_req.li_user.li_id,
      li_parse_type(li_type_raw)
    );
    li_success(li_res, { li_list, li_total: li_list.length }, '收藏列表获取成功');
  } catch (li_err) {
    console.error('[li_favorite_controller.li_get_favorites]', li_err);
    li_fail(li_res, '收藏列表获取失败');
  }
}

async function li_check_favorite(li_req, li_res) {
  const li_type = li_parse_type((li_req.query.type || '').trim());
  const li_target_id = Number(li_req.query.id);

  if (!li_type) {
    return li_fail(li_res, 'type 只能是 article 或 exercise');
  }
  if (!Number.isInteger(li_target_id) || li_target_id <= 0) {
    return li_fail(li_res, '收藏目标编号不合法');
  }

  try {
    const li_favorited = await li_favorite_model.li_is_favorited(
      li_req.li_user.li_id,
      li_type,
      li_target_id
    );
    li_success(li_res, { li_favorited }, '收藏状态获取成功');
  } catch (li_err) {
    console.error('[li_favorite_controller.li_check_favorite]', li_err);
    li_fail(li_res, '收藏状态获取失败');
  }
}

async function li_add_favorite(li_req, li_res) {
  const li_type = li_parse_type((li_req.body.li_target_type || '').trim());
  const li_target_id = Number(li_req.body.li_target_id);

  if (!li_type) {
    return li_fail(li_res, 'li_target_type 只能是 article 或 exercise');
  }
  if (!Number.isInteger(li_target_id) || li_target_id <= 0) {
    return li_fail(li_res, '收藏目标编号不合法');
  }

  try {
    await li_favorite_model.li_add_favorite(li_req.li_user.li_id, li_type, li_target_id);
    li_success(li_res, { li_favorited: true }, '收藏成功');
  } catch (li_err) {
    console.error('[li_favorite_controller.li_add_favorite]', li_err);
    li_fail(li_res, '收藏失败');
  }
}

async function li_remove_favorite(li_req, li_res) {
  const li_type = li_parse_type((li_req.params.type || '').trim());
  const li_target_id = Number(li_req.params.id);

  if (!li_type) {
    return li_fail(li_res, 'type 只能是 article 或 exercise');
  }
  if (!Number.isInteger(li_target_id) || li_target_id <= 0) {
    return li_fail(li_res, '收藏目标编号不合法');
  }

  try {
    await li_favorite_model.li_remove_favorite(
      li_req.li_user.li_id,
      li_type,
      li_target_id
    );
    li_success(li_res, { li_favorited: false }, '取消收藏成功');
  } catch (li_err) {
    console.error('[li_favorite_controller.li_remove_favorite]', li_err);
    li_fail(li_res, '取消收藏失败');
  }
}

module.exports = {
  li_get_favorites,
  li_check_favorite,
  li_add_favorite,
  li_remove_favorite
};
