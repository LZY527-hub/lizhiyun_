/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 分类控制器
 */
const li_category_model = require('../models/li_category_model');
const { li_success, li_fail } = require('../utils/li_response');

async function li_get_categories(li_req, li_res) {
  try {
    const li_list = await li_category_model.li_find_all_categories();
    li_success(li_res, { li_list }, '分类列表获取成功');
  } catch (li_err) {
    console.error('[li_category_controller]', li_err);
    li_fail(li_res, '分类列表获取失败');
  }
}

module.exports = { li_get_categories };
