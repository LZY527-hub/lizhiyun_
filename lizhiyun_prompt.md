# 开发提示词记录（lizhiyun_prompt.md）

> 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
> 追加约定：每次向 AI 发出开发指令后，在文末追加记录（时间 | 提示词全文 | 大模型名称），不覆盖已有内容。

## 2026-12-03 15:40 | 第 1 次开发指令

**提示词全文：**

在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接（supabase和eecharts可以用）
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 9527（你的学号后3位），
  并以 express.static 托管 frontend/ 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库： MySQL （用户名root、密码：123456），二选一，另外一个删除
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、
  DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；
  .env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 li_ 开头
- 每个文件头部包含注释块：
  姓名：【需修改：你的姓名lzy】 | 学号：【需修改：你的学号527】 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- lizhiyun_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/li_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/li_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外

**补充要求（用户原话）：**

- 选择技术栈：MySQL + Express 全栈（不带 Supabase）。
- 网站选题：与前期文档四级项目内容基本一致，四级项目选题为「健身运动科普网页」。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 16:20 | 第 2 次开发指令

**提示词全文：**

这个阶段一 都完成好了吗 如下 **大作业 1 阶段任务：** 创建目录，创建规则，初始化项目，链接数据库和查看结果（网页）supbase 方向的同学需要安装 mcp 和链接数据库（见群里视频），在 iconfont 目录选择图标并下载到 frontend 目录下的 fonts 目录，寻找合适的图片并下载到 frontend 目录的 images 目录下，注意图片名不要带汉字，尽量有意义。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 16:50 | 第 3 次开发指令

**提示词全文：**

美化页面

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 16:43 | 第 4 次开发指令

**提示词全文：**

创建一个新的git、仓库git仓库地址 这个仓库是交三级项目的

**本次使用的大模型：** DeepSeek-V4.1-Flash

---
