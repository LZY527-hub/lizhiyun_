/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 统一响应工具：{ code, msg, data }
 */
function li_success(li_res, li_data = null, li_msg = '请求成功') {
  li_res.json({ code: 0, msg: li_msg, data: li_data });
}

function li_fail(li_res, li_msg = '请求失败', li_code = 1, li_status = 200) {
  li_res.status(li_status).json({ code: li_code, msg: li_msg, data: null });
}

module.exports = { li_success, li_fail };
