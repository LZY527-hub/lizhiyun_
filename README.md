<!-- 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash -->

# 健身科普网站的模仿与制作

> 高级网页设计 I · 三级项目（移动端）｜姓名：lzy｜学号：527
> Git 仓库：<https://github.com/LZY527-hub/lizhiyun_>

## 一、项目简介

「力之云」是一个面向普通健身人群的移动端科普网站，用通俗、可执行的方式讲清力量训练、减脂、拉伸、营养与康复知识。项目按《高级网页设计 I 三级项目实验指导书》要求独立完成，覆盖移动端前台、用户登录注册与个人中心、全局搜索、训练工具算法、FitQ&A 大模型问答，以及具备搜索/分页/CRUD 的管理后台与 ECharts 数据仪表盘。

前台 12 页：首页、科普列表、科普详情、动作库、动作详情、训练计划、训练工具、搜索、登录、注册、我的、关于。
后台 6 页：后台登录、仪表盘、文章管理、动作管理、计划管理、用户管理。

## 二、技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML5 + CSS3 + JavaScript（ES6），无 Vue/React/jQuery/Bootstrap，无任何 CDN 引用 |
| 图标 | 本地 iconfont（`frontend/fonts/`） |
| 图表 | ECharts 5.5.1 本地文件（`frontend/js/vendor/echarts.min.js`） |
| 后端 | Node.js + Express 4，RESTful + MVC，端口固定 9527 |
| 数据库 | MySQL 8（mysql2 连接池） |
| 鉴权 | JSON Web Token（jsonwebtoken）+ bcryptjs 密码哈希 |
| 大模型 | 硅基流动 SiliconFlow（OpenAI 兼容接口），模型 `deepseek-ai/DeepSeek-V4-Flash` |

## 三、目录结构

```
lizhiyun/
├─ AGENTS.md                    # 项目开发规则
├─ README.md                    # 本文件
├─ lizhiyun_prompt.md           # 开发提示词记录（只追加）
├─ docs/
│  └─ prototype/
│     └─ li_prototype.md        # 移动端原创低保真原型（18 页线框）
├─ frontend/                    # 前端静态站点（由 Express 托管）
│  ├─ index.html                # 首页
│  ├─ knowledge.html            # 科普列表
│  ├─ knowledge-detail.html     # 科普详情
│  ├─ exercises.html            # 动作库
│  ├─ exercise-detail.html      # 动作详情
│  ├─ plans.html                # 训练计划
│  ├─ tools.html                # 训练工具（BMR/TDEE + 计划生成）
│  ├─ search.html               # 全局搜索
│  ├─ login.html                # 登录
│  ├─ register.html             # 注册
│  ├─ profile.html              # 我的（含管理后台入口）
│  ├─ about.html                # 关于
│  ├─ admin/                    # 管理后台
│  │  ├─ login.html             # 后台登录
│  │  ├─ index.html             # 仪表盘（ECharts）
│  │  ├─ articles.html          # 文章管理
│  │  ├─ exercises.html         # 动作管理
│  │  ├─ plans.html             # 计划管理
│  │  └─ users.html             # 用户管理
│  ├─ css/                      # li_style.css / li_admin.css / li_iconfont.css
│  ├─ js/                       # li_*.js 业务脚本
│  │  └─ vendor/echarts.min.js  # ECharts 5.5.1 本地文件
│  ├─ fonts/                    # iconfont 字体
│  └─ images/                   # 图片与插画
└─ backend/                     # Node.js + Express 后端
   ├─ app.js                    # 入口：端口 9527，托管 frontend/
   ├─ config/li_db.js           # MySQL 连接池
   ├─ routes/li_api_router.js   # /api 路由汇总
   ├─ controllers/              # 控制器
   ├─ models/                   # 数据访问
   ├─ middleware/               # 鉴权等中间件
   ├─ services/                 # 硅基流动 LLM 服务
   ├─ utils/li_response.js      # 统一响应 { code, msg, data }
   ├─ .env                      # 环境变量（已被 .gitignore 忽略）
   ├─ li_interface.md           # 接口记录（只追加）
   ├─ li_database.md            # 数据库 SQL 记录（只追加）
   └─ package.json
```

## 四、数据库与环境变量配置

### 1. 环境变量 `backend/.env`

在 `backend/` 下新建 `.env`（该文件已被 `.gitignore` 忽略，**禁止提交仓库**），包含以下变量：

| 变量名 | 说明 |
| --- | --- |
| `DB_USER` | MySQL 用户名 |
| `DB_PASSWORD` | MySQL 密码 |
| `DB_HOST` | 数据库主机，通常为 `localhost` |
| `DB_NAME` | 数据库名，默认 `li_fitness` |
| `SILICONFLOW_API_KEY` | 硅基流动 API 密钥（仅后端使用，不得出现在前端） |
| `SILICONFLOW_MODEL` | 对话模型名称 |
| `SILICONFLOW_API_URL` | 对话接口地址 |
| `JWT_SECRET` | JWT 签名密钥（不少于 40 位随机字符串） |
| `JWT_EXPIRES_IN` | 登录态有效期，默认 `7d` |

