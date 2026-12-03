/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 路由汇总：所有接口统一以 /api/ 为前缀
 */
const express = require('express');
const li_category_controller = require('../controllers/li_category_controller');
const li_article_controller = require('../controllers/li_article_controller');
const li_exercise_controller = require('../controllers/li_exercise_controller');
const li_plan_controller = require('../controllers/li_plan_controller');
const li_message_controller = require('../controllers/li_message_controller');
const li_stats_controller = require('../controllers/li_stats_controller');
const { li_success } = require('../utils/li_response');

const li_router = express.Router();

li_router.get('/health', (li_req, li_res) => {
  li_success(li_res, { li_status: 'ok' }, '服务运行正常');
});

li_router.get('/categories', li_category_controller.li_get_categories);

li_router.get('/articles', li_article_controller.li_get_articles);
li_router.get('/articles/:id', li_article_controller.li_get_article_detail);

li_router.get('/exercises', li_exercise_controller.li_get_exercises);
li_router.get('/exercises/:id', li_exercise_controller.li_get_exercise_detail);

li_router.get('/plans', li_plan_controller.li_get_plans);
li_router.get('/plans/:id', li_plan_controller.li_get_plan_detail);

li_router.get('/messages', li_message_controller.li_get_messages);
li_router.post('/messages', li_message_controller.li_post_message);

li_router.get('/stats', li_stats_controller.li_get_stats);

module.exports = li_router;
