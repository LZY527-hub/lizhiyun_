# 接口记录（li_interface.md）

> 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
> 服务地址：http://localhost:9527
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，code=0 表示成功，非 0 表示失败。
> 追加约定：每次创建或修改接口后，在文末按时间追加记录，不覆盖已有内容。

## 2026-12-03 接口初始化

### 1. 健康检查
- 接口路径：`/api/health`
- HTTP 方法：GET
- 请求参数：无
- 响应示例：

```json
{ "code": 0, "msg": "服务运行正常", "data": { "li_status": "ok" } }
```

- 修改时间：2026-12-03

### 2. 获取分类列表
- 接口路径：`/api/categories`
- HTTP 方法：GET
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "分类列表获取成功",
  "data": {
    "li_list": [
      { "li_id": 1, "li_name": "新手入门", "li_slug": "starter", "li_description": "从零开始建立运动习惯，掌握最基础的动作模式", "li_icon": "seed", "li_sort": 1 }
    ]
  }
}
```

- 修改时间：2026-12-03

### 3. 获取科普文章列表
- 接口路径：`/api/articles`
- HTTP 方法：GET
- 请求参数：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| categoryId | number | 否 | 分类编号，0 或不传表示全部 | 2 |
| keyword | string | 否 | 标题或摘要模糊搜索 | 深蹲 |
| hot | number | 否 | 传 1 只返回热门文章 | 1 |
| page | number | 否 | 页码，默认 1 | 1 |
| pageSize | number | 否 | 每页条数，默认 9 | 6 |

- 请求示例：`GET /api/articles?categoryId=2&page=1&pageSize=9`
- 响应示例：

```json
{
  "code": 0,
  "msg": "文章列表获取成功",
  "data": {
    "li_list": [
      {
        "li_id": 2,
        "li_category_id": 2,
        "li_category_name": "力量训练",
        "li_title": "渐进超负荷：增肌真正的底层逻辑",
        "li_summary": "肌肉不会因为出汗而生长，它只会因为被要求做更难的事而生长。",
        "li_author": "陈教练",
        "li_read_count": 2143,
        "li_is_hot": 1,
        "li_publish_time": "2026-09-08T06:10:00.000Z"
      }
    ],
    "li_total": 3,
    "li_page": 1,
    "li_pageSize": 9
  }
}
```

- 修改时间：2026-12-03

### 4. 获取文章详情
- 接口路径：`/api/articles/:id`
- HTTP 方法：GET
- 请求参数：路径参数 `id`（文章编号），示例 `/api/articles/1`
- 说明：每次请求阅读量自动加 1；同分类不足 3 篇时用最新文章补齐相关阅读。
- 响应示例：

```json
{
  "code": 0,
  "msg": "文章详情获取成功",
  "data": {
    "li_detail": {
      "li_id": 1,
      "li_category_id": 1,
      "li_category_name": "新手入门",
      "li_title": "第一次进健身房，先练什么？",
      "li_summary": "新手最容易犯的错误是一上来就练器械……",
      "li_content": "很多人办卡后的第一周就把所有器械摸了一遍……\n第一步：从自重动作开始……",
      "li_author": "力之云编辑部",
      "li_read_count": 1287,
      "li_is_hot": 1,
      "li_publish_time": "2026-09-02T01:30:00.000Z"
    },
    "li_related": [
      { "li_id": 9, "li_title": "深蹲膝盖能不能超过脚尖", "li_publish_time": "2026-10-25T05:05:00.000Z" }
    ]
  }
}
```

- 失败示例：`{ "code": 1, "msg": "文章不存在", "data": null }`
- 修改时间：2026-12-03

### 5. 获取动作列表
- 接口路径：`/api/exercises`
- HTTP 方法：GET
- 请求参数：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| bodyPart | string | 否 | 训练部位筛选 | 胸部 |
| difficulty | string | 否 | 难度筛选 | 入门 |
| keyword | string | 否 | 动作名称或肌群模糊搜索 | 深蹲 |

- 请求示例：`GET /api/exercises?bodyPart=腿部`
- 响应示例：

```json
{
  "code": 0,
  "msg": "动作列表获取成功",
  "data": {
    "li_list": [
      {
        "li_id": 1,
        "li_name": "徒手深蹲",
        "li_body_part": "腿部",
        "li_difficulty": "入门",
        "li_equipment": "无器械",
        "li_target": "股四头肌、臀大肌、核心",
        "li_duration": "3 组 × 15 次",
        "li_calories": "约 6 千卡/分钟"
      }
    ],
    "li_bodyParts": ["全身", "核心", "背部", "胸部", "腿部", "臀部"]
  }
}
```

- 修改时间：2026-12-03

### 6. 获取动作详情
- 接口路径：`/api/exercises/:id`
- HTTP 方法：GET
- 请求参数：路径参数 `id`（动作编号），示例 `/api/exercises/1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "动作详情获取成功",
  "data": {
    "li_detail": {
      "li_id": 1,
      "li_name": "徒手深蹲",
      "li_body_part": "腿部",
      "li_difficulty": "入门",
      "li_equipment": "无器械",
      "li_target": "股四头肌、臀大肌、核心",
      "li_steps": "双脚与肩同宽站立，脚尖微微外展。\n吸气，屈髋屈膝下蹲，臀部向后向下坐。",
      "li_tips": "不要弓背或塌腰，全程保持脊柱中立。\n膝盖内扣时，先降低下蹲幅度并加强臀中肌。",
      "li_duration": "3 组 × 15 次",
      "li_calories": "约 6 千卡/分钟"
    }
  }
}
```

- 失败示例：`{ "code": 1, "msg": "动作不存在", "data": null }`
- 修改时间：2026-12-03

### 7. 获取训练计划列表
- 接口路径：`/api/plans`
- HTTP 方法：GET
- 请求参数：`goal`（可选，训练目标筛选），示例 `/api/plans?goal=减脂`
- 响应示例：

```json
{
  "code": 0,
  "msg": "训练计划获取成功",
  "data": {
    "li_list": [
      {
        "li_id": 1,
        "li_name": "新手四周适应计划",
        "li_goal": "建立习惯",
        "li_level": "零基础",
        "li_weeks": 4,
        "li_days_per_week": 3,
        "li_duration_min": 35,
        "li_description": "从自重动作开始，重点建立正确的动作模式与规律训练习惯，不追求重量。"
      }
    ]
  }
}
```

- 修改时间：2026-12-03

### 8. 获取训练计划详情
- 接口路径：`/api/plans/:id`
- HTTP 方法：GET
- 请求参数：路径参数 `id`（计划编号），示例 `/api/plans/1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "训练计划详情获取成功",
  "data": {
    "li_detail": {
      "li_id": 1,
      "li_name": "新手四周适应计划",
      "li_goal": "建立习惯",
      "li_level": "零基础",
      "li_weeks": 4,
      "li_days_per_week": 3,
      "li_duration_min": 35,
      "li_description": "从自重动作开始……",
      "li_schedule": "周一：深蹲 3 组 + 俯卧撑 3 组 + 平板支撑 3 组\n周三：臀桥 4 组 + 弓步蹲 3 组 + 开合跳 4 组"
    }
  }
}
```

- 失败示例：`{ "code": 1, "msg": "训练计划不存在", "data": null }`
- 修改时间：2026-12-03

### 9. 获取最新留言
- 接口路径：`/api/messages`
- HTTP 方法：GET
- 请求参数：无（固定返回最近 6 条）
- 响应示例：

```json
{
  "code": 0,
  "msg": "最新留言获取成功",
  "data": {
    "li_list": [
      { "li_id": 8, "li_name": "雨桐", "li_content": "建议增加训练动作的视频演示，文字看不太懂发力顺序。", "li_created_at": "2026-11-02T01:35:00.000Z" }
    ]
  }
}
```

- 修改时间：2026-12-03

### 10. 提交留言
- 接口路径：`/api/messages`
- HTTP 方法：POST
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| li_name | string | 是 | 昵称，1-30 字符 | 小陈 |
| li_contact | string | 否 | 联系方式，最长 60 字符 | chen@example.com |
| li_content | string | 是 | 留言内容，5-500 字符 | 请问减脂期晚上训练完还需要加餐吗？ |

- 请求示例：

```json
{ "li_name": "小陈", "li_contact": "chen@example.com", "li_content": "请问减脂期晚上训练完还需要加餐吗？" }
```

- 成功响应：`{ "code": 0, "msg": "留言提交成功", "data": { "li_id": 9 } }`
- 失败响应：`{ "code": 1, "msg": "留言内容长度需在 5 到 500 个字符之间", "data": null }`
- 修改时间：2026-12-03

### 11. 获取站点统计
- 接口路径：`/api/stats`
- HTTP 方法：GET
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "统计数据获取成功",
  "data": {
    "li_stats": {
      "li_article_count": 10,
      "li_exercise_count": 10,
      "li_plan_count": 8,
      "li_category_count": 8,
      "li_read_total": 16706
    }
  }
}
```

