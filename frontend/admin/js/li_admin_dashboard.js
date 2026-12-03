/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台仪表盘：统计卡、分类/趋势/部位图表与最新文章、最新注册用户
 * 依赖：../js/li_api.js、../js/li_common.js、../js/vendor/echarts.min.js、li_admin_common.js
 */

/* ============================================================
 * 一、常量与状态
 * ============================================================ */
const LI_DASH_COLOR_DEEP = '#4fae2e';
const LI_DASH_COLOR_LIGHT = '#a8f04a';
const LI_DASH_COLOR_CYAN = '#5ce1e6';
const LI_DASH_AXIS_TEXT = '#6b7a89';
const LI_DASH_AXIS_LABEL = '#33414f';
const LI_DASH_SPLIT_LINE = '#eef2ee';
const LI_DASH_BORDER_LINE = '#e5eae4';
// 内容建设目标：文章 + 动作 + 计划合计条数，用于圆形仪表盘计算完成度
const LI_DASH_CONTENT_GOAL = 30;

// 已创建的图表实例，供 ResizeObserver 与 window resize 统一调用 resize
const li_dash_charts = [];
let li_dash_resize_observer = null;

function li_dash_q(li_id) {
  return document.getElementById(li_id);
}

/* ============================================================
 * 二、图表通用能力
 * ============================================================ */

// 横向渐变：浅绿到深绿，用于横向柱
function li_dash_gradient_horizontal() {
  return new echarts.graphic.LinearGradient(0, 0, 1, 0, [
    { offset: 0, color: LI_DASH_COLOR_LIGHT },
    { offset: 1, color: LI_DASH_COLOR_DEEP }
  ]);
}

// 纵向渐变：浅绿到深绿，用于竖向柱
function li_dash_gradient_vertical() {
  return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: LI_DASH_COLOR_LIGHT },
    { offset: 1, color: LI_DASH_COLOR_DEEP }
  ]);
}

/**
 * 图表容器空态：保留容器尺寸，内部显示 li_admin_empty 提示
 */
function li_dash_chart_empty(li_el, li_message) {
  if (!li_el) return null;
  li_el.classList.add('li_admin_chart_empty');
  li_el.innerHTML = `<div class="li_admin_empty">${li_escape_html(li_message || '暂无数据')}</div>`;
  return null;
}

/**
 * 初始化图表实例并记录，便于统一 resize
 */
function li_dash_mount_chart(li_el, li_option) {
  if (!li_el) return null;

  if (typeof echarts === 'undefined') {
    console.error('[li_admin_dashboard] ECharts 未加载，无法绘制图表');
    return li_dash_chart_empty(li_el, '图表库加载失败');
  }

  li_el.classList.remove('li_admin_chart_empty');
  const li_chart = echarts.init(li_el);
  li_chart.setOption(li_option);
  li_dash_charts.push({ li_el, li_chart });
  return li_chart;
}

/**
 * 监听每个图表容器尺寸变化；window resize 兜底
 */
function li_dash_bind_resize() {
  if (!li_dash_charts.length) return;

  if (!li_dash_resize_observer && typeof ResizeObserver === 'function') {
    li_dash_resize_observer = new ResizeObserver((li_entries) => {
      li_entries.forEach((li_entry) => {
        const li_item = li_dash_charts.find((li_chart_item) => li_chart_item.li_el === li_entry.target);
        if (li_item) li_item.li_chart.resize();
      });
    });
    li_dash_charts.forEach((li_item) => li_dash_resize_observer.observe(li_item.li_el));
  }

  window.addEventListener('resize', li_debounce(() => {
    li_dash_charts.forEach((li_item) => li_item.li_chart.resize());
  }, 160));
}

/* ============================================================
 * 三、统计卡
 * ============================================================ */
function li_dash_set_text(li_id, li_value) {
  const li_el = li_dash_q(li_id);
  if (li_el) li_el.textContent = String(Number(li_value) || 0);
}

function li_dash_fill_stats(li_data) {
  li_dash_set_text('li_stat_article', li_data.li_article_count);
  li_dash_set_text('li_stat_exercise', li_data.li_exercise_count);
  li_dash_set_text('li_stat_user', li_data.li_user_count);
  li_dash_set_text('li_stat_llm', li_data.li_llm_count_7d);

  const li_extra = li_dash_q('li_stat_extra');
  if (li_extra) {
    const li_plan_count = Number(li_data.li_plan_count) || 0;
    const li_favorite_count = Number(li_data.li_favorite_count) || 0;
    li_extra.textContent = `训练计划 ${li_plan_count} 个 · 用户收藏 ${li_favorite_count} 次`;
  }

  console.log('[li_admin_dashboard] 统计卡数据', {
    li_article_count: li_data.li_article_count,
    li_exercise_count: li_data.li_exercise_count,
    li_user_count: li_data.li_user_count,
    li_llm_count_7d: li_data.li_llm_count_7d,
    li_plan_count: li_data.li_plan_count,
    li_favorite_count: li_data.li_favorite_count
  });
}

