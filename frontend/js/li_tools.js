/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 训练工具页交互：热量计算、Canvas 对比图、计划生成、保存 / 复制 / AI 抽屉
 */

const LI_TOOLS_HISTORY_LIMIT = 10;

const LI_TOOLS_GOAL_LABEL = {
  loss: '减脂',
  maintain: '维持',
  gain: '增肌'
};

const LI_TOOLS_LEVEL_LABEL = {
  beginner: '新手',
  advanced: '进阶'
};

const LI_TOOLS_ACTIVITY_LABEL = {
  '1.2': '久坐',
  '1.375': '轻度活动',
  '1.55': '中度活动',
  '1.725': '高度活动'
};

const li_tools_state = {
  li_calorie: null,
  li_plan: null
};

let li_tools_chart_raf = 0;

/* ============================================================
 * 一、表单校验与提示
 * ============================================================ */
function li_tools_validate_number(li_input, li_error, li_min, li_max, li_label) {
  const li_raw = li_input.value.trim();
  const li_value = Number(li_raw);
  let li_message = '';

  if (!li_raw) {
    li_message = `请填写${li_label}`;
  } else if (!Number.isFinite(li_value)) {
    li_message = `${li_label}需要填写数字`;
  } else if (li_value < li_min || li_value > li_max) {
    li_message = `${li_label}需在 ${li_min}-${li_max} 之间`;
  }

  li_error.textContent = li_message || `${li_label}需在 ${li_min}-${li_max} 之间`;
  li_error.classList.toggle('li_show', Boolean(li_message));
  li_input.setAttribute('aria-invalid', li_message ? 'true' : 'false');
  return li_message ? null : li_value;
}

function li_tools_clear_field_error(li_input, li_error) {
  li_input.addEventListener('input', () => {
    li_error.classList.remove('li_show');
    li_input.setAttribute('aria-invalid', 'false');
  });
}

/* ============================================================
 * 二、Tab 切换
 * ============================================================ */
function li_tools_set_active_panel(li_key) {
  document.querySelectorAll('[data-li-tools-tab]').forEach((li_btn) => {
    const li_active = li_btn.dataset.liToolsTab === li_key;
    li_btn.classList.toggle('li_active', li_active);
    li_btn.setAttribute('aria-selected', li_active ? 'true' : 'false');
  });
  document.querySelectorAll('.li_tools_panel').forEach((li_panel) => {
    li_panel.hidden = li_panel.id !== `li_panel_${li_key}`;
  });
  if (li_key === 'calorie' && li_tools_state.li_calorie) {
    li_tools_draw_chart(1);
  }
}

function li_tools_init_tabs() {
  document.querySelectorAll('[data-li-tools-tab]').forEach((li_btn) => {
    li_btn.addEventListener('click', () => li_tools_set_active_panel(li_btn.dataset.liToolsTab));
  });
}

/* ============================================================
 * 三、Canvas：BMR / TDEE 柱状对比
 * ============================================================ */
function li_tools_round_rect(li_ctx, li_x, li_y, li_w, li_h, li_r) {
  const li_radius = Math.min(li_r, li_w / 2, li_h / 2);
  li_ctx.beginPath();
  li_ctx.moveTo(li_x + li_radius, li_y);
  li_ctx.lineTo(li_x + li_w - li_radius, li_y);
  li_ctx.quadraticCurveTo(li_x + li_w, li_y, li_x + li_w, li_y + li_radius);
  li_ctx.lineTo(li_x + li_w, li_y + li_h - li_radius);
  li_ctx.quadraticCurveTo(li_x + li_w, li_y + li_h, li_x + li_w - li_radius, li_y + li_h);
  li_ctx.lineTo(li_x + li_radius, li_y + li_h);
  li_ctx.quadraticCurveTo(li_x, li_y + li_h, li_x, li_y + li_h - li_radius);
  li_ctx.lineTo(li_x, li_y + li_radius);
  li_ctx.quadraticCurveTo(li_x, li_y, li_x + li_radius, li_y);
  li_ctx.closePath();
}

