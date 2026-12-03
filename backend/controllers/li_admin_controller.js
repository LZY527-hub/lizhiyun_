/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理控制器：文章、动作、计划、用户 CRUD 与仪表盘统计
 */
const bcrypt = require('bcryptjs');
const li_admin_model = require('../models/li_admin_model');
const li_category_model = require('../models/li_category_model');
const { li_success, li_fail } = require('../utils/li_response');

const LI_USERNAME_REG = /^[A-Za-z0-9_]{4,16}$/;
const LI_PASSWORD_REG = /^(?=.*[A-Za-z])(?=.*\d).{6,20}$/;
const LI_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LI_DATETIME_REG = /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2})?)?$/;

const LI_BAD_PARAM_MSG = '参数不完整或不合法';

function li_has(li_body, li_key) {
  return li_body[li_key] !== undefined && li_body[li_key] !== null && li_body[li_key] !== '';
}

function li_to_int(li_value) {
  if (li_value === undefined || li_value === null || li_value === '') {
    return null;
  }
  const li_num = Number(li_value);
  return Number.isInteger(li_num) ? li_num : null;
}

function li_to_text(li_value, li_max_len) {
  const li_text = String(li_value === undefined || li_value === null ? '' : li_value).trim();
  if (li_max_len && li_text.length > li_max_len) {
    return null;
  }
  return li_text;
}

// 校验并规范化发布时间，非法返回 null
function li_parse_datetime(li_value) {
  if (typeof li_value !== 'string') {
    return null;
  }
  const li_text = li_value.trim();
  if (!LI_DATETIME_REG.test(li_text)) {
    return null;
  }
  const li_date = new Date(li_text.replace(' ', 'T'));
  if (Number.isNaN(li_date.getTime())) {
    return null;
  }
  return li_text.replace('T', ' ');
}

/* ==================== 参数解析 ==================== */

function li_parse_article_body(li_body = {}, li_is_create = false) {
  const li_data = {};

  if (li_is_create || li_has(li_body, 'li_category_id')) {
    const li_category_id = li_to_int(li_body.li_category_id);
    if (!li_category_id || li_category_id <= 0) {
      return null;
    }
    li_data.li_category_id = li_category_id;
  }
  if (li_is_create || li_has(li_body, 'li_title')) {
    const li_title = li_to_text(li_body.li_title, 120);
    if (!li_title) {
      return null;
    }
    li_data.li_title = li_title;
  }
  if (li_is_create || li_has(li_body, 'li_summary')) {
    const li_summary = li_to_text(li_body.li_summary, 300);
    if (li_summary === null) {
      return null;
    }
    li_data.li_summary = li_summary;
  }
  if (li_is_create || li_has(li_body, 'li_content')) {
    const li_content = li_to_text(li_body.li_content);
    if (!li_content) {
      return null;
    }
    li_data.li_content = li_content;
  }
  if (li_is_create || li_has(li_body, 'li_author')) {
    const li_author = li_to_text(li_body.li_author, 30);
    if (li_author === null) {
      return null;
    }
    if (li_author) {
      li_data.li_author = li_author;
    } else if (li_is_create) {
      li_data.li_author = '力之云编辑部';
    }
  }
  if (li_is_create || li_has(li_body, 'li_is_hot')) {
    const li_is_hot = li_to_int(li_body.li_is_hot === undefined ? 0 : li_body.li_is_hot);
    if (li_is_hot !== 0 && li_is_hot !== 1) {
      return null;
    }
    li_data.li_is_hot = li_is_hot;
  }
  if (li_has(li_body, 'li_publish_time')) {
    const li_publish_time = li_parse_datetime(li_body.li_publish_time);
    if (!li_publish_time) {
      return null;
    }
    li_data.li_publish_time = li_publish_time;
  }

  if (!li_is_create && !Object.keys(li_data).length) {
    return null;
  }
  return li_data;
}

