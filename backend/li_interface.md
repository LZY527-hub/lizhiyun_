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