function li_tools_draw_chart(li_progress) {
  const li_canvas = document.getElementById('li_bmr_canvas');
  const li_data = li_tools_state.li_calorie;
  if (!li_canvas || !li_data) return;

  const li_rect = li_canvas.getBoundingClientRect();
  const li_width = Math.max(240, Math.round(li_rect.width));
  const li_height = Math.max(150, Math.round(li_rect.height));
  const li_dpr = Math.min(2, window.devicePixelRatio || 1);

  li_canvas.width = Math.round(li_width * li_dpr);
  li_canvas.height = Math.round(li_height * li_dpr);

  const li_ctx = li_canvas.getContext('2d');
  if (!li_ctx) return;
  li_ctx.setTransform(li_dpr, 0, 0, li_dpr, 0, 0);
  li_ctx.clearRect(0, 0, li_width, li_height);

  const li_rows = [
    { li_label: 'BMR 基础代谢', li_value: li_data.li_bmr, li_color: '#4fae2e' },
    { li_label: 'TDEE 每日总消耗', li_value: li_data.li_tdee, li_color: '#5ce1e6' }
  ];
  const li_max = Math.max(1, li_data.li_tdee);
  const li_pad = 14;
  const li_track_width = li_width - li_pad * 2;
  const li_ratio = Math.max(0, Math.min(1, Number(li_progress) || 0));

  li_ctx.textBaseline = 'middle';

  li_rows.forEach((li_row, li_index) => {
    const li_top = 22 + li_index * 62;

    li_ctx.fillStyle = '#33414f';
    li_ctx.font = '600 12px "PingFang SC", "Microsoft YaHei", sans-serif';
    li_ctx.textAlign = 'left';
    li_ctx.fillText(li_row.li_label, li_pad, li_top);

    li_ctx.fillStyle = li_row.li_color;
    li_ctx.font = '700 13px "PingFang SC", "Microsoft YaHei", sans-serif';
    li_ctx.textAlign = 'right';
    li_ctx.fillText(`${li_row.li_value} 千卡`, li_width - li_pad, li_top);

    const li_bar_y = li_top + 16;
    li_ctx.fillStyle = '#eef2ec';
    li_tools_round_rect(li_ctx, li_pad, li_bar_y, li_track_width, 16, 8);
    li_ctx.fill();

    const li_bar_width = Math.round((li_row.li_value / li_max) * li_track_width * li_ratio);
    if (li_bar_width > 0) {
      li_ctx.fillStyle = li_row.li_color;
      li_tools_round_rect(li_ctx, li_pad, li_bar_y, Math.max(8, li_bar_width), 16, 8);
      li_ctx.fill();
    }
  });

  li_ctx.fillStyle = '#6b7a89';
  li_ctx.font = '11px "PingFang SC", "Microsoft YaHei", sans-serif';
  li_ctx.textAlign = 'left';
  li_ctx.fillText(`BMR 约占 TDEE 的 ${Math.round((li_data.li_bmr / li_max) * 100)}%`, li_pad, li_height - 14);
}

function li_tools_render_chart() {
  const li_reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (li_tools_chart_raf) {
    cancelAnimationFrame(li_tools_chart_raf);
    li_tools_chart_raf = 0;
  }
  if (li_reduced) {
    li_tools_draw_chart(1);
    return;
  }

  const li_start_time = performance.now();
  const li_duration = 460;

  const li_step = (li_now) => {
    const li_elapsed = li_now - li_start_time;
    const li_t = Math.min(1, li_elapsed / li_duration);
    li_tools_draw_chart(1 - Math.pow(1 - li_t, 3));
    if (li_t < 1) {
      li_tools_chart_raf = requestAnimationFrame(li_step);
    } else {
      li_tools_chart_raf = 0;
    }
  };
  li_tools_chart_raf = requestAnimationFrame(li_step);
}

/* ============================================================
 * 四、历史记录
 * ============================================================ */