function li_parse_exercise_body(li_body = {}, li_is_create = false) {
  const li_data = {};

  if (li_is_create || li_has(li_body, 'li_name')) {
    const li_name = li_to_text(li_body.li_name, 60);
    if (!li_name) {
      return null;
    }
    li_data.li_name = li_name;
  }
  if (li_is_create || li_has(li_body, 'li_body_part')) {
    const li_body_part = li_to_text(li_body.li_body_part, 30);
    if (!li_body_part) {
      return null;
    }
    li_data.li_body_part = li_body_part;
  }
  if (li_is_create || li_has(li_body, 'li_difficulty')) {
    const li_difficulty = li_to_text(li_body.li_difficulty, 20);
    if (!li_difficulty) {
      return null;
    }
    li_data.li_difficulty = li_difficulty;
  }
  if (li_is_create || li_has(li_body, 'li_steps')) {
    const li_steps = li_to_text(li_body.li_steps);
    if (!li_steps) {
      return null;
    }
    li_data.li_steps = li_steps;
  }
  if (li_is_create || li_has(li_body, 'li_tips')) {
    const li_tips = li_to_text(li_body.li_tips);
    if (!li_tips) {
      return null;
    }
    li_data.li_tips = li_tips;
  }
  if (li_is_create || li_has(li_body, 'li_equipment')) {
    const li_equipment = li_to_text(li_body.li_equipment, 50);
    if (li_equipment === null) {
      return null;
    }
    li_data.li_equipment = li_equipment || '无器械';
  }
  if (li_is_create || li_has(li_body, 'li_target')) {
    const li_target = li_to_text(li_body.li_target, 100);
    if (li_target === null) {
      return null;
    }
    li_data.li_target = li_target;
  }
  if (li_is_create || li_has(li_body, 'li_duration')) {
    const li_duration = li_to_text(li_body.li_duration, 20);
    if (li_duration === null) {
      return null;
    }
    li_data.li_duration = li_duration;
  }
  if (li_is_create || li_has(li_body, 'li_calories')) {
    const li_calories = li_to_text(li_body.li_calories, 20);
    if (li_calories === null) {
      return null;
    }
    li_data.li_calories = li_calories;
  }

  if (!li_is_create && !Object.keys(li_data).length) {
    return null;
  }
  return li_data;
}

function li_parse_plan_body(li_body = {}, li_is_create = false) {
  const li_data = {};

  if (li_is_create || li_has(li_body, 'li_name')) {
    const li_name = li_to_text(li_body.li_name, 80);
    if (!li_name) {
      return null;
    }
    li_data.li_name = li_name;
  }
  if (li_is_create || li_has(li_body, 'li_goal')) {
    const li_goal = li_to_text(li_body.li_goal, 30);
    if (!li_goal) {
      return null;
    }
    li_data.li_goal = li_goal;
  }
  if (li_is_create || li_has(li_body, 'li_level')) {
    const li_level = li_to_text(li_body.li_level, 20);
    if (!li_level) {
      return null;
    }
    li_data.li_level = li_level;
  }
  if (li_is_create || li_has(li_body, 'li_weeks')) {
    const li_weeks = li_to_int(li_body.li_weeks);
    if (li_weeks === null || li_weeks < 1 || li_weeks > 52) {
      return null;
    }
    li_data.li_weeks = li_weeks;
  }
  if (li_is_create || li_has(li_body, 'li_days_per_week')) {
    const li_days = li_to_int(li_body.li_days_per_week);
    if (li_days === null || li_days < 1 || li_days > 7) {
      return null;
    }
    li_data.li_days_per_week = li_days;
  }
  if (li_is_create || li_has(li_body, 'li_duration_min')) {
    const li_duration_min = li_to_int(li_body.li_duration_min);
    if (li_duration_min === null || li_duration_min < 5 || li_duration_min > 300) {
      return null;
    }
    li_data.li_duration_min = li_duration_min;
  }
  if (li_is_create || li_has(li_body, 'li_description')) {
    const li_description = li_to_text(li_body.li_description);
    if (!li_description) {
      return null;
    }
    li_data.li_description = li_description;
  }
  if (li_is_create || li_has(li_body, 'li_schedule')) {
    const li_schedule = li_to_text(li_body.li_schedule);
    if (!li_schedule) {
      return null;
    }
    li_data.li_schedule = li_schedule;
  }

  if (!li_is_create && !Object.keys(li_data).length) {
    return null;
  }
  return li_data;
}