function li_dash_stats_failed() {
  ['li_stat_article', 'li_stat_exercise', 'li_stat_user', 'li_stat_llm'].forEach((li_id) => {
    const li_el = li_dash_q(li_id);
    if (li_el) li_el.textContent = '—';
  });
  const li_extra = li_dash_q('li_stat_extra');
  if (li_extra) li_extra.textContent = '数据加载失败';
}

/* ============================================================
 * 四、图表：分类分布 / 近 7 天趋势 / 动作部位 / 内容建设完成度
 * ============================================================ */

// 横向柱状图：各分类文章数量
function li_dash_render_category(li_rows) {
  const li_el = li_dash_q('li_chart_category');
  if (!li_el) return;

  const li_list = (li_rows || []).filter((li_item) => Number(li_item.li_count) > 0);
  if (!li_list.length) {
    return li_dash_chart_empty(li_el, '暂无分类文章数据');
  }

  const li_names = li_list.map((li_item) => li_item.li_name || '未分类');
  const li_values = li_list.map((li_item) => Number(li_item.li_count) || 0);

  return li_dash_mount_chart(li_el, {
    color: [LI_DASH_COLOR_DEEP],
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (li_params) => {
        const li_item = (li_params && li_params[0]) || {};
        return `${li_item.name}<br/>文章 ${li_item.value} 篇`;
      }
    },
    grid: { left: 4, right: 30, top: 6, bottom: 4, containLabel: true },
    xAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: LI_DASH_AXIS_TEXT, fontSize: 10 },
      splitLine: { lineStyle: { color: LI_DASH_SPLIT_LINE } }
    },
    yAxis: {
      type: 'category',
      data: li_names,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: LI_DASH_AXIS_LABEL, fontSize: 11, interval: 0 }
    },
    series: [{
      type: 'bar',
      barMaxWidth: 14,
      data: li_values,
      itemStyle: { borderRadius: [0, 7, 7, 0], color: li_dash_gradient_horizontal() },
      label: { show: true, position: 'right', fontSize: 10, color: LI_DASH_COLOR_DEEP }
    }]
  });
}

// 日期统一显示为 月-日
function li_dash_short_date(li_date) {
  const li_text = String(li_date || '');
  return li_text.length >= 10 ? li_text.slice(5, 10) : li_text;
}

// 柱线组合：近 7 天新增用户（柱）+ AI 问答（线）
function li_dash_render_trend(li_user_rows, li_llm_rows) {
  const li_el = li_dash_q('li_chart_trend');
  if (!li_el) return;

  const li_user_map = {};
  (li_user_rows || []).forEach((li_item) => {
    li_user_map[String(li_item.li_date)] = Number(li_item.li_count) || 0;
  });
  const li_llm_map = {};
  (li_llm_rows || []).forEach((li_item) => {
    li_llm_map[String(li_item.li_date)] = Number(li_item.li_count) || 0;
  });

  const li_dates = Array.from(new Set([
    ...(li_user_rows || []).map((li_item) => String(li_item.li_date || '')),
    ...(li_llm_rows || []).map((li_item) => String(li_item.li_date || ''))
  ])).filter(Boolean).sort();

  if (!li_dates.length) {
    return li_dash_chart_empty(li_el, '近 7 天暂无趋势数据');
  }

  const li_label_dates = li_dates.map(li_dash_short_date);
  const li_user_data = li_dates.map((li_date) => li_user_map[li_date] || 0);
  const li_llm_data = li_dates.map((li_date) => li_llm_map[li_date] || 0);

  return li_dash_mount_chart(li_el, {
    color: [LI_DASH_COLOR_DEEP, LI_DASH_COLOR_CYAN],
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: {
      top: 0,
      right: 0,
      itemWidth: 10,
      itemHeight: 8,
      itemGap: 12,
      textStyle: { fontSize: 11, color: LI_DASH_AXIS_TEXT }
    },
    grid: { left: 4, right: 10, top: 30, bottom: 4, containLabel: true },
    xAxis: {
      type: 'category',
      data: li_label_dates,
      axisLine: { lineStyle: { color: LI_DASH_BORDER_LINE } },
      axisTick: { show: false },
      axisLabel: { color: LI_DASH_AXIS_TEXT, fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: LI_DASH_AXIS_TEXT, fontSize: 10 },
      splitLine: { lineStyle: { color: LI_DASH_SPLIT_LINE } }
    },
    series: [
      {
        name: '新增用户',
        type: 'bar',
        barMaxWidth: 16,
        data: li_user_data,
        itemStyle: { borderRadius: [6, 6, 0, 0], color: li_dash_gradient_vertical() }
      },
      {
        name: 'AI 问答',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        data: li_llm_data,
        lineStyle: { width: 2.5 },
        itemStyle: { color: LI_DASH_COLOR_CYAN },
        areaStyle: { color: 'rgba(92, 225, 230, 0.12)' }
      }
    ]
  });
}

