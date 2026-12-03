/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 应用入口：Express 服务，端口 9527，托管 frontend/ 静态目录
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const li_api_router = require('./routes/li_api_router');
const { li_pool } = require('./config/li_db');
const { li_fail } = require('./utils/li_response');

const li_app = express();
const LI_PORT = 9527;
const li_frontend_dir = path.join(__dirname, '..', 'frontend');

li_app.use(cors());
li_app.use(express.json());
li_app.use(express.urlencoded({ extended: true }));

li_app.use('/api', li_api_router);
li_app.use(express.static(li_frontend_dir));

li_app.use('/api', (li_req, li_res) => {
  li_fail(li_res, '接口不存在', 404, 404);
});

li_app.use((li_err, li_req, li_res, li_next) => {
  console.error('[li_app_error]', li_err);
  li_fail(li_res, '服务器内部错误', 500, 500);
});

async function li_start() {
  try {
    await li_pool.query('SELECT 1');
    console.log('[li_db] MySQL 连接成功');
  } catch (li_err) {
    console.error('[li_db] MySQL 连接失败，请检查 backend/.env 配置', li_err.message);
  }
  li_app.listen(LI_PORT, () => {
    console.log(`[li_server] 服务已启动：http://localhost:${LI_PORT}`);
  });
}

li_start();
