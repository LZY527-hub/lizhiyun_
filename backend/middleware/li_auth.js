/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 登录鉴权中间件：Bearer Token + JWT 校验
 */
const jwt = require('jsonwebtoken');
const li_user_model = require('../models/li_user_model');
const { li_fail } = require('../utils/li_response');

// 解析 token 并返回有效用户，任一环节失败返回 null
async function li_resolve_user(li_req) {
  const li_header = li_req.headers.authorization || '';
  if (!/^Bearer\s+/i.test(li_header)) {
    return null;
  }

  const li_token = li_header.replace(/^Bearer\s+/i, '').trim();
  if (!li_token) {
    return null;
  }

  let li_payload;
  try {
    li_payload = jwt.verify(li_token, process.env.JWT_SECRET);
  } catch (li_err) {
    return null;
  }

  const li_id = Number(li_payload.li_id);
  if (!li_id) {
    return null;
  }

  const li_user = await li_user_model.li_find_by_id(li_id);
  if (!li_user || li_user.li_status !== 1) {
    return null;
  }
  return li_user;
}

async function li_auth_required(li_req, li_res, li_next) {
  try {
    const li_user = await li_resolve_user(li_req);
    if (!li_user) {
      return li_fail(li_res, '未登录或登录已过期', 401, 401);
    }
    li_req.li_user = li_user;
    li_next();
  } catch (li_err) {
    console.error('[li_auth_required]', li_err);
    li_fail(li_res, '未登录或登录已过期', 401, 401);
  }
}

async function li_admin_required(li_req, li_res, li_next) {
  try {
    const li_user = await li_resolve_user(li_req);
    if (!li_user) {
      return li_fail(li_res, '未登录或登录已过期', 401, 401);
    }
    if (li_user.li_role !== 'admin') {
      return li_fail(li_res, '无管理员权限', 403, 403);
    }
    li_req.li_user = li_user;
    li_next();
  } catch (li_err) {
    console.error('[li_admin_required]', li_err);
    li_fail(li_res, '未登录或登录已过期', 401, 401);
  }
}

module.exports = { li_resolve_user, li_auth_required, li_admin_required };