function li_parse_user_body(li_body = {}, li_is_create = false) {
  const li_data = {};

  if (li_is_create || li_has(li_body, 'li_username')) {
    const li_username = li_to_text(li_body.li_username, 30);
    if (!li_username || !LI_USERNAME_REG.test(li_username)) {
      return null;
    }
    li_data.li_username = li_username;
  }
  if (li_is_create || li_has(li_body, 'li_password')) {
    const li_password = String(li_body.li_password || '');
    if (!LI_PASSWORD_REG.test(li_password)) {
      return null;
    }
    li_data.li_password = li_password;
  }
  if (li_is_create || li_has(li_body, 'li_nickname')) {
    const li_nickname = li_to_text(li_body.li_nickname, 20);
    if (!li_nickname) {
      return null;
    }
    li_data.li_nickname = li_nickname;
  }
  if (li_is_create || li_has(li_body, 'li_email')) {
    const li_email = li_to_text(li_body.li_email, 80);
    if (li_email === null || (li_email && !LI_EMAIL_REG.test(li_email))) {
      return null;
    }
    li_data.li_email = li_email;
  }
  if (li_is_create || li_has(li_body, 'li_role')) {
    const li_role = li_is_create && !li_has(li_body, 'li_role') ? 'user' : li_body.li_role;
    if (li_role !== 'user' && li_role !== 'admin') {
      return null;
    }
    li_data.li_role = li_role;
  }
  if (li_is_create || li_has(li_body, 'li_status')) {
    const li_status = li_is_create && !li_has(li_body, 'li_status')
      ? 1
      : li_to_int(li_body.li_status);
    if (li_status !== 0 && li_status !== 1) {
      return null;
    }
    li_data.li_status = li_status;
  }

  if (!li_is_create && !Object.keys(li_data).length) {
    return null;
  }
  return li_data;
}

/* ==================== 文章 ==================== */

async function li_admin_article_list(li_req, li_res) {
  try {
    const li_data = await li_admin_model.li_admin_list_articles({
      keyword: (li_req.query.keyword || '').trim(),
      categoryId: li_to_int(li_req.query.categoryId) || 0,
      page: li_req.query.page,
      pageSize: li_req.query.pageSize
    });
    li_success(li_res, li_data, '文章列表获取成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_article_list]', li_err);
    li_fail(li_res, '文章列表获取失败');
  }
}

async function li_admin_article_detail(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_detail = await li_admin_model.li_admin_find_article(li_id);
    if (!li_detail) {
      return li_fail(li_res, '文章不存在', 1, 404);
    }
    li_success(li_res, { li_detail }, '文章详情获取成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_article_detail]', li_err);
    li_fail(li_res, '文章详情获取失败');
  }
}

async function li_admin_article_create(li_req, li_res) {
  const li_data = li_parse_article_body(li_req.body, true);
  if (!li_data) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_category = await li_category_model.li_find_category_by_id(li_data.li_category_id);
    if (!li_category) {
      return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
    }
    const li_article = await li_admin_model.li_admin_create_article(li_data);
    li_success(li_res, { li_article }, '文章创建成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_article_create]', li_err);
    li_fail(li_res, '文章创建失败');
  }
}

async function li_admin_article_update(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  const li_data = li_parse_article_body(li_req.body, false);
  if (!li_data) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_exist = await li_admin_model.li_admin_find_article(li_id);
    if (!li_exist) {
      return li_fail(li_res, '文章不存在', 1, 404);
    }
    if (li_data.li_category_id) {
      const li_category = await li_category_model.li_find_category_by_id(li_data.li_category_id);
      if (!li_category) {
        return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
      }
    }
    const li_article = await li_admin_model.li_admin_update_article(li_id, li_data);
    li_success(li_res, { li_article }, '文章修改成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_article_update]', li_err);
    li_fail(li_res, '文章修改失败');
  }
}

async function li_admin_article_delete(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_exist = await li_admin_model.li_admin_find_article(li_id);
    if (!li_exist) {
      return li_fail(li_res, '文章不存在', 1, 404);
    }
    await li_admin_model.li_admin_delete_article(li_id);
    li_success(li_res, { li_id }, '文章删除成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_article_delete]', li_err);
    li_fail(li_res, '文章删除失败');
  }
}

/* ==================== 动作 ==================== */