// 竖向柱状图：动作部位分布
function li_dash_render_body(li_rows) {
  const li_el = li_dash_q('li_admin_body_chart');
  if (!li_el) return;

  const li_list = (li_rows || []).filter((li_item) => Number(li_item.li_count) > 0);
  if (!li_list.length) {
    return li_dash_chart_empty(li_el, '暂无动作部位数据');
  }

  const li_names = li_list.map((li_item) => li_item.li_body_part || '未标注');
  const li_values = li_list.map((li_item) => Number(li_item.li_count) || 0);
  const li_rotate = li_names.some((li_name) => li_name.length > 4) ? 20 : 0;

  return li_dash_mount_chart(li_el, {
    color: [LI_DASH_COLOR_DEEP],
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (li_params) => {
        const li_item = (li_params && li_params[0]) || {};
        return `${li_item.name}<br/>动作 ${li_item.value} 个`;
      }
    },
    grid: { left: 4, right: 10, top: 26, bottom: 4, containLabel: true },
    xAxis: {
      type: 'category',
      data: li_names,
      axisLine: { lineStyle: { color: LI_DASH_BORDER_LINE } },
      axisTick: { show: false },
      axisLabel: { color: LI_DASH_AXIS_LABEL, fontSize: 10, interval: 0, rotate: li_rotate }
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: LI_DASH_AXIS_TEXT, fontSize: 10 },
      splitLine: { lineStyle: { color: LI_DASH_SPLIT_LINE } }
    },
    series: [{
      type: 'bar',
      barMaxWidth: 26,
      data: li_values,
      itemStyle: { borderRadius: [8, 8, 0, 0], color: li_dash_gradient_vertical() },
      label: { show: true, position: 'top', fontSize: 10, color: LI_DASH_COLOR_DEEP }
    }]
  });
}

// 圆形仪表盘：三类内容合计相对建设目标的完成度
function li_dash_render_gauge(li_data) {
  const li_el = li_dash_q('li_chart_gauge');
  if (!li_el) return;

  const li_article = Number(li_data.li_article_count) || 0;
  const li_exercise = Number(li_data.li_exercise_count) || 0;
  const li_plan = Number(li_data.li_plan_count) || 0;
  const li_total = li_article + li_exercise + li_plan;
  const li_percent = Math.min(100, Math.round((li_total / LI_DASH_CONTENT_GOAL) * 100));

  return li_dash_mount_chart(li_el, {
    tooltip: {
      formatter: () => `文章 ${li_article} 篇 · 动作 ${li_exercise} 个 · 计划 ${li_plan} 个<br/>合计 ${li_total} / 目标 ${LI_DASH_CONTENT_GOAL} 条`
    },
    series: [{
      type: 'gauge',
      startAngle: 220,
      endAngle: -40,
      radius: '94%',
      center: ['50%', '60%'],
      min: 0,
      max: 100,
      progress: {
        show: true,
        width: 16,
        roundCap: true,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
            { offset: 0, color: LI_DASH_COLOR_LIGHT },
            { offset: 1, color: LI_DASH_COLOR_DEEP }
          ])
        }
      },
      axisLine: { lineStyle: { width: 16, color: [[1, '#eef2ee']] } },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      pointer: { show: false },
      anchor: { show: false },
      title: { offsetCenter: [0, '32%'], fontSize: 12, color: LI_DASH_AXIS_TEXT },
      detail: {
        offsetCenter: [0, '0%'],
        fontSize: 30,
        fontWeight: 800,
        color: LI_DASH_COLOR_DEEP,
        formatter: '{value}%'
      },
      data: [{ value: li_percent, name: '内容完整度' }]
    }]
  });
}

