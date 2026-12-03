/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 留言反馈控制器
 */
const li_message_model = require('../models/li_message_model');
const { li_success, li_fail } = require('../utils/li_response');

async function li_post_message(li_req, li_res) {
  const li_name = (li_req.body.li_name || '').trim();
  const li_contact = (li_req.body.li_contact || '').trim();
  const li_content = (li_req.body.li_content || '').trim();

  if (li_name.length < 1 || li_name.length > 30) {
    return li_fail(li_res, '昵称长度需在 1 到 30 个字符之间');
  }
  if (li_content.length < 5 || li_content.length > 500) {
    return li_fail(li_res, '留言内容长度需在 5 到 500 个字符之间');
  }
  if (li_contact.length > 60) {
    return li_fail(li_res, '联系方式长度不能超过 60 个字符');
  }

  try {
    const li_id = await li_message_model.li_create_message({ li_name, li_contact, li_content });
    li_success(li_res, { li_id }, '留言提交成功');
  } catch (li_err) {
    console.error('[li_message_controller]', li_err);
    li_fail(li_res, '留言提交失败');
  }
}

async function li_get_messages(li_req, li_res) {
  try {
    const li_list = await li_message_model.li_find_latest_messages(6);
    li_success(li_res, { li_list }, '最新留言获取成功');
  } catch (li_err) {
    console.error('[li_message_controller]', li_err);
    li_fail(li_res, '最新留言获取失败');
  }
}

module.exports = { li_post_message, li_get_messages };