function li_tools_push_history(li_key, li_entry) {
  let li_list = [];
  try {
    const li_raw = localStorage.getItem(li_key);
    const li_parsed = li_raw ? JSON.parse(li_raw) : [];
    if (Array.isArray(li_parsed)) li_list = li_parsed;
  } catch (li_err) {
    console.error('[li_tools] 历史记录解析失败', li_err);
  }

  li_list.unshift(li_entry);
  try {
    localStorage.setItem(li_key, JSON.stringify(li_list.slice(0, LI_TOOLS_HISTORY_LIMIT)));
    return true;
  } catch (li_err) {
    console.error('[li_tools] 历史记录写入失败', li_err);
    return false;
  }
}

/* ============================================================
 * 五、热量计算
 * ============================================================ */
function li_tools_calorie_note(li_data) {
  const li_activity = LI_TOOLS_ACTIVITY_LABEL[String(li_data.li_activity)] || '当前活动水平';
  const li_goal_text = {
    loss: '减脂期建议制造 300-500 千卡热量缺口，优先保证蛋白质与力量训练。',
    maintain: '维持期把摄入控制在 TDEE 上下 100 千卡，体重会相对稳定。',
    gain: '增肌期在 TDEE 上增加 200-400 千卡，配合力量训练让增重更多来自肌肉。'
  }[li_data.li_goal];

  return `你的基础代谢约 ${li_data.li_bmr} 千卡，是不运动时维持生命活动的最低消耗；`
    + `按${li_activity}估算，全天总消耗约 ${li_data.li_tdee} 千卡。`
    + `如果目标是${LI_TOOLS_GOAL_LABEL[li_data.li_goal]}，每天摄入参考 ${li_data.li_intake.min}-${li_data.li_intake.max} 千卡。${li_goal_text}`;
}

function li_tools_render_calorie(li_data) {
  document.getElementById('li_res_bmr').textContent = `${li_data.li_bmr}`;
  document.getElementById('li_res_tdee').textContent = `${li_data.li_tdee}`;
  document.getElementById('li_res_intake').textContent = `${li_data.li_intake.min}-${li_data.li_intake.max}`;
  document.getElementById('li_calorie_note').textContent = li_tools_calorie_note(li_data);

  const li_result = document.getElementById('li_calorie_result');
  li_result.hidden = false;
  li_tools_render_chart();
}

function li_tools_bind_calorie() {
  const li_form = document.getElementById('li_calorie_form');
  const li_age = document.getElementById('li_calorie_age');
  const li_height = document.getElementById('li_calorie_height');
  const li_weight = document.getElementById('li_calorie_weight');
  const li_age_error = document.getElementById('li_calorie_age_err');
  const li_height_error = document.getElementById('li_calorie_height_err');
  const li_weight_error = document.getElementById('li_calorie_weight_err');

  li_tools_clear_field_error(li_age, li_age_error);
  li_tools_clear_field_error(li_height, li_height_error);
  li_tools_clear_field_error(li_weight, li_weight_error);

  li_form.addEventListener('submit', (li_event) => {
    li_event.preventDefault();

    const li_age_value = li_tools_validate_number(li_age, li_age_error, 10, 90, '年龄');
    const li_height_value = li_tools_validate_number(li_height, li_height_error, 120, 230, '身高');
    const li_weight_value = li_tools_validate_number(li_weight, li_weight_error, 30, 250, '体重');
    if (li_age_value === null || li_height_value === null || li_weight_value === null) {
      return;
    }

    const li_gender = document.getElementById('li_calorie_gender').value;
    const li_activity = document.getElementById('li_calorie_activity').value;
    const li_goal = document.getElementById('li_calorie_goal').value;

    const li_bmr = li_algo.li_calc_bmr(li_gender, li_weight_value, li_height_value, li_age_value);
    const li_tdee = li_algo.li_calc_tdee(li_bmr, li_activity);
    const li_intake = li_algo.li_calc_intake(li_tdee, li_goal);

    li_tools_state.li_calorie = {
      li_time: new Date().toISOString(),
      li_gender,
      li_age: li_age_value,
      li_height: li_height_value,
      li_weight: li_weight_value,
      li_activity: Number(li_activity),
      li_goal,
      li_bmr,
      li_tdee,
      li_intake
    };

    console.log('[li_tools] 热量计算结果', li_tools_state.li_calorie);
    li_tools_render_calorie(li_tools_state.li_calorie);
    li_toast('热量计算完成', 'success');
  });

  document.getElementById('li_save_tdee').addEventListener('click', () => {
    if (!li_tools_state.li_calorie) {
      li_toast('请先完成一次计算', 'error');
      return;
    }
    const li_ok = li_tools_push_history('li_tdee_history', li_tools_state.li_calorie);
    li_toast(li_ok ? '结果已保存到本地' : '保存失败，本地存储空间不足', li_ok ? 'success' : 'error');
  });
}

