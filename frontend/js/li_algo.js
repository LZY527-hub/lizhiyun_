/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 训练工具算法库：BMR / TDEE / 建议摄入 / 每周计划生成
 * 全部为纯函数，不读写 DOM 与 localStorage，可在浏览器与 Node 中复用
 */
'use strict';

const LI_ALGO_DAY_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const LI_ALGO_DAY_LAYOUT = {
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 5],
  5: [0, 1, 2, 4, 5]
};
const LI_ALGO_UPPER_PARTS = ['胸部', '背部', '肩部', '手臂'];
const LI_ALGO_LOWER_PARTS = ['腿部', '臀部'];

/**
 * 目标归一化：兼容中文与英文写法
 */
function li_algo_normalize_goal(li_goal) {
  const li_text = String(li_goal == null ? '' : li_goal).trim();
  if (/减脂|减肥|loss|fatloss|cut/i.test(li_text)) return 'loss';
  if (/增肌|增重|gain|muscle|bulk/i.test(li_text)) return 'gain';
  return 'maintain';
}

/**
 * 训练经验归一化：新手 / 进阶 / 其他
 */
function li_algo_normalize_level(li_level) {
  const li_text = String(li_level == null ? '' : li_level).trim();
  if (/新手|入门|零基础|beginner/i.test(li_text)) return 'beginner';
  if (/进阶|有基础|intermediate|advanced/i.test(li_text)) return 'advanced';
  return 'all';
}

/**
 * 器材归一化：返回去重后的标记集合
 */
function li_algo_normalize_equipment(li_equipment) {
  const li_list = Array.isArray(li_equipment)
    ? li_equipment
    : String(li_equipment == null ? '' : li_equipment).split(/[,，、\s]+/);
  const li_set = [];
  li_list.forEach((li_item) => {
    const li_text = String(li_item == null ? '' : li_item).trim();
    if (!li_text) return;
    if (/健身房|gym|全部/i.test(li_text)) {
      if (!li_set.includes('gym')) li_set.push('gym');
    } else if (/哑铃|dumbbell/i.test(li_text)) {
      if (!li_set.includes('dumbbell')) li_set.push('dumbbell');
    } else if (/徒手|无器械|bodyweight/i.test(li_text)) {
      if (!li_set.includes('bodyweight')) li_set.push('bodyweight');
    }
  });
  return li_set;
}

/**
 * Mifflin-St Jeor 基础代谢率
 */
function li_calc_bmr(li_gender, li_weight, li_height, li_age) {
  const li_w = Number(li_weight);
  const li_h = Number(li_height);
  const li_a = Number(li_age);
  if (!Number.isFinite(li_w) || !Number.isFinite(li_h) || !Number.isFinite(li_a)) {
    return NaN;
  }
  const li_is_male = /男|male|m/i.test(String(li_gender == null ? '' : li_gender).trim());
  const li_base = 10 * li_w + 6.25 * li_h - 5 * li_a;
  return Math.round(li_base + (li_is_male ? 5 : -161));
}

/**
 * 每日总能量消耗
 */
function li_calc_tdee(li_bmr, li_activity_factor) {
  const li_bmr_value = Number(li_bmr);
  const li_factor = Number(li_activity_factor);
  if (!Number.isFinite(li_bmr_value) || !Number.isFinite(li_factor)) return NaN;
  return Math.round(li_bmr_value * li_factor);
}

/**
 * 按目标给出建议每日摄入区间（千卡）
 */
function li_calc_intake(li_tdee, li_goal) {
  const li_value = Number(li_tdee);
  if (!Number.isFinite(li_value)) {
    return { min: NaN, max: NaN, target: NaN };
  }
  const li_type = li_algo_normalize_goal(li_goal);
  if (li_type === 'loss') {
    return { min: Math.round(li_value - 500), max: Math.round(li_value - 300), target: Math.round(li_value - 400) };
  }
  if (li_type === 'gain') {
    return { min: Math.round(li_value + 200), max: Math.round(li_value + 400), target: Math.round(li_value + 300) };
  }
  return { min: Math.round(li_value - 100), max: Math.round(li_value + 100), target: Math.round(li_value) };
}

/**
 * 按动作主键做稳定排序，缺少主键时保持原顺序
 */
function li_algo_sort_exercises(li_list) {
  return li_list
    .map((li_item, li_index) => ({ li_item, li_index }))
    .sort((li_a, li_b) => {
      const li_id_a = Number(li_a.li_item.li_id);
      const li_id_b = Number(li_b.li_item.li_id);
      if (Number.isFinite(li_id_a) && Number.isFinite(li_id_b) && li_id_a !== li_id_b) {
        return li_id_a - li_id_b;
      }
      return li_a.li_index - li_b.li_index;
    })
    .map((li_row) => li_row.li_item);
}

/**
 * 训练部位是否适用于当天主题
 */
function li_algo_part_fits(li_part, li_focus) {
  const li_text = String(li_part == null ? '' : li_part).trim();
  if (li_focus === '上肢') {
    return LI_ALGO_UPPER_PARTS.includes(li_text) || li_text === '核心' || li_text === '全身';
  }
  if (li_focus === '下肢') {
    return LI_ALGO_LOWER_PARTS.includes(li_text) || li_text === '核心' || li_text === '全身';
  }
  return true;
}

/**
 * 按训练部位分组，保持稳定顺序
 */