/* ============================================================
 * 五、统计概览加载
 * ============================================================ */async function li_dash_load_overview() {
  try {
    const li_data = await li_admin_request('/stat/overview');
    if (!li_data) throw new Error('统计数据为空');

    console.log('[li_admin_dashboard] 统计概览', li_data);
    li_dash_fill_stats(li_data);
    li_dash_render_category(li_data.li_category_stats);
    li_dash_render_trend(li_data.li_user_trend, li_data.li_llm_trend);
    li_dash_render_body(li_data.li_body_stats);
    li_dash_render_gauge(li_data);
    li_dash_bind_resize();
  } catch (li_err) {
    console.error('[li_admin_dashboard] 统计概览加载失败', li_err);
    li_dash_stats_failed();
    li_dash_chart_empty(li_dash_q('li_chart_category'), '数据加载失败');
    li_dash_chart_empty(li_dash_q('li_chart_trend'), '数据加载失败');
    li_dash_chart_empty(li_dash_q('li_admin_body_chart'), '数据加载失败');
    li_dash_chart_empty(li_dash_q('li_chart_gauge'), '数据加载失败');
  }
}

/* ============================================================
 * 六、最近内容：最新文章 / 最新注册用户
 * ============================================================ */
function li_dash_article_rows(li_list) {
  return li_list.map((li_item) => `
    <div class="li_admin_recent_item">
      <strong title="${li_escape_html(li_item.li_title || '未命名文章')}">${li_escape_html(li_item.li_title || '未命名文章')}</strong>
      <span>${li_escape_html(li_item.li_author || '匿名')} · ${li_escape_html(li_format_date(li_item.li_publish_time || li_item.li_created_at))}</span>
    </div>`).join('');
}

function li_dash_user_rows(li_list) {
  return li_list.map((li_item) => {
    const li_is_admin = li_item.li_role === 'admin';
    return `
    <div class="li_admin_recent_item">
      <strong title="${li_escape_html(li_item.li_nickname || li_item.li_username || '未命名用户')}">${li_escape_html(li_item.li_nickname || li_item.li_username || '未命名用户')}</strong>
      <span>${li_is_admin ? '管理员' : '普通用户'} · ${li_escape_html(li_format_date(li_item.li_created_at))}</span>
    </div>`;
  }).join('');
}

function li_dash_render_recent(li_articles, li_users, li_article_failed, li_user_failed) {
  const li_box = li_dash_q('li_admin_recent');
  if (!li_box) return;

  const li_article_body = li_article_failed
    ? '<div class="li_admin_empty">数据加载失败</div>'
    : (li_articles.length
      ? `<div class="li_admin_recent_list">${li_dash_article_rows(li_articles)}</div>`
      : '<div class="li_admin_empty">暂无文章</div>');

  const li_user_body = li_user_failed
    ? '<div class="li_admin_empty">数据加载失败</div>'
    : (li_users.length
      ? `<div class="li_admin_recent_list">${li_dash_user_rows(li_users)}</div>`
      : '<div class="li_admin_empty">暂无用户</div>');

  li_box.innerHTML = `
    <div class="li_admin_recent_grid">
      <div class="li_admin_recent_col">
        <h3>最新文章</h3>
        ${li_article_body}
      </div>
      <div class="li_admin_recent_col">
        <h3>最新注册用户</h3>
        ${li_user_body}
      </div>
    </div>`;
}

async function li_dash_load_recent() {
  const li_box = li_dash_q('li_admin_recent');
  if (li_box) li_box.innerHTML = '<div class="li_admin_empty">加载中…</div>';

  const [li_article_res, li_user_res] = await Promise.allSettled([
    li_admin_request('/articles?page=1&pageSize=5'),
    li_admin_request('/users?page=1&pageSize=5')
  ]);

  let li_articles = [];
  let li_users = [];
  let li_article_failed = false;
  let li_user_failed = false;

  if (li_article_res.status === 'fulfilled') {
    li_articles = (li_article_res.value && li_article_res.value.li_list) || [];
    console.log('[li_admin_dashboard] 最新文章', li_articles);
  } else {
    li_article_failed = true;
    console.error('[li_admin_dashboard] 最新文章加载失败', li_article_res.reason);
  }

  if (li_user_res.status === 'fulfilled') {
    li_users = (li_user_res.value && li_user_res.value.li_list) || [];
    console.log('[li_admin_dashboard] 最新注册用户', li_users);
  } else {
    li_user_failed = true;
    console.error('[li_admin_dashboard] 最新注册用户加载失败', li_user_res.reason);
  }

  li_dash_render_recent(li_articles, li_users, li_article_failed, li_user_failed);
}

/* ============================================================
 * 七、入口
 * ============================================================ */
function li_dash_load() {
  li_dash_load_overview();
  li_dash_load_recent();
}

document.addEventListener('DOMContentLoaded', () => {
  if (!li_admin_guard()) return;
  li_admin_mount('index');
  li_dash_load();
});
