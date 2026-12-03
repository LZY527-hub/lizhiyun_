/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 动作库控制器
 */
const li_exercise_model = require('../models/li_exercise_model');
const { li_success, li_fail } = require('../utils/li_response');

async function li_get_exercises(li_req, li_res) {
  try {
    const li_list = await li_exercise_model.li_find_exercises({
      bodyPart: (li_req.query.bodyPart || '').trim(),
      difficulty: (li_req.query.difficulty || '').trim(),
      keyword: (li_req.query.keyword || '').trim()
    });
    const li_body_parts = await li_exercise_model.li_find_body_parts();
    li_success(
      li_res,
      { li_list, li_bodyParts: li_body_parts.map((li_item) => li_item.li_body_part) },
      '动作列表获取成功'
    );
  } catch (li_err) {
    console.error('[li_exercise_controller]', li_err);
    li_fail(li_res, '动作列表获取失败');
  }
}

async function li_get_exercise_detail(li_req, li_res) {
  const li_id = Number(li_req.params.id);
  if (!li_id) {
    return li_fail(li_res, '动作编号不合法');
  }
  try {
    const li_detail = await li_exercise_model.li_find_exercise_by_id(li_id);
    if (!li_detail) {
      return li_fail(li_res, '动作不存在');
    }
    li_success(li_res, { li_detail }, '动作详情获取成功');
  } catch (li_err) {
    console.error('[li_exercise_controller]', li_err);
    li_fail(li_res, '动作详情获取失败');
  }
}

module.exports = { li_get_exercises, li_get_exercise_detail };