示例（占位符，请填入自己的值）：

```ini
DB_USER=你的数据库用户名
DB_PASSWORD=你的数据库密码
DB_HOST=localhost
DB_NAME=li_fitness

SILICONFLOW_API_KEY=你的硅基流动密钥
SILICONFLOW_MODEL=deepseek-ai/DeepSeek-V4-Flash
SILICONFLOW_API_URL=https://api.siliconflow.cn/v1/chat/completions

JWT_SECRET=请生成至少40位随机字符串
JWT_EXPIRES_IN=7d
```

### 2. 数据库

- 数据库：`li_fitness`，字符集 `utf8mb4`。
- 数据表：`li_category`、`li_article`、`li_exercise`、`li_plan`、`li_message`、`li_user`、`li_favorite`、`li_llm_log`。
- 建库、建表与测试数据的完整 SQL 按执行顺序记录在 `backend/li_database.md`，仅凭该文件即可在新机器上重建数据库（每表不少于 8 条测试数据）。

## 五、本地运行步骤

```bash
# 1. 安装后端依赖（项目根目录）
cd backend
cnpm i            # 若失败或超时，改用 npm i

# 2. 初始化数据库
# 打开 backend/li_database.md，按文档顺序在 MySQL 客户端（命令行或 Navicat）
# 中依次执行建库、建表与测试数据 SQL，数据库名为 li_fitness

# 3. 配置环境变量
# 按上文在 backend/ 下创建 .env 并填写数据库、JWT、硅基流动配置

# 4. 启动服务（端口 9527）
npm start         # 或 npm run dev（文件变更自动重启）
```

启动成功后访问：

- 前台首页：<http://localhost:9527/index.html>
- 管理后台：<http://localhost:9527/admin/index.html>（入口也可从「我的」页面进入）
- 健康检查：<http://localhost:9527/api/health>

### 演示账号（仅本地测试环境）

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | `li_admin` | `lzy123456` |
| 普通用户 | `lin_xia` | `lzy123456` |

> 以上账号由 `backend/li_database.md` 的测试数据创建，密码在数据库中为 bcrypt 哈希。正式部署时请删除或修改测试账号。

## 六、功能清单与评分点对应

| 评分点 | 实现说明 |
| --- | --- |
| 移动端前台页面（≥8 页） | 12 页前台页面，统一底部 TabBar（首页/动作/科普/我的）、单列卡片、安全区适配，原创原型见 `docs/prototype/li_prototype.md` |
| 接口（≥5 个，含列表/详情/搜索） | `/api/categories`、`/api/articles`（列表 + 关键词/分类/分页）、`/api/articles/:id`、`/api/exercises`（列表 + 关键词/部位筛选）、`/api/exercises/:id`、`/api/plans`、`/api/plans/:id`、`/api/messages`、`/api/stats`、`/api/llm/ask` 等，统一 `{ code, msg, data }` |
| 登录注册与登录态保持 | bcrypt 加密存储密码、Canvas 图形验证码、JWT（`Authorization: Bearer`）、`localStorage` 持久化、401 统一跳转登录 |
| 后台 CRUD（≥3 实体，含搜索分页） | 文章、动作、计划、用户四个实体，均具备列表、搜索、分页、新增、编辑、删除 |
| ECharts 仪表盘（≥2 图） | 仪表盘使用本地 ECharts 5.5.1，绘制分类文章数量柱状图与近 7 天用户/问答折线图，数据来自 `/api/admin/stat/overview` |
| 大模型能力 | FitQ&A 即时科普助手：前端底部抽屉提问，后端代理硅基流动，密钥仅存于 `backend/.env`，问答写入 `li_llm_log` |
| 扩展算法 | Mifflin-St Jeor 计算 BMR、活动系数计算 TDEE、目标摄入区间；按天数/目标/器材的规则式训练计划生成 |
| 交互与动画 | 轮播、分类 Tab、滚动监听、搜索历史、表单校验、分页加载；卡片按压过渡、骨架屏、Canvas 动效 |
| 工程规范 | 命名统一 `li_` 前缀、文件头注释、记录文件只追加、`.gitignore` 排除 `node_modules/` 与 `.env` |

## 七、开发约定

- 所有接口以 `/api/` 为前缀，统一响应 `{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功。
- CSS 类名、JS 变量/函数名、数据库表与字段均以 `li_` 开头。
- 前端不引入任何第三方库与 CDN，图表、字体、图片全部本地化。
- 接口与数据库变更同步追加到 `backend/li_interface.md` 与 `backend/li_database.md`。