- 修改时间：2026-12-03

### 12. 不存在接口的兜底
- 接口路径：`/api/*`
- HTTP 方法：任意
- 响应示例：`{ "code": 404, "msg": "接口不存在", "data": null }`
- 修改时间：2026-12-03

## 2026-12-03 登录注册与用户收藏接口

> 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
> 鉴权说明：需登录的接口在请求头携带 `Authorization: Bearer <token>`。
> token 由登录接口签发，载荷为 `{ li_id, li_username, li_role }`，有效期读取 `JWT_EXPIRES_IN`（默认 7d）。
> 未携带 token、token 无效/过期、用户不存在或 `li_status=0` 时统一返回 HTTP 401：
> `{ "code": 401, "msg": "未登录或登录已过期", "data": null }`。
> 需要管理员权限的接口（本次未挂载路由，供后续后台使用）在非 admin 时返回 HTTP 403：
> `{ "code": 403, "msg": "无管理员权限", "data": null }`。
> 所有用户相关响应均不包含 `li_password` 字段。

### 13. 用户注册
- 接口路径：`/api/auth/register`
- HTTP 方法：POST
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| li_username | string | 是 | 4-16 位字母、数字或下划线 | li_test_527 |
| li_password | string | 是 | 6-20 位，且同时包含字母和数字 | test123456 |
| li_nickname | string | 是 | 昵称，1-20 字符 | 测试527 |
| li_email | string | 否 | 邮箱，可为空，填写时校验格式 | li_test_527@example.com |

