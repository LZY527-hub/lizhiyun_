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
const li_auth_controller = require('../controllers/li_auth_controller');
const li_favorite_controller = require('../controllers/li_favorite_controller');
const li_llm_controller = require('../controllers/li_llm_controller');
const li_admin_router = require('./li_admin_router');
const { li_auth_required } = require('../middleware/li_auth');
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

li_router.post('/auth/register', li_auth_controller.li_register);
li_router.post('/auth/login', li_auth_controller.li_login);
li_router.get('/auth/me', li_auth_required, li_auth_controller.li_me);

li_router.get('/favorites/check', li_auth_required, li_favorite_controller.li_check_favorite);
li_router.get('/favorites', li_auth_required, li_favorite_controller.li_get_favorites);
li_router.post('/favorites', li_auth_required, li_favorite_controller.li_add_favorite);
li_router.delete('/favorites/:type/:id', li_auth_required, li_favorite_controller.li_remove_favorite);

li_router.use('/admin', li_admin_router);

li_router.post('/llm/ask', li_llm_controller.li_ask);

module.exports = li_router;
