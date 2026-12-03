/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理路由：全部接口需管理员权限，统一挂载于 /api/admin
 */
const express = require('express');
const li_admin_controller = require('../controllers/li_admin_controller');
const { li_admin_required } = require('../middleware/li_auth');

const li_admin_router = express.Router();

li_admin_router.use(li_admin_required);

// 文章管理
li_admin_router.get('/articles', li_admin_controller.li_admin_article_list);
li_admin_router.get('/articles/:id', li_admin_controller.li_admin_article_detail);
li_admin_router.post('/articles', li_admin_controller.li_admin_article_create);
li_admin_router.put('/articles/:id', li_admin_controller.li_admin_article_update);
li_admin_router.delete('/articles/:id', li_admin_controller.li_admin_article_delete);

// 动作管理
li_admin_router.get('/exercises', li_admin_controller.li_admin_exercise_list);
li_admin_router.get('/exercises/:id', li_admin_controller.li_admin_exercise_detail);
li_admin_router.post('/exercises', li_admin_controller.li_admin_exercise_create);
li_admin_router.put('/exercises/:id', li_admin_controller.li_admin_exercise_update);
li_admin_router.delete('/exercises/:id', li_admin_controller.li_admin_exercise_delete);

// 训练计划管理
li_admin_router.get('/plans', li_admin_controller.li_admin_plan_list);
li_admin_router.get('/plans/:id', li_admin_controller.li_admin_plan_detail);
li_admin_router.post('/plans', li_admin_controller.li_admin_plan_create);
li_admin_router.put('/plans/:id', li_admin_controller.li_admin_plan_update);
li_admin_router.delete('/plans/:id', li_admin_controller.li_admin_plan_delete);

// 用户管理
li_admin_router.get('/users', li_admin_controller.li_admin_user_list);
li_admin_router.get('/users/:id', li_admin_controller.li_admin_user_detail);
li_admin_router.post('/users', li_admin_controller.li_admin_user_create);
li_admin_router.put('/users/:id', li_admin_controller.li_admin_user_update);
li_admin_router.delete('/users/:id', li_admin_controller.li_admin_user_delete);

// 仪表盘统计
li_admin_router.get('/stat/overview', li_admin_controller.li_admin_stat_overview);

module.exports = li_admin_router;