- 请求示例：

```json
{ "li_username": "li_test_527", "li_password": "test123456", "li_nickname": "测试527", "li_email": "li_test_527@example.com" }
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "li_user": {
      "li_id": 10,
      "li_username": "li_test_527",
      "li_nickname": "测试527",
      "li_avatar": "",
      "li_email": "li_test_527@example.com",
      "li_role": "user",
      "li_status": 1,
      "li_last_login": null,
      "li_created_at": "2026-12-03T09:56:41.000Z"
    }
  }
}
```

- 失败示例：
  - `{ "code": 1, "msg": "用户名已存在", "data": null }`
  - `{ "code": 1, "msg": "用户名需为 4-16 位字母、数字或下划线", "data": null }`
  - `{ "code": 1, "msg": "密码需为 6-20 位且同时包含字母和数字", "data": null }`
  - `{ "code": 1, "msg": "昵称长度需在 1 到 20 个字符之间", "data": null }`
  - `{ "code": 1, "msg": "邮箱格式不正确", "data": null }`
- 修改时间：2026-12-03

### 14. 用户登录
- 接口路径：`/api/auth/login`
- HTTP 方法：POST
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| li_username | string | 是 | 登录名 | lin_xia |
| li_password | string | 是 | 登录密码 | lzy123456 |

- 请求示例：

```json
{ "li_username": "lin_xia", "li_password": "lzy123456" }
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "li_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJsaV9pZCI6MiwibGlfdXNlcm5hbWUiOiJsaW5feGlhIiwibGlfcm9sZSI6InVzZXIifQ.示例签名",
    "li_user": {
      "li_id": 2,
      "li_username": "lin_xia",
      "li_nickname": "林夏",
      "li_avatar": "",
      "li_email": "linxia@example.com",
      "li_role": "user",
      "li_status": 1,
      "li_last_login": "2026-12-02T13:35:00.000Z",
      "li_created_at": "2026-09-05T06:20:00.000Z"
    }
  }
}
```

- 失败示例：
  - `{ "code": 1, "msg": "请输入用户名和密码", "data": null }`
  - `{ "code": 1, "msg": "用户不存在", "data": null }`
  - `{ "code": 1, "msg": "密码错误", "data": null }`
  - `{ "code": 1, "msg": "账号已被禁用，请联系管理员", "data": null }`
- 说明：登录成功后会更新 `li_last_login`；管理员账号 `li_admin` 登录时 `li_user.li_role` 为 `admin`。
- 修改时间：2026-12-03

### 15. 获取当前登录用户
- 接口路径：`/api/auth/me`
- HTTP 方法：GET
- 请求头：`Authorization: Bearer <token>`（必填）
- 请求参数：无
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "用户信息获取成功",
  "data": {
    "li_user": {
      "li_id": 2,
      "li_username": "lin_xia",
      "li_nickname": "林夏",
      "li_avatar": "",
      "li_email": "linxia@example.com",
      "li_role": "user",
      "li_status": 1,
      "li_last_login": "2026-12-03T09:55:12.000Z",
      "li_created_at": "2026-09-05T06:20:00.000Z"
    }
  }
}
```

- 失败：未登录或 token 失效返回 HTTP 401 `{ "code": 401, "msg": "未登录或登录已过期", "data": null }`
- 修改时间：2026-12-03

### 16. 获取我的收藏列表
- 接口路径：`/api/favorites`
- HTTP 方法：GET
- 请求头：`Authorization: Bearer <token>`（必填）
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| type | string | 否 | `article` 或 `exercise`，省略时返回全部（分两次查询合并） | article |

- 请求示例：`GET /api/favorites?type=article`
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "收藏列表获取成功",
  "data": {
    "li_list": [
      {
        "li_id": 1,
        "li_target_type": "article",
        "li_target_id": 1,
        "li_title": "力量训练从零开始：先学会这五个动作",
        "li_created_at": "2026-11-20T00:15:00.000Z"
      },
      {
        "li_id": 7,
        "li_target_type": "exercise",
        "li_target_id": 9,
        "li_name": "臀桥",
        "li_target": "臀大肌、腘绳肌、核心",
        "li_created_at": "2026-11-29T02:10:00.000Z"
      }
    ],
    "li_total": 2
  }
}
```

- 说明：文章收藏返回 `li_title`，动作收藏返回 `li_name`、`li_target`；合并结果按收藏时间倒序。
- 失败：`{ "code": 1, "msg": "type 只能是 article 或 exercise", "data": null }`；未登录返回 HTTP 401
- 修改时间：2026-12-03

### 17. 查询单个目标是否已收藏
- 接口路径：`/api/favorites/check`
- HTTP 方法：GET
- 请求头：`Authorization: Bearer <token>`（必填）
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| type | string | 是 | `article` 或 `exercise` | article |
| id | number | 是 | 目标编号，需大于 0 | 1 |

- 请求示例：`GET /api/favorites/check?type=article&id=1`
- 成功响应示例：

```json
{ "code": 0, "msg": "收藏状态获取成功", "data": { "li_favorited": true } }
```