function li_algo_group_by_part(li_list) {
  const li_groups = [];
  const li_map = {};
  li_list.forEach((li_item) => {
    const li_part = String(li_item.li_body_part == null ? '' : li_item.li_body_part);
    if (!li_map[li_part]) {
      li_map[li_part] = { li_part, li_items: [] };
      li_groups.push(li_map[li_part]);
    }
    li_map[li_part].li_items.push(li_item);
  });
  return li_groups.map((li_group) => li_group.li_items);
}

/**
 * 轮转分组后按轮次取动作，保证覆盖不同部位
 */
function li_algo_round_robin(li_groups, li_offset) {
  if (!li_groups.length) return [];
  const li_rotate = ((li_offset % li_groups.length) + li_groups.length) % li_groups.length;
  const li_ordered = li_groups.slice(li_rotate).concat(li_groups.slice(0, li_rotate));
  const li_max = li_ordered.reduce((li_max_value, li_group) => Math.max(li_max_value, li_group.length), 0);
  const li_sequence = [];
  for (let li_round = 0; li_round < li_max; li_round += 1) {
    li_ordered.forEach((li_group) => {
      if (li_group[li_round]) li_sequence.push(li_group[li_round]);
    });
  }
  return li_sequence;
}

function li_algo_same_ids(li_a, li_b) {
  if (!li_a || !li_b || li_a.length !== li_b.length) return false;
  return li_a.every((li_id, li_index) => String(li_id) === String(li_b[li_index]));
}

/**
 * 生成一周训练计划（确定性，不使用随机数）
 */
function li_generate_plan(li_options = {}) {
  const li_goal = li_algo_normalize_goal(li_options.goal);
  const li_level = li_algo_normalize_level(li_options.level);
  const li_days_count = Math.min(5, Math.max(2, Math.round(Number(li_options.daysPerWeek)) || 3));
  const li_equipment_set = li_algo_normalize_equipment(li_options.equipment);
  const li_source = Array.isArray(li_options.exercises) ? li_options.exercises : [];

  const li_rules = {
    loss: { li_reps: '12-15 次', li_rest: '45-60 秒' },
    gain: { li_reps: '8-12 次', li_rest: '60-90 秒' },
    maintain: { li_reps: '10-12 次', li_rest: '60 秒' }
  }[li_goal];

  const li_filtered = li_algo_sort_exercises(li_source).filter((li_item) => {
    const li_difficulty = String(li_item.li_difficulty == null ? '' : li_item.li_difficulty);
    if (li_level === 'beginner' && !/入门/.test(li_difficulty)) return false;
    if (li_level === 'advanced' && !/入门|进阶/.test(li_difficulty)) return false;

    if (!li_equipment_set.length || li_equipment_set.includes('gym')) return true;
    const li_equipment = String(li_item.li_equipment == null ? '' : li_item.li_equipment);
    if (li_equipment_set.includes('bodyweight') && li_equipment === '无器械') return true;
    if (li_equipment_set.includes('dumbbell') && li_equipment.includes('哑铃')) return true;
    return false;
  });

  const li_day_layout = LI_ALGO_DAY_LAYOUT[li_days_count] || LI_ALGO_DAY_LAYOUT[3];
  const li_split = li_days_count <= 3
    ? '全身训练'
    : (li_days_count === 5 ? '上肢 / 下肢 / 全身' : '上肢 / 下肢交替');

  const li_focus_list = li_days_count <= 3
    ? ['全身', '全身', '全身']
    : ['上肢', '下肢', '上肢', '下肢', '全身'];

  const li_days = [];
  let li_prev_ids = null;

  for (let li_index = 0; li_index < li_days_count; li_index += 1) {
    const li_focus = li_days_count <= 3 ? '全身' : li_focus_list[li_index];

    let li_pool = li_filtered.filter((li_item) => li_algo_part_fits(li_item.li_body_part, li_focus));
    if (li_pool.length < 4) {
      const li_rest = li_filtered.filter((li_item) => !li_pool.includes(li_item));
      li_pool = li_pool.concat(li_rest);
    }

    const li_sequence = li_algo_round_robin(li_algo_group_by_part(li_pool), li_index);
    const li_target_count = Math.min(4 + (li_index % 3), li_sequence.length);

    let li_start = 0;
    let li_picked = li_sequence.slice(li_start, li_start + li_target_count);
    while (
      li_prev_ids
      && li_algo_same_ids(li_picked.map((li_item) => li_item.li_id), li_prev_ids)
      && li_start + li_target_count < li_sequence.length
    ) {
      li_start += 1;
      li_picked = li_sequence.slice(li_start, li_start + li_target_count);
    }
    li_prev_ids = li_picked.map((li_item) => li_item.li_id);

    li_days.push({
      li_day: LI_ALGO_DAY_LABELS[li_day_layout[li_index]],
      li_focus,
      li_exercises: li_picked.map((li_item) => ({
        li_id: li_item.li_id,
        li_name: li_item.li_name,
        li_body_part: li_item.li_body_part,
        li_sets: 3,
        li_reps: li_rules.li_reps,
        li_rest: li_rules.li_rest
      }))
    });
  }

  return {
    li_split,
    li_reps: li_rules.li_reps,
    li_rest: li_rules.li_rest,
    li_days
  };
}

const LI_ALGO_API = {
  li_calc_bmr,
  li_calc_tdee,
  li_calc_intake,
  li_generate_plan
};

if (typeof window !== 'undefined') {
  window.li_algo = LI_ALGO_API;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = LI_ALGO_API;
}