/* ============================================================
 * 六、计划生成
 * ============================================================ */
function li_tools_render_plan(li_snapshot) {
  const li_plan = li_snapshot.li_plan;
  const li_meta = document.getElementById('li_plan_meta');
  const li_days_box = document.getElementById('li_plan_days');

  li_meta.innerHTML = [
    `<span class="li_tag">${li_escape_html(LI_TOOLS_GOAL_LABEL[li_snapshot.li_goal])}</span>`,
    `<span class="li_tag li_tag_cyan">${li_escape_html(LI_TOOLS_LEVEL_LABEL[li_snapshot.li_level])}</span>`,
    `<span class="li_tag li_tag_gray">每周 ${li_snapshot.li_days_per_week} 天</span>`,
    `<span class="li_tag li_tag_gray">${li_escape_html(li_snapshot.li_equipment.join(' + '))}</span>`,
    `<span class="li_tag li_tag_gray">${li_escape_html(li_plan.li_split)}</span>`,
    `<span class="li_tag li_tag_gray">${li_escape_html(li_plan.li_reps)} / 休息 ${li_escape_html(li_plan.li_rest)}</span>`
  ].join('');

  if (!li_plan.li_days.length || !li_plan.li_days.some((li_day) => li_day.li_exercises.length)) {
    li_render_empty(li_days_box, '没有找到符合筛选条件的动作，试试放宽经验或器材');
    return;
  }

  li_days_box.innerHTML = li_plan.li_days.map((li_day) => `
    <article class="li_tools_day">
      <div class="li_tools_day_head">
        <strong>${li_escape_html(li_day.li_day)}</strong>
        <span class="li_tag">${li_escape_html(li_day.li_focus)}</span>
      </div>
      ${li_day.li_exercises.map((li_exercise) => `
        <div class="li_tools_ex">
          <span class="li_tools_ex_name">
            ${li_escape_html(li_exercise.li_name)}
            <small>${li_escape_html(li_exercise.li_body_part)}</small>
          </span>
          <span class="li_tools_ex_set">
            ${li_exercise.li_sets} 组 × ${li_escape_html(li_exercise.li_reps)}
            <i>休息 ${li_escape_html(li_exercise.li_rest)}</i>
          </span>
        </div>`).join('')}
    </article>`).join('');
}

function li_tools_plan_text(li_snapshot) {
  const li_plan = li_snapshot.li_plan;
  const li_head = `力之云训练计划\n`
    + `目标：${LI_TOOLS_GOAL_LABEL[li_snapshot.li_goal]} | 经验：${LI_TOOLS_LEVEL_LABEL[li_snapshot.li_level]}`
    + ` | 每周 ${li_snapshot.li_days_per_week} 天 | 器材：${li_snapshot.li_equipment.join('、')}\n`
    + `分化：${li_plan.li_split} | ${li_plan.li_reps} | 组间休息 ${li_plan.li_rest}\n`;

  const li_body = li_plan.li_days.map((li_day) => {
    const li_lines = li_day.li_exercises.map((li_exercise) => (
      `- ${li_exercise.li_name}（${li_exercise.li_body_part}）${li_exercise.li_sets} 组 × ${li_exercise.li_reps}，休息 ${li_exercise.li_rest}`
    ));
    return `\n${li_day.li_day} · ${li_day.li_focus}\n${li_lines.join('\n')}`;
  }).join('\n');

  return `${li_head}${li_body}\n\n动作说明仅作参考，出现关节疼痛请停止训练。`;
}