- 失败示例：
  - `{ "code": 1, "msg": "type 只能是 article 或 exercise", "data": null }`
  - `{ "code": 1, "msg": "收藏目标编号不合法", "data": null }`
  - 未登录返回 HTTP 401
- 修改时间：2026-12-03

### 18. 新增收藏
- 接口路径：`/api/favorites`
- HTTP 方法：POST
- 请求头：`Authorization: Bearer <token>`（必填）
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| li_target_type | string | 是 | `article` 或 `exercise` | article |
| li_target_id | number | 是 | 目标编号，需大于 0 | 9 |

- 请求示例：

```json
{ "li_target_type": "article", "li_target_id": 9 }
```

- 成功响应示例：

```json
{ "code": 0, "msg": "收藏成功", "data": { "li_favorited": true } }
```

- 说明：使用 `INSERT IGNORE`，重复收藏同一目标不会报错。
- 失败示例：
  - `{ "code": 1, "msg": "li_target_type 只能是 article 或 exercise", "data": null }`
  - `{ "code": 1, "msg": "收藏目标编号不合法", "data": null }`
  - 未登录返回 HTTP 401
- 修改时间：2026-12-03

### 19. 取消收藏
- 接口路径：`/api/favorites/:type/:id`
- HTTP 方法：DELETE
- 请求头：`Authorization: Bearer <token>`（必填）
- 请求参数（路径参数）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| type | string | 是 | `article` 或 `exercise` | article |
| id | number | 是 | 目标编号，需大于 0 | 9 |

- 请求示例：`DELETE /api/favorites/article/9`
- 成功响应示例：

```json
{ "code": 0, "msg": "取消收藏成功", "data": { "li_favorited": false } }
```

- 失败示例：
  - `{ "code": 1, "msg": "type 只能是 article 或 exercise", "data": null }`
  - `{ "code": 1, "msg": "收藏目标编号不合法", "data": null }`
  - 未登录返回 HTTP 401
- 修改时间：2026-12-03

## 2026-12-03 后台管理接口

> 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
> 前缀：`/api/admin`，本组接口全部经过 `li_admin_required` 中间件校验。
> 鉴权：请求头携带 `Authorization: Bearer <token>`，token 由 `/api/auth/login` 签发。
> 401（未登录）：未携带 token、token 无效/过期、用户不存在或 `li_status=0`，返回
> `{ "code": 401, "msg": "未登录或登录已过期", "data": null }`。
> 403（无权限）：token 有效但 `li_role ≠ admin`，返回
> `{ "code": 403, "msg": "无管理员权限", "data": null }`。
> 列表统一返回 `{ li_list, li_total, li_page, li_pageSize }`；`page` 默认 1，`pageSize` 默认 10、最大 50。
> 参数校验失败统一返回 HTTP 400 `{ "code": 400, "msg": "参数不完整或不合法", "data": null }`；
> 记录不存在返回 HTTP 404 `{ "code": 1, "msg": "xxx不存在", "data": null }`。

### 20. 后台文章列表
- 接口路径：`/api/admin/articles`
- HTTP 方法：GET
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| keyword | string | 否 | 标题/摘要/作者模糊搜索 | 深蹲 |
| categoryId | number | 否 | 分类编号，0 或不传表示全部 | 2 |
| page | number | 否 | 页码，默认 1 | 1 |
| pageSize | number | 否 | 每页条数，默认 10、最大 50 | 10 |

- 请求示例：`GET /api/admin/articles?keyword=深蹲&categoryId=2&page=1&pageSize=10`
- 响应示例：

```json
{
  "code": 0,
  "msg": "文章列表获取成功",
  "data": {
    "li_list": [
      {
        "li_id": 9,
        "li_category_id": 2,
        "li_category_name": "力量训练",
        "li_title": "深蹲膝盖能不能超过脚尖",
        "li_summary": "这是一个被误解了很多年的问题，答案取决于你的踝关节活动度和动作目的。",
        "li_author": "陈教练",
        "li_read_count": 1962,
        "li_is_hot": 0,
        "li_publish_time": "2026-10-25T05:05:00.000Z",
        "li_created_at": "2026-10-25T05:05:00.000Z"
      }
    ],
    "li_total": 1,
    "li_page": 1,
    "li_pageSize": 10
  }
}
```

- 修改时间：2026-12-03

### 21. 后台文章详情
- 接口路径：`/api/admin/articles/:id`
- HTTP 方法：GET
- 请求示例：`GET /api/admin/articles/9`
- 响应示例：

```json
{
  "code": 0,
  "msg": "文章详情获取成功",
  "data": {
    "li_detail": {
      "li_id": 9,
      "li_category_id": 2,
      "li_category_name": "力量训练",
      "li_title": "深蹲膝盖能不能超过脚尖",
      "li_summary": "这是一个被误解了很多年的问题。",
      "li_content": "膝盖超过脚尖并不是错误……",
      "li_author": "陈教练",
      "li_read_count": 1962,
      "li_is_hot": 0,
      "li_publish_time": "2026-10-25T05:05:00.000Z",
      "li_created_at": "2026-10-25T05:05:00.000Z"
    }
  }
}
```

- 失败：HTTP 404 `{ "code": 1, "msg": "文章不存在", "data": null }`
- 修改时间：2026-12-03

