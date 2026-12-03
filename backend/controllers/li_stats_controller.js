/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 站点统计控制器
 */
const li_stats_model = require('../models/li_stats_model');
const { li_success, li_fail } = require('../utils/li_response');

async function li_get_stats(li_req, li_res) {
  try {
    const li_stats = await li_stats_model.li_find_site_stats();
    li_success(li_res, { li_stats }, '统计数据获取成功');
  } catch (li_err) {
    console.error('[li_stats_controller]', li_err);
    li_fail(li_res, '统计数据获取失败');
  }
}

module.exports = { li_get_stats };