async function li_tools_copy_text(li_text) {
  let li_ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(li_text);
      li_ok = true;
    }
  } catch (li_err) {
    console.error('[li_tools] 剪贴板写入失败，尝试降级方案', li_err);
  }

  if (!li_ok) {
    const li_area = document.createElement('textarea');
    li_area.value = li_text;
    li_area.setAttribute('readonly', '');
    li_area.style.position = 'fixed';
    li_area.style.top = '-1000px';
    li_area.style.opacity = '0';
    document.body.appendChild(li_area);
    li_area.select();
    try {
      li_ok = document.execCommand('copy');
    } catch (li_err) {
      console.error('[li_tools] 复制降级失败', li_err);
      li_ok = false;
    }
    li_area.remove();
  }

  li_toast(li_ok ? '计划已复制，可直接粘贴' : '复制失败，请手动选择文本', li_ok ? 'success' : 'error');
}

function li_tools_bind_plan() {
  const li_form = document.getElementById('li_plan_form');
  const li_submit = document.getElementById('li_plan_submit');
  const li_equipment_error = document.getElementById('li_plan_equipment_err');
  const li_boxes = Array.from(document.querySelectorAll('input[name="li_equipment"]'));

  li_boxes.forEach((li_box) => {
    li_box.addEventListener('change', () => li_equipment_error.classList.remove('li_show'));
  });

  li_form.addEventListener('submit', async (li_event) => {
    li_event.preventDefault();

    const li_equipment = li_boxes.filter((li_box) => li_box.checked).map((li_box) => li_box.value);
    if (!li_equipment.length) {
      li_equipment_error.classList.add('li_show');
      return;
    }
    li_equipment_error.classList.remove('li_show');

    const li_goal = document.getElementById('li_plan_goal').value;
    const li_level = document.getElementById('li_plan_level').value;
    const li_days_per_week = Number(document.getElementById('li_plan_days').value);

    li_submit.disabled = true;
    li_submit.textContent = '生成中...';

    try {
      const li_data = await li_request('/exercises');
      console.log('[li_tools] 动作库返回', li_data);

      const li_exercises = li_data && Array.isArray(li_data.li_list) ? li_data.li_list : [];
      if (!li_exercises.length) {
        li_toast('动作库暂无数据', 'error');
        return;
      }

      const li_plan = li_algo.li_generate_plan({
        goal: li_goal,
        level: li_level,
        daysPerWeek: li_days_per_week,
        equipment: li_equipment,
        exercises: li_exercises
      });
      console.log('[li_tools] 计划生成结果', li_plan);

      li_tools_state.li_plan = {
        li_time: new Date().toISOString(),
        li_goal,
        li_level,
        li_days_per_week,
        li_equipment,
        li_plan
      };

      li_tools_render_plan(li_tools_state.li_plan);
      document.getElementById('li_plan_result').hidden = false;

      if (!li_plan.li_days.some((li_day) => li_day.li_exercises.length)) {
        li_toast('没有符合当前经验与器材的动作', 'error');
      } else {
        li_toast('计划已生成', 'success');
      }
    } catch (li_err) {
      console.error('[li_tools] 计划生成失败', li_err);
      li_toast('计划生成失败，请确认后端服务是否启动', 'error');
    } finally {
      li_submit.disabled = false;
      li_submit.textContent = '生成一周计划';
    }
  });

  document.getElementById('li_save_plan').addEventListener('click', () => {
    if (!li_tools_state.li_plan) {
      li_toast('请先生成一份计划', 'error');
      return;
    }
    const li_ok = li_tools_push_history('li_plan_history', li_tools_state.li_plan);
    li_toast(li_ok ? '计划已保存到本地' : '保存失败，本地存储空间不足', li_ok ? 'success' : 'error');
  });

  document.getElementById('li_copy_plan').addEventListener('click', () => {
    if (!li_tools_state.li_plan) {
      li_toast('请先生成一份计划', 'error');
      return;
    }
    li_tools_copy_text(li_tools_plan_text(li_tools_state.li_plan));
  });

  document.getElementById('li_ai_plan').addEventListener('click', () => {
    if (!li_tools_state.li_plan) {
      li_toast('请先生成一份计划', 'error');
      return;
    }
    li_tools_open_ai_drawer();
  });
}