### 22. 后台新增文章
- 接口路径：`/api/admin/articles`
- HTTP 方法：POST
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| li_category_id | number | 是 | 已存在的分类编号 | 2 |
| li_title | string | 是 | 标题，1-120 字符 | 后台新增文章标题 |
| li_summary | string | 否 | 摘要，最长 300 字符 | 文章摘要 |
| li_content | string | 是 | 正文，段落用换行分隔 | 第一段\n第二段 |
| li_author | string | 否 | 作者，最长 30 字符，默认「力之云编辑部」 | 陈教练 |
| li_is_hot | number | 否 | 是否热门：1 是 0 否，默认 0 | 1 |
| li_publish_time | string | 否 | 发布时间，格式 `YYYY-MM-DD HH:mm:ss`，默认当前时间 | 2026-12-03 10:00:00 |

- 请求示例：

```json
{ "li_category_id": 2, "li_title": "后台新增文章标题", "li_summary": "文章摘要", "li_content": "第一段\n第二段", "li_author": "陈教练", "li_is_hot": 1, "li_publish_time": "2026-12-03 10:00:00" }
```

- 成功响应示例：

```json
{ "code": 0, "msg": "文章创建成功", "data": { "li_article": { "li_id": 11, "li_category_id": 2, "li_title": "后台新增文章标题", "li_is_hot": 1 } } }
```

- 修改时间：2026-12-03

### 23. 后台修改文章
- 接口路径：`/api/admin/articles/:id`
- HTTP 方法：PUT
- 请求参数：同新增文章的字段，均为可选，只更新传入的字段
- 请求示例：`PUT /api/admin/articles/11`

```json
{ "li_title": "修改后的标题", "li_is_hot": 0, "li_publish_time": "2026-12-04 09:00:00" }
```

- 成功响应示例：

```json
{ "code": 0, "msg": "文章修改成功", "data": { "li_article": { "li_id": 11, "li_title": "修改后的标题", "li_is_hot": 0 } } }
```

- 失败：404 `{ "code": 1, "msg": "文章不存在", "data": null }`
- 修改时间：2026-12-03

### 24. 后台删除文章
- 接口路径：`/api/admin/articles/:id`
- HTTP 方法：DELETE
- 请求示例：`DELETE /api/admin/articles/11`
- 成功响应：`{ "code": 0, "msg": "文章删除成功", "data": { "li_id": 11 } }`
- 失败：404 `{ "code": 1, "msg": "文章不存在", "data": null }`
- 修改时间：2026-12-03

### 25. 后台动作列表
- 接口路径：`/api/admin/exercises`
- HTTP 方法：GET
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| keyword | string | 否 | 动作名称/目标肌群模糊搜索 | 深蹲 |
| bodyPart | string | 否 | 训练部位精确筛选 | 腿部 |
| difficulty | string | 否 | 难度精确筛选 | 入门 |
| page | number | 否 | 页码，默认 1 | 1 |
| pageSize | number | 否 | 每页条数，默认 10、最大 50 | 10 |

- 请求示例：`GET /api/admin/exercises?bodyPart=腿部&difficulty=入门&page=1&pageSize=10`
- 响应示例：

```json
{
  "code": 0,
  "msg": "动作列表获取成功",
  "data": {
    "li_list": [
      { "li_id": 1, "li_name": "徒手深蹲", "li_body_part": "腿部", "li_difficulty": "入门", "li_equipment": "无器械", "li_target": "股四头肌、臀大肌、核心", "li_duration": "3 组 × 15 次", "li_calories": "约 6 千卡/分钟", "li_created_at": "2026-12-03T02:00:00.000Z" }
    ],
    "li_total": 1,
    "li_page": 1,
    "li_pageSize": 10
  }
}
```

- 修改时间：2026-12-03

### 26. 后台动作详情
- 接口路径：`/api/admin/exercises/:id`
- HTTP 方法：GET
- 请求示例：`GET /api/admin/exercises/1`
- 响应示例：

```json
{ "code": 0, "msg": "动作详情获取成功", "data": { "li_detail": { "li_id": 1, "li_name": "徒手深蹲", "li_body_part": "腿部", "li_difficulty": "入门", "li_equipment": "无器械", "li_target": "股四头肌、臀大肌、核心", "li_steps": "双脚与肩同宽站立……", "li_tips": "不要弓背或塌腰……", "li_duration": "3 组 × 15 次", "li_calories": "约 6 千卡/分钟" } } }
```

- 失败：404 `{ "code": 1, "msg": "动作不存在", "data": null }`
- 修改时间：2026-12-03

### 27. 后台新增动作
- 接口路径：`/api/admin/exercises`
- HTTP 方法：POST
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| li_name | string | 是 | 动作名称，最长 60 字符 | 后台测试动作 |
| li_body_part | string | 是 | 训练部位，最长 30 字符 | 腿部 |
| li_difficulty | string | 是 | 难度，最长 20 字符 | 入门 |
| li_equipment | string | 否 | 所需器械，最长 50 字符，默认「无器械」 | 哑铃 |
| li_target | string | 否 | 主要刺激肌群，最长 100 字符 | 股四头肌 |
| li_steps | string | 是 | 动作步骤，换行分隔 | 步骤一\n步骤二 |
| li_tips | string | 是 | 常见错误与提示，换行分隔 | 提示一 |
| li_duration | string | 否 | 建议时长或次数，最长 20 字符 | 3 组 × 10 次 |
| li_calories | string | 否 | 参考消耗，最长 20 字符 | 约 5 千卡/分钟 |