async function li_admin_exercise_list(li_req, li_res) {
  try {
    const li_data = await li_admin_model.li_admin_list_exercises({
      keyword: (li_req.query.keyword || '').trim(),
      bodyPart: (li_req.query.bodyPart || '').trim(),
      difficulty: (li_req.query.difficulty || '').trim(),
      page: li_req.query.page,
      pageSize: li_req.query.pageSize
    });
    li_success(li_res, li_data, '动作列表获取成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_exercise_list]', li_err);
    li_fail(li_res, '动作列表获取失败');
  }
}

async function li_admin_exercise_detail(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_detail = await li_admin_model.li_admin_find_exercise(li_id);
    if (!li_detail) {
      return li_fail(li_res, '动作不存在', 1, 404);
    }
    li_success(li_res, { li_detail }, '动作详情获取成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_exercise_detail]', li_err);
    li_fail(li_res, '动作详情获取失败');
  }
}

async function li_admin_exercise_create(li_req, li_res) {
  const li_data = li_parse_exercise_body(li_req.body, true);
  if (!li_data) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_exercise = await li_admin_model.li_admin_create_exercise(li_data);
    li_success(li_res, { li_exercise }, '动作创建成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_exercise_create]', li_err);
    li_fail(li_res, '动作创建失败');
  }
}

async function li_admin_exercise_update(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  const li_data = li_parse_exercise_body(li_req.body, false);
  if (!li_data) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_exist = await li_admin_model.li_admin_find_exercise(li_id);
    if (!li_exist) {
      return li_fail(li_res, '动作不存在', 1, 404);
    }
    const li_exercise = await li_admin_model.li_admin_update_exercise(li_id, li_data);
    li_success(li_res, { li_exercise }, '动作修改成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_exercise_update]', li_err);
    li_fail(li_res, '动作修改失败');
  }
}

async function li_admin_exercise_delete(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_exist = await li_admin_model.li_admin_find_exercise(li_id);
    if (!li_exist) {
      return li_fail(li_res, '动作不存在', 1, 404);
    }
    await li_admin_model.li_admin_delete_exercise(li_id);
    li_success(li_res, { li_id }, '动作删除成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_exercise_delete]', li_err);
    li_fail(li_res, '动作删除失败');
  }
}

/* ==================== 训练计划 ==================== */

async function li_admin_plan_list(li_req, li_res) {
  try {
    const li_data = await li_admin_model.li_admin_list_plans({
      keyword: (li_req.query.keyword || '').trim(),
      page: li_req.query.page,
      pageSize: li_req.query.pageSize
    });
    li_success(li_res, li_data, '训练计划列表获取成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_plan_list]', li_err);
    li_fail(li_res, '训练计划列表获取失败');
  }
}

async function li_admin_plan_detail(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_detail = await li_admin_model.li_admin_find_plan(li_id);
    if (!li_detail) {
      return li_fail(li_res, '训练计划不存在', 1, 404);
    }
    li_success(li_res, { li_detail }, '训练计划详情获取成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_plan_detail]', li_err);
    li_fail(li_res, '训练计划详情获取失败');
  }
}

async function li_admin_plan_create(li_req, li_res) {
  const li_data = li_parse_plan_body(li_req.body, true);
  if (!li_data) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_plan = await li_admin_model.li_admin_create_plan(li_data);
    li_success(li_res, { li_plan }, '训练计划创建成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_plan_create]', li_err);
    li_fail(li_res, '训练计划创建失败');
  }
}

async function li_admin_plan_update(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  const li_data = li_parse_plan_body(li_req.body, false);
  if (!li_data) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_exist = await li_admin_model.li_admin_find_plan(li_id);
    if (!li_exist) {
      return li_fail(li_res, '训练计划不存在', 1, 404);
    }
    const li_plan = await li_admin_model.li_admin_update_plan(li_id, li_data);
    li_success(li_res, { li_plan }, '训练计划修改成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_plan_update]', li_err);
    li_fail(li_res, '训练计划修改失败');
  }
}

async function li_admin_plan_delete(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_exist = await li_admin_model.li_admin_find_plan(li_id);
    if (!li_exist) {
      return li_fail(li_res, '训练计划不存在', 1, 404);
    }
    await li_admin_model.li_admin_delete_plan(li_id);
    li_success(li_res, { li_id }, '训练计划删除成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_plan_delete]', li_err);
    li_fail(li_res, '训练计划删除失败');
  }
}

/* ==================== 用户 ==================== */