/* ============================================================
 * 七、AI 解读抽屉
 * ============================================================ */
function li_tools_append_ai_msg(li_text, li_is_system) {
  const li_log = document.getElementById('li_ai_log');
  const li_item = document.createElement('div');
  li_item.className = li_is_system ? 'li_ai_msg li_ai_msg_sys' : 'li_ai_msg';
  li_item.textContent = li_text;
  li_log.appendChild(li_item);
  li_item.scrollIntoView({ block: 'nearest' });
  return li_item;
}

function li_tools_open_ai_drawer() {
  const li_snapshot = li_tools_state.li_plan;
  const li_summary = document.getElementById('li_ai_summary');
  if (li_snapshot) {
    li_summary.innerHTML = [
      `<span class="li_tag">${li_escape_html(LI_TOOLS_GOAL_LABEL[li_snapshot.li_goal])}</span>`,
      `<span class="li_tag li_tag_cyan">${li_escape_html(LI_TOOLS_LEVEL_LABEL[li_snapshot.li_level])}</span>`,
      `<span class="li_tag li_tag_gray">每周 ${li_snapshot.li_days_per_week} 天</span>`,
      `<span class="li_tag li_tag_gray">${li_escape_html(li_snapshot.li_equipment.join(' + '))}</span>`
    ].join('');
  }

  const li_drawer = document.getElementById('li_ai_drawer');
  li_drawer.setAttribute('aria-hidden', 'false');
  li_open_drawer(li_drawer);
}

function li_tools_bind_ai() {
  document.getElementById('li_ai_close').addEventListener('click', () => {
    li_close_drawer('#li_ai_drawer');
    document.getElementById('li_ai_drawer').setAttribute('aria-hidden', 'true');
  });

  document.getElementById('li_ai_send').addEventListener('click', async () => {
    const li_snapshot = li_tools_state.li_plan;
    if (!li_snapshot) {
      li_toast('请先生成一份计划', 'error');
      return;
    }

    const li_input = document.getElementById('li_ai_question');
    const li_send = document.getElementById('li_ai_send');
    const li_question = li_input.value.trim();
    if (!li_question) {
      li_toast('先输入你想了解的问题', 'error');
      return;
    }
    if (li_send.disabled) return;

    li_tools_append_ai_msg(`我：${li_question}`);
    li_input.value = '';
    li_send.disabled = true;
    const li_pending = li_tools_append_ai_msg('AI 正在解读…', true);

    try {
      const li_context_title = `${LI_TOOLS_GOAL_LABEL[li_snapshot.li_goal] || '训练计划'} · `
        + `${LI_TOOLS_LEVEL_LABEL[li_snapshot.li_level] || '入门'} · 每周 ${li_snapshot.li_days_per_week} 天`;
      const li_context = JSON.stringify(li_snapshot.li_plan).slice(0, 1500);

      const li_data = await li_request('/llm/ask', {
        method: 'POST',
        body: {
          li_scene: 'plan',
          li_context_title: li_context_title.slice(0, 120),
          li_context,
          li_question
        }
      });

      const li_answer = li_data && li_data.li_answer ? String(li_data.li_answer) : '';
      console.log('[li_tools] AI 解读返回', li_data);
      if (!li_answer.trim()) throw new Error('AI 返回内容为空');

      li_pending.textContent = li_answer;
    } catch (li_err) {
      console.error('[li_tools] AI 解读失败', li_err);
      li_pending.textContent = 'AI 助手暂时不可用，请稍后再试';
    } finally {
      li_send.disabled = false;
    }
  });
}

/* ============================================================
 * 八、初始化
 * ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  li_tools_init_tabs();
  li_tools_bind_calorie();
  li_tools_bind_plan();
  li_tools_bind_ai();

  window.addEventListener('resize', li_debounce(() => {
    if (li_tools_state.li_calorie) li_tools_draw_chart(1);
  }, 160));
});