- 请求示例：

```json
{ "li_name": "后台测试动作", "li_body_part": "腿部", "li_difficulty": "入门", "li_equipment": "哑铃", "li_target": "股四头肌", "li_steps": "步骤一\n步骤二", "li_tips": "提示一", "li_duration": "3 组 × 10 次", "li_calories": "约 5 千卡/分钟" }
```

- 成功响应示例：

```json
{ "code": 0, "msg": "动作创建成功", "data": { "li_exercise": { "li_id": 11, "li_name": "后台测试动作", "li_body_part": "腿部", "li_difficulty": "入门" } } }
```

- 修改时间：2026-12-03

### 28. 后台修改动作
- 接口路径：`/api/admin/exercises/:id`
- HTTP 方法：PUT
- 请求参数：同新增动作字段，均为可选，只更新传入字段
- 请求示例：`PUT /api/admin/exercises/11`

```json
{ "li_difficulty": "进阶", "li_duration": "4 组 × 8 次" }
```

- 成功响应示例：

```json
{ "code": 0, "msg": "动作修改成功", "data": { "li_exercise": { "li_id": 11, "li_duration": "4 组 × 8 次", "li_difficulty": "进阶" } } }
```

- 失败：404 `{ "code": 1, "msg": "动作不存在", "data": null }`
- 修改时间：2026-12-03

### 29. 后台删除动作
- 接口路径：`/api/admin/exercises/:id`
- HTTP 方法：DELETE
- 请求示例：`DELETE /api/admin/exercises/11`
- 成功响应：`{ "code": 0, "msg": "动作删除成功", "data": { "li_id": 11 } }`
- 失败：404 `{ "code": 1, "msg": "动作不存在", "data": null }`
- 修改时间：2026-12-03

### 30. 后台训练计划列表
- 接口路径：`/api/admin/plans`
- HTTP 方法：GET
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| keyword | string | 否 | 计划名称/目标/适合人群模糊搜索 | 减脂 |
| page | number | 否 | 页码，默认 1 | 1 |
| pageSize | number | 否 | 每页条数，默认 10、最大 50 | 10 |

- 请求示例：`GET /api/admin/plans?keyword=减脂&page=1&pageSize=10`
- 响应示例：

```json
{
  "code": 0,
  "msg": "训练计划列表获取成功",
  "data": {
    "li_list": [
      { "li_id": 2, "li_name": "减脂 HIIT 四周计划", "li_goal": "减脂", "li_level": "有基础", "li_weeks": 4, "li_days_per_week": 4, "li_duration_min": 30, "li_description": "高强度间歇与力量训练结合……" }
    ],
    "li_total": 1,
    "li_page": 1,
    "li_pageSize": 10
  }
}
```

- 修改时间：2026-12-03

### 31. 后台训练计划详情
- 接口路径：`/api/admin/plans/:id`
- HTTP 方法：GET
- 请求示例：`GET /api/admin/plans/2`
- 响应示例：

```json
{ "code": 0, "msg": "训练计划详情获取成功", "data": { "li_detail": { "li_id": 2, "li_name": "减脂 HIIT 四周计划", "li_goal": "减脂", "li_level": "有基础", "li_weeks": 4, "li_days_per_week": 4, "li_duration_min": 30, "li_description": "高强度间歇与力量训练结合……", "li_schedule": "周一：开合跳、深蹲跳、登山跑循环 5 轮\n周二：上肢力量 30 分钟" } } }
```

- 失败：404 `{ "code": 1, "msg": "训练计划不存在", "data": null }`
- 修改时间：2026-12-03

### 32. 后台新增训练计划
- 接口路径：`/api/admin/plans`
- HTTP 方法：POST
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| li_name | string | 是 | 计划名称，最长 80 字符 | 后台测试计划 |
| li_goal | string | 是 | 训练目标，最长 30 字符 | 塑形 |
| li_level | string | 是 | 适合人群，最长 20 字符 | 入门 |
| li_weeks | number | 是 | 周期（周），1-52 | 4 |
| li_days_per_week | number | 是 | 每周训练天数，1-7 | 3 |
| li_duration_min | number | 是 | 单次时长（分钟），5-300 | 40 |
| li_description | string | 是 | 计划说明 | 临时测试计划说明 |
| li_schedule | string | 是 | 每周安排，每天一行 | 周一：测试\n周三：测试 |

- 请求示例：

```json
{ "li_name": "后台测试计划", "li_goal": "塑形", "li_level": "入门", "li_weeks": 4, "li_days_per_week": 3, "li_duration_min": 40, "li_description": "临时测试计划说明", "li_schedule": "周一：测试\n周三：测试" }
```

- 成功响应示例：

```json
{ "code": 0, "msg": "训练计划创建成功", "data": { "li_plan": { "li_id": 9, "li_name": "后台测试计划", "li_goal": "塑形", "li_level": "入门", "li_weeks": 4, "li_days_per_week": 3, "li_duration_min": 40 } } }
```