async function li_admin_user_list(li_req, li_res) {
  const li_status = li_req.query.status === undefined || li_req.query.status === ''
    ? null
    : li_to_int(li_req.query.status);
  try {
    const li_data = await li_admin_model.li_admin_list_users({
      keyword: (li_req.query.keyword || '').trim(),
      role: (li_req.query.role || '').trim(),
      status: li_status,
      page: li_req.query.page,
      pageSize: li_req.query.pageSize
    });
    li_success(li_res, li_data, '用户列表获取成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_user_list]', li_err);
    li_fail(li_res, '用户列表获取失败');
  }
}

async function li_admin_user_detail(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_detail = await li_admin_model.li_admin_find_user(li_id);
    if (!li_detail) {
      return li_fail(li_res, '用户不存在', 1, 404);
    }
    li_success(li_res, { li_detail }, '用户详情获取成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_user_detail]', li_err);
    li_fail(li_res, '用户详情获取失败');
  }
}

async function li_admin_user_create(li_req, li_res) {
  const li_data = li_parse_user_body(li_req.body, true);
  if (!li_data) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_exist = await li_admin_model.li_admin_find_user_by_username(li_data.li_username);
    if (li_exist) {
      return li_fail(li_res, '用户名已存在', 1, 400);
    }
    li_data.li_password = await bcrypt.hash(li_data.li_password, 10);
    const li_user = await li_admin_model.li_admin_create_user(li_data);
    li_success(li_res, { li_user }, '用户创建成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_user_create]', li_err);
    li_fail(li_res, '用户创建失败');
  }
}

async function li_admin_user_update(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  const li_data = li_parse_user_body(li_req.body, false);
  if (!li_data) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  try {
    const li_exist = await li_admin_model.li_admin_find_user(li_id);
    if (!li_exist) {
      return li_fail(li_res, '用户不存在', 1, 404);
    }
    if (li_data.li_username) {
      const li_dup = await li_admin_model.li_admin_find_user_by_username(
        li_data.li_username,
        li_id
      );
      if (li_dup) {
        return li_fail(li_res, '用户名已存在', 1, 400);
      }
    }
    if (li_data.li_password) {
      li_data.li_password = await bcrypt.hash(li_data.li_password, 10);
    }
    const li_user = await li_admin_model.li_admin_update_user(li_id, li_data);
    li_success(li_res, { li_user }, '用户修改成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_user_update]', li_err);
    li_fail(li_res, '用户修改失败');
  }
}

async function li_admin_user_delete(li_req, li_res) {
  const li_id = li_to_int(li_req.params.id);
  if (!li_id || li_id <= 0) {
    return li_fail(li_res, LI_BAD_PARAM_MSG, 400, 400);
  }
  if (Number(li_req.li_user.li_id) === li_id) {
    return li_fail(li_res, '不能删除当前登录账号', 1);
  }
  try {
    const li_exist = await li_admin_model.li_admin_find_user(li_id);
    if (!li_exist) {
      return li_fail(li_res, '用户不存在', 1, 404);
    }
    await li_admin_model.li_admin_delete_user(li_id);
    li_success(li_res, { li_id }, '用户删除成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_user_delete]', li_err);
    li_fail(li_res, '用户删除失败');
  }
}

/* ==================== 仪表盘统计 ==================== */

async function li_admin_stat_overview(li_req, li_res) {
  try {
    const li_data = await li_admin_model.li_admin_overview();
    li_success(li_res, li_data, '后台统计获取成功');
  } catch (li_err) {
    console.error('[li_admin_controller.li_admin_stat_overview]', li_err);
    li_fail(li_res, '后台统计获取失败');
  }
}

module.exports = {
  li_admin_article_list,
  li_admin_article_detail,
  li_admin_article_create,
  li_admin_article_update,
  li_admin_article_delete,
  li_admin_exercise_list,
  li_admin_exercise_detail,
  li_admin_exercise_create,
  li_admin_exercise_update,
  li_admin_exercise_delete,
  li_admin_plan_list,
  li_admin_plan_detail,
  li_admin_plan_create,
  li_admin_plan_update,
  li_admin_plan_delete,
  li_admin_user_list,
  li_admin_user_detail,
  li_admin_user_create,
  li_admin_user_update,
  li_admin_user_delete,
  li_admin_stat_overview
};
