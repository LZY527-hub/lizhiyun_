/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 训练计划控制器
 */
const li_plan_model = require('../models/li_plan_model');
const { li_success, li_fail } = require('../utils/li_response');

async function li_get_plans(li_req, li_res) {
  try {
    const li_list = await li_plan_model.li_find_plans((li_req.query.goal || '').trim());
    li_success(li_res, { li_list }, '训练计划获取成功');
  } catch (li_err) {
    console.error('[li_plan_controller]', li_err);
    li_fail(li_res, '训练计划获取失败');
  }
}

async function li_get_plan_detail(li_req, li_res) {
  const li_id = Number(li_req.params.id);
  if (!li_id) {
    return li_fail(li_res, '计划编号不合法');
  }
  try {
    const li_detail = await li_plan_model.li_find_plan_by_id(li_id);
    if (!li_detail) {
      return li_fail(li_res, '训练计划不存在');
    }
    li_success(li_res, { li_detail }, '训练计划详情获取成功');
  } catch (li_err) {
    console.error('[li_plan_controller]', li_err);
    li_fail(li_res, '训练计划详情获取失败');
  }
}

module.exports = { li_get_plans, li_get_plan_detail };