- 失败示例：`li_weeks` 超出 1-52 返回 HTTP 400 `{ "code": 400, "msg": "参数不完整或不合法", "data": null }`
- 修改时间：2026-12-03

### 33. 后台修改训练计划
- 接口路径：`/api/admin/plans/:id`
- HTTP 方法：PUT
- 请求参数：同新增计划字段，均为可选，只更新传入字段
- 请求示例：`PUT /api/admin/plans/9`

```json
{ "li_weeks": 6, "li_level": "进阶" }
```

- 成功响应示例：

```json
{ "code": 0, "msg": "训练计划修改成功", "data": { "li_plan": { "li_id": 9, "li_weeks": 6, "li_level": "进阶" } } }
```

- 失败：404 `{ "code": 1, "msg": "训练计划不存在", "data": null }`
- 修改时间：2026-12-03

### 34. 后台删除训练计划
- 接口路径：`/api/admin/plans/:id`
- HTTP 方法：DELETE
- 请求示例：`DELETE /api/admin/plans/9`
- 成功响应：`{ "code": 0, "msg": "训练计划删除成功", "data": { "li_id": 9 } }`
- 失败：404 `{ "code": 1, "msg": "训练计划不存在", "data": null }`
- 修改时间：2026-12-03

### 35. 后台用户列表
- 接口路径：`/api/admin/users`
- HTTP 方法：GET
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| keyword | string | 否 | 用户名/昵称/邮箱模糊搜索 | lin |
| role | string | 否 | `user` 或 `admin` | admin |
| status | number | 否 | 1 正常、0 禁用 | 1 |
| page | number | 否 | 页码，默认 1 | 1 |
| pageSize | number | 否 | 每页条数，默认 10、最大 50 | 10 |

- 请求示例：`GET /api/admin/users?keyword=lin&role=user&status=1&page=1&pageSize=10`
- 响应示例：

```json
{
  "code": 0,
  "msg": "用户列表获取成功",
  "data": {
    "li_list": [
      { "li_id": 2, "li_username": "lin_xia", "li_nickname": "林夏", "li_avatar": "", "li_email": "linxia@example.com", "li_role": "user", "li_status": 1, "li_last_login": "2026-12-02T13:35:00.000Z", "li_created_at": "2026-09-05T06:20:00.000Z" }
    ],
    "li_total": 1,
    "li_page": 1,
    "li_pageSize": 10
  }
}
```

- 说明：查询结果一律不含 `li_password`。
- 修改时间：2026-12-03

### 36. 后台用户详情
- 接口路径：`/api/admin/users/:id`
- HTTP 方法：GET
- 请求示例：`GET /api/admin/users/2`
- 响应示例：

```json
{ "code": 0, "msg": "用户详情获取成功", "data": { "li_detail": { "li_id": 2, "li_username": "lin_xia", "li_nickname": "林夏", "li_email": "linxia@example.com", "li_role": "user", "li_status": 1 } } }
```

- 失败：404 `{ "code": 1, "msg": "用户不存在", "data": null }`
- 修改时间：2026-12-03

### 37. 后台新增用户
- 接口路径：`/api/admin/users`
- HTTP 方法：POST
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| li_username | string | 是 | 4-16 位字母、数字或下划线 | li_tmp_527 |
| li_password | string | 是 | 6-20 位且同时包含字母和数字，服务端 bcrypt(10) 哈希后入库 | tmp123456 |
| li_nickname | string | 是 | 昵称，1-20 字符 | 临时测试用户 |
| li_email | string | 否 | 邮箱，填写时校验格式 | li_tmp_527@example.com |
| li_role | string | 否 | `user` 或 `admin`，默认 `user` | user |
| li_status | number | 否 | 1 正常、0 禁用，默认 1 | 1 |

- 请求示例：

```json
{ "li_username": "li_tmp_527", "li_password": "tmp123456", "li_nickname": "临时测试用户", "li_email": "li_tmp_527@example.com", "li_role": "user", "li_status": 1 }
```

- 成功响应示例：

```json
{ "code": 0, "msg": "用户创建成功", "data": { "li_user": { "li_id": 9, "li_username": "li_tmp_527", "li_nickname": "临时测试用户", "li_email": "li_tmp_527@example.com", "li_role": "user", "li_status": 1 } } }
```

- 失败示例：`{ "code": 1, "msg": "用户名已存在", "data": null }`（HTTP 400）
- 修改时间：2026-12-03

### 38. 后台修改用户
- 接口路径：`/api/admin/users/:id`
- HTTP 方法：PUT
- 请求参数：同新增用户字段，均为可选；`li_password` 传入时同样经 bcrypt(10) 哈希
- 请求示例：`PUT /api/admin/users/9`

```json
{ "li_nickname": "临时测试用户-改", "li_status": 0, "li_password": "tmp654321" }
```

- 成功响应示例：

```json
{ "code": 0, "msg": "用户修改成功", "data": { "li_user": { "li_id": 9, "li_username": "li_tmp_527", "li_nickname": "临时测试用户-改", "li_status": 0 } } }
```

- 失败：404 `{ "code": 1, "msg": "用户不存在", "data": null }`；用户名重复返回 HTTP 400
- 修改时间：2026-12-03

