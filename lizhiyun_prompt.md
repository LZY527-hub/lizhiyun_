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

## 2026-12-03 18:02 | 第 5 次开发指令

**提示词全文：**

实现管理后台全部 CRUD 接口与仪表盘统计接口。只新增/修改后端文件，不要改前端。新增 backend/models/li_admin_model.js（文章、动作、计划、用户 CRUD 与 li_admin_overview 统计）、backend/controllers/li_admin_controller.js（每实体 list/detail/create/update/delete 及 li_admin_stat_overview）、backend/routes/li_admin_router.js（全部路由挂 li_admin_required），并在 li_api_router.js 追加 /admin 路由；测试 401/403、各实体 CRUD 与统计接口后在 li_interface.md 追加接口文档。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:03 | 第 6 次开发指令

**提示词全文：**

完成项目的规划，项目是移动端，项目名称「健身科普网站的模仿与制作」，管理端首页地址加在「我的」页面中。按三级项目实验指导书产出 spec.md、tasks.md、checklist.md，覆盖移动端前台、登录注册、后台管理、仪表盘、LLM、算法与文档规范。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:04 | 第 7 次开发指令

**提示词全文：**

准备工程资料与依赖：backend/.env 追加 SILICONFLOW_API_KEY、SILICONFLOW_MODEL、SILICONFLOW_API_URL、JWT_SECRET；安装 bcryptjs 与 jsonwebtoken；下载 ECharts 5.5.1 到 frontend/js/vendor/echarts.min.js；输出移动端低保真原型到 docs/prototype；编写根目录 README.md。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:04 | 第 8 次开发指令

**提示词全文：**

扩展数据库：新建 li_user、li_favorite、li_llm_log 三张表，每张插入不少于 8 条真实业务测试数据，用户密码使用 bcrypt 哈希，测试账号密码统一为 lzy123456；把建表与插入 SQL 按执行顺序追加到 backend/li_database.md。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:05 | 第 9 次开发指令

**提示词全文：**

将全站改为移动端：重构 frontend/css/li_style.css，最大宽度 480px，固定底部 TabBar，单列卡片、横向 chips、表单、详情正文、骨架屏、Toast、底部抽屉、Canvas 动画；重写 frontend/js/li_common.js 公共函数与 frontend/js/li_api.js 的 token 携带和 401 拦截。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:05 | 第 10 次开发指令

**提示词全文：**

把首页、科普列表、文章详情、动作库、动作详情、训练计划 6 个页面重写为移动端：首页轮播与 Canvas 动效、分类与热门推荐、留言；列表分类 Tab、搜索历史、加载更多；详情 URL 传参、阅读进度、相关推荐、收藏；动作部位与难度筛选；计划手风琴展开与 AI 入口。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:06 | 第 11 次开发指令

**提示词全文：**

新增训练工具页 tools.html 与算法 li_algo.js：用 Mifflin-St Jeor 公式计算 BMR，按活动系数计算 TDEE，按减脂/维持/增肌给出摄入区间；实现基于规则的训练计划生成（天数决定分化、目标决定次数与休息、难度与器材筛选动作、结果可复现）；结果存 localStorage，并提供「让 AI 解释这份计划」入口。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:06 | 第 12 次开发指令

**提示词全文：**

新增移动端登录页、注册页与「我的」页面：登录含 Canvas 图形验证码，注册校验用户名唯一性、密码强度与确认密码，登录后保存 token；我的页面展示用户信息、收藏数、最近 TDEE/计划记录，并提供文章/动作收藏列表；**在「我的」页面加入管理后台入口，显示地址 http://localhost:9527/admin/index.html 并可新窗口打开**；未登录显示登录注册引导。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:07 | 第 13 次开发指令

**提示词全文：**

实现后台登录、公共布局与鉴权：admin/login.html 校验管理员角色，非管理员提示「该账号无管理员权限」；新增 li_admin_common.js 提供 guard、mount、logout、分页；新增 li_admin.css；后台页面未登录跳 login.html，接口 401/403 统一拦截。随后完成文章、动作、计划、用户四个实体的列表、搜索、分页、新增、编辑、删除页面与接口。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:07 | 第 14 次开发指令

**提示词全文：**

实现后台仪表盘：新增 admin/js/li_admin_dashboard.js，调用 /api/admin/stat/overview 填充统计卡，用本地 ECharts 绘制分类文章数、近 7 天新增用户与 AI 问答趋势、动作部位分布图；数据不得写死；用 ResizeObserver 与 window resize 调用 chart.resize()；展示最新文章与最新注册用户。图表和接口均需实际测试。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:08 | 第 15 次开发指令

**提示词全文：**

接入大模型：新增 backend/services/li_llm_service.js 调用硅基流动 OpenAI 兼容接口，密钥只读 .env；新增 li_llm_controller 与 POST /api/llm/ask，系统提示词限定为「一句话结论/关键点/注意事项」且不超过 200 字，注入当前页面上下文，问答写入 li_llm_log；新增 frontend/js/li_ai.js 底部抽屉组件，在文章详情、动作详情、训练工具中接入，前端不得出现密钥。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:08 | 第 16 次开发指令

**提示词全文：**

新增全局搜索页 search.html 与移动端关于页 about.html：搜索支持关键词高亮、文章/动作/计划分组、搜索历史；关于页展示网站价值、数据统计、FitQ&A 边界说明、留言板，并补充管理后台入口说明与地址。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 18:09 | 第 17 次开发指令

**提示词全文：**

完成文档、测试与发布准备：追加接口文档与数据库文档，确保可按文档重建数据库且含请求/响应示例；补足至少 10 条提示词记录；按 checklist 逐项自查移动端页面、无 CDN、URL 传参、401 拦截、图表数据来源、密钥安全；清理无关文件与 node_modules，确认 .gitignore，并按功能拆分提交。

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 19:34 | 第 18 次开发指令

**提示词全文：**

继续完善网站，使网站页面更加美化好看，内容更加完整

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 20:11 | 第 19 次开发指令

**提示词全文：**

这个删除不能用这种带有网站的删除，要正规的删除

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 20:23 | 第 20 次开发指令

**提示词全文：**

把这个改成pc端，现在是移动端

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 20:26 | 第 21 次开发指令

**提示词全文：**

还是改成移动端吧，不好意思，pc端排版不好看

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 20:29 | 第 22 次开发指令

**提示词全文：**

加载失败（附科普列表页报错截图：文章加载失败，请确认后端服务是否启动）

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 20:35 | 第 23 次开发指令

**提示词全文：**

圆形的那个仪表盘，这里现在没有，你再增加一个

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 20:50 | 第 24 次开发指令

**提示词全文：**

文章不一样的，图片不要重复，文章内容要对应相应的图片

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 21:00 | 第 25 次开发指令

**提示词全文：**

背景图换成更好的，现在的太单调

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 21:12 | 第 26 次开发指令

**提示词全文：**

那个al对话出现的地方不明显，不好找，你调整一下他的位置应该放在哪里

**本次使用的大模型：** DeepSeek-V4.1-Flash

---

## 2026-12-03 21:22 | 第 27 次开发指令

**提示词全文：**

在哪（附首页截图，找不到 AI 对话入口）

**本次使用的大模型：** DeepSeek-V4.1-Flash

---
