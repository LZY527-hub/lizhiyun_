/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 登录注册控制器
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const li_user_model = require('../models/li_user_model');
const { li_success, li_fail } = require('../utils/li_response');

const LI_USERNAME_REG = /^[A-Za-z0-9_]{4,16}$/;
const LI_PASSWORD_REG = /^(?=.*[A-Za-z])(?=.*\d).{6,20}$/;
const LI_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function li_pick_public_user(li_user) {
  if (!li_user) {
    return null;
  }
  const { li_password, ...li_public_user } = li_user;
  return li_public_user;
}

async function li_register(li_req, li_res) {
  const li_username = (li_req.body.li_username || '').trim();
  const li_password = li_req.body.li_password || '';
  const li_nickname = (li_req.body.li_nickname || '').trim();
  const li_email = (li_req.body.li_email || '').trim();

  if (!LI_USERNAME_REG.test(li_username)) {
    return li_fail(li_res, '用户名需为 4-16 位字母、数字或下划线');
  }
  if (!LI_PASSWORD_REG.test(li_password)) {
    return li_fail(li_res, '密码需为 6-20 位且同时包含字母和数字');
  }
  if (li_nickname.length < 1 || li_nickname.length > 20) {
    return li_fail(li_res, '昵称长度需在 1 到 20 个字符之间');
  }
  if (li_email && !LI_EMAIL_REG.test(li_email)) {
    return li_fail(li_res, '邮箱格式不正确');
  }

  try {
    const li_exist = await li_user_model.li_find_by_username(li_username);
    if (li_exist) {
      return li_fail(li_res, '用户名已存在');
    }

    const li_password_hash = await bcrypt.hash(li_password, 10);
    const li_user = await li_user_model.li_create_user({
      li_username,
      li_password: li_password_hash,
      li_nickname,
      li_email
    });
    li_success(li_res, { li_user: li_pick_public_user(li_user) }, '注册成功');
  } catch (li_err) {
    console.error('[li_auth_controller.li_register]', li_err);
    li_fail(li_res, '注册失败');
  }
}

async function li_login(li_req, li_res) {
  const li_username = (li_req.body.li_username || '').trim();
  const li_password = li_req.body.li_password || '';

  if (!li_username || !li_password) {
    return li_fail(li_res, '请输入用户名和密码');
  }

  try {
    const li_user = await li_user_model.li_find_by_username(li_username);
    if (!li_user) {
      return li_fail(li_res, '用户不存在');
    }
    if (li_user.li_status !== 1) {
      return li_fail(li_res, '账号已被禁用，请联系管理员');
    }

    const li_password_ok = await bcrypt.compare(li_password, li_user.li_password);
    if (!li_password_ok) {
      return li_fail(li_res, '密码错误');
    }

    await li_user_model.li_update_last_login(li_user.li_id);

    const li_token = jwt.sign(
      { li_id: li_user.li_id, li_username: li_user.li_username, li_role: li_user.li_role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    li_success(
      li_res,
      { li_token, li_user: li_pick_public_user(li_user) },
      '登录成功'
    );
  } catch (li_err) {
    console.error('[li_auth_controller.li_login]', li_err);
    li_fail(li_res, '登录失败');
  }
}

async function li_me(li_req, li_res) {
  try {
    const li_user = await li_user_model.li_find_by_id(li_req.li_user.li_id);
    if (!li_user) {
      return li_fail(li_res, '用户不存在');
    }
    li_success(li_res, { li_user }, '用户信息获取成功');
  } catch (li_err) {
    console.error('[li_auth_controller.li_me]', li_err);
    li_fail(li_res, '用户信息获取失败');
  }
}

module.exports = { li_register, li_login, li_me };