### 39. 后台删除用户
- 接口路径：`/api/admin/users/:id`
- HTTP 方法：DELETE
- 请求示例：`DELETE /api/admin/users/9`
- 成功响应：`{ "code": 0, "msg": "用户删除成功", "data": { "li_id": 9 } }`
- 失败示例：
  - 删除当前登录管理员自己：`{ "code": 1, "msg": "不能删除当前登录账号", "data": null }`（HTTP 200）
  - 用户不存在：HTTP 404 `{ "code": 1, "msg": "用户不存在", "data": null }`
- 修改时间：2026-12-03

### 40. 后台仪表盘统计
- 接口路径：`/api/admin/stat/overview`
- HTTP 方法：GET
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "后台统计获取成功",
  "data": {
    "li_article_count": 10,
    "li_exercise_count": 10,
    "li_plan_count": 8,
    "li_user_count": 8,
    "li_llm_count_7d": 8,
    "li_favorite_count": 8,
    "li_category_stats": [
      { "li_name": "新手入门", "li_count": 1 },
      { "li_name": "力量训练", "li_count": 2 }
    ],
    "li_body_stats": [
      { "li_body_part": "腿部", "li_count": 3 },
      { "li_body_part": "背部", "li_count": 2 }
    ],
    "li_user_trend": [
      { "li_date": "2026-11-27", "li_count": 0 },
      { "li_date": "2026-11-28", "li_count": 0 },
      { "li_date": "2026-11-29", "li_count": 0 },
      { "li_date": "2026-11-30", "li_count": 0 },
      { "li_date": "2026-12-01", "li_count": 0 },
      { "li_date": "2026-12-02", "li_count": 0 },
      { "li_date": "2026-12-03", "li_count": 0 }
    ],
    "li_llm_trend": [
      { "li_date": "2026-11-27", "li_count": 2 },
      { "li_date": "2026-11-28", "li_count": 1 },
      { "li_date": "2026-11-29", "li_count": 1 },
      { "li_date": "2026-11-30", "li_count": 1 },
      { "li_date": "2026-12-01", "li_count": 1 },
      { "li_date": "2026-12-02", "li_count": 1 },
      { "li_date": "2026-12-03", "li_count": 1 }
    ]
  }
}
```

- 说明：
  - `li_llm_count_7d` 为近 7 天（含今天）`li_llm_log` 记录数；
  - `li_category_stats` 覆盖全部分类（无文章的分类计 0），按 `li_sort` 升序；
  - `li_body_stats` 按动作数降序；
  - `li_user_trend`、`li_llm_trend` 均按 `DATE_FORMAT(li_created_at,'%Y-%m-%d')` 统计，缺失日期补 0，升序共 7 条。
- 修改时间：2026-12-03

### 41. LLM 健身问答（FitQ&A）
- 接口路径：`/api/llm/ask`
- HTTP 方法：POST
- 是否需要登录：否，游客可使用；请求头带有效 `Authorization: Bearer <token>` 时日志自动记录 `li_user_id`，无效或缺失不影响提问
- 请求头：`Content-Type: application/json`
- 请求参数：
  - `li_scene`：场景，仅 `article` / `exercise` / `plan` / `general`，其他值按 `general` 处理
  - `li_context_title`：上下文标题（可选，超过 120 字截断）
  - `li_context`：上下文要点（可选，超过 1500 字截断）
  - `li_question`：问题（必填，去除首尾空格后 1-200 字）

请求示例：

```json
{
  "li_scene": "article",
  "li_context_title": "深蹲动作详解",
  "li_context": "深蹲时膝盖内扣是常见问题",
  "li_question": "深蹲膝盖内扣怎么纠正？"
}
```

成功响应（2026-12-03 已实际调用硅基流动模型验证）：

```json
{
  "code": 0,
  "msg": "回答成功",
  "data": {
    "li_answer": "【一句话结论】深蹲膝盖内扣通常需要加强臀中肌和改善髋膝踝活动度来纠正。\n\n【关键点】1. 训练前激活臀中肌……\n\n【注意事项】若膝盖已有疼痛或不适，请先咨询医生或康复师。"
  }
}
```

错误示例：

- 问题为空或超过 200 字：HTTP 400

```json
{ "code": 400, "msg": "问题需为 1-200 字", "data": null }
```

- 模型超时（30 秒）、接口非 2xx 或空返回：HTTP 200

```json
{ "code": 1, "msg": "AI 助手暂时不可用，请稍后再试", "data": null }
```

- 系统提示词要点（`backend/services/li_llm_service.js`）：
  1. 角色为「FitQ&A」健身科普助手，只做健身、训练、营养科普建议，不做医疗诊断；
  2. 严格按【一句话结论】【关键点】【注意事项】三段输出，顺序固定，总字数不超过 200 字；
  3. 涉及疼痛、伤病或身体不适时，明确建议咨询医生或专业人士，语气客观；
  4. 用户消息按 `用户正在阅读/查看：${contextTitle}。内容要点：${context}` 注入上下文后再附问题。
- 日志：模型成功返回后写入 `li_llm_log`（`li_user_id` 可为空、`li_scene`、`li_context_title`、`li_question`、`li_answer`）；写日志失败不影响回答返回。
- 安全：密钥仅从 `backend/.env` 读取，不返回前端、不写入日志。
- 修改时间：2026-12-03
