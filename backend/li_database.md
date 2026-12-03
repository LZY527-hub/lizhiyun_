# 数据库记录（li_database.md）

> 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
> 说明：本文件按执行顺序记录建库、建表与测试数据 SQL，仅凭本文件即可在新机器上完整重建数据库。
> 追加约定：每次建表、改表或插入数据后，在文末按时间追加 SQL，不覆盖已有内容。

## 2026-12-03 初始化数据库 li_fitness

```sql
-- 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-- 健身运动科普网站数据库初始化脚本
CREATE DATABASE IF NOT EXISTS li_fitness DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE li_fitness;

DROP TABLE IF EXISTS li_message;
DROP TABLE IF EXISTS li_plan;
DROP TABLE IF EXISTS li_exercise;
DROP TABLE IF EXISTS li_article;
DROP TABLE IF EXISTS li_category;

CREATE TABLE li_category (
  li_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  li_name VARCHAR(50) NOT NULL COMMENT '分类名称',
  li_slug VARCHAR(50) NOT NULL COMMENT '分类英文标识',
  li_description VARCHAR(200) NOT NULL DEFAULT '' COMMENT '分类简介',
  li_icon VARCHAR(30) NOT NULL DEFAULT '' COMMENT '图标标识',
  li_sort INT NOT NULL DEFAULT 0 COMMENT '排序值',
  li_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (li_id),
  UNIQUE KEY uk_li_slug (li_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科普文章分类表';

CREATE TABLE li_article (
  li_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '文章主键',
  li_category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  li_title VARCHAR(120) NOT NULL COMMENT '文章标题',
  li_summary VARCHAR(300) NOT NULL DEFAULT '' COMMENT '文章摘要',
  li_content TEXT NOT NULL COMMENT '文章正文，段落用换行分隔',
  li_author VARCHAR(30) NOT NULL DEFAULT '力之云编辑部' COMMENT '作者',
  li_read_count INT NOT NULL DEFAULT 0 COMMENT '阅读量',
  li_is_hot TINYINT NOT NULL DEFAULT 0 COMMENT '是否热门：1是 0否',
  li_publish_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  li_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (li_id),
  KEY idx_li_category (li_category_id),
  KEY idx_li_hot (li_is_hot)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='健身科普文章表';

CREATE TABLE li_exercise (
  li_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '动作主键',
  li_name VARCHAR(60) NOT NULL COMMENT '动作名称',
  li_body_part VARCHAR(30) NOT NULL COMMENT '训练部位',
  li_difficulty VARCHAR(20) NOT NULL COMMENT '难度',
  li_equipment VARCHAR(50) NOT NULL DEFAULT '无器械' COMMENT '所需器械',
  li_target VARCHAR(100) NOT NULL DEFAULT '' COMMENT '主要刺激肌群',
  li_steps TEXT NOT NULL COMMENT '动作步骤，步骤之间用换行分隔',
  li_tips TEXT NOT NULL COMMENT '常见错误与提示，条目之间用换行分隔',
  li_duration VARCHAR(20) NOT NULL DEFAULT '' COMMENT '建议时长或次数',
  li_calories VARCHAR(20) NOT NULL DEFAULT '' COMMENT '参考消耗',
  li_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (li_id),
  KEY idx_li_body_part (li_body_part)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='健身动作库表';

CREATE TABLE li_plan (
  li_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '计划主键',
  li_name VARCHAR(80) NOT NULL COMMENT '计划名称',
  li_goal VARCHAR(30) NOT NULL COMMENT '训练目标',
  li_level VARCHAR(20) NOT NULL COMMENT '适合人群',
  li_weeks INT NOT NULL DEFAULT 4 COMMENT '周期（周）',
  li_days_per_week INT NOT NULL DEFAULT 3 COMMENT '每周训练天数',
  li_duration_min INT NOT NULL DEFAULT 40 COMMENT '单次时长（分钟）',
  li_description TEXT NOT NULL COMMENT '计划说明',
  li_schedule TEXT NOT NULL COMMENT '每周安排，每天一行',
  li_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (li_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='训练计划表';

CREATE TABLE li_message (
  li_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '留言主键',
  li_name VARCHAR(30) NOT NULL COMMENT '留言人昵称',
  li_contact VARCHAR(60) NOT NULL DEFAULT '' COMMENT '联系方式',
  li_content VARCHAR(500) NOT NULL COMMENT '留言内容',
  li_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '留言时间',
  PRIMARY KEY (li_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='留言反馈表';

INSERT INTO li_category (li_id, li_name, li_slug, li_description, li_icon, li_sort) VALUES
(1, '新手入门', 'starter', '从零开始建立运动习惯，掌握最基础的动作模式', 'seed', 1),
(2, '力量训练', 'strength', '用渐进超负荷提升肌肉力量与围度', 'dumbbell', 2),
(3, '减脂塑形', 'fatloss', '有氧、力量与饮食协同的热量管理方案', 'flame', 3),
(4, '拉伸放松', 'stretch', '提升柔韧性，缓解久坐带来的肌肉紧张', 'stretch', 4),
(5, '运动营养', 'nutrition', '训练前后怎么吃，蛋白质与碳水如何搭配', 'bowl', 5),
(6, '运动康复', 'recovery', '常见运动损伤的预防、识别与恢复训练', 'heart', 6),
(7, '有氧耐力', 'cardio', '提升心肺功能，让日常活动更轻松', 'run', 7),
(8, '女性健身', 'female', '结合生理周期的女性力量与塑形训练', 'flower', 8);

INSERT INTO li_article (li_id, li_category_id, li_title, li_summary, li_content, li_author, li_read_count, li_is_hot, li_publish_time) VALUES
(1, 1, '第一次进健身房，先练什么？', '新手最容易犯的错误是一上来就练器械，其实先建立动作模式比加重量更重要。',
'很多人办卡后的第一周就把所有器械摸了一遍，结果第二周浑身酸痛、第三周就不再出现。新手阶段真正需要解决的是动作质量，而不是重量。\n第一步：从自重动作开始。深蹲、俯卧撑、臀桥、平板支撑这四个动作覆盖了蹲、推、伸髋和核心稳定四种基本模式，先把它们做标准，再考虑上器械。\n第二步：固定训练频率。每周三次、每次三十分钟，比偶尔一次练两小时更有效。身体适应靠的是重复刺激，而不是单次强度。\n第三步：记录训练。把每个动作的次数和感受写下来，两周后回看，你会发现自己进步得比想象中快。\n最后提醒：前两周的酸痛属于正常现象，但如果出现关节刺痛、夜间疼痛加重，应立即停止并咨询专业人士。',
'力之云编辑部', 1286, 1, '2026-09-02 09:30:00'),
(2, 2, '渐进超负荷：增肌真正的底层逻辑', '肌肉不会因为出汗而生长，它只会因为被要求做更难的事而生长。',
'渐进超负荷指的是让身体持续面对略高于当前适应水平的刺激。它不等于每次都加重量，也可以通过增加次数、组数、缩短组间休息、放慢离心速度来实现。\n对新手来说，最实用的方式是双重渐进：先在固定重量下把目标次数做满，例如三组每组八次；等三组都能完成十二次时，再把重量提高百分之五到百分之十，次数回落到八次。\n增肌的另一个关键是接近力竭。每组最后两三次应该有明显吃力感，但仍能保持动作标准。如果做完还能轻松聊天，说明刺激不足。\n恢复同样属于训练的一部分。同一肌群建议间隔四十八小时再练，睡眠少于六小时会显著削弱肌肉合成。',
'陈教练', 2143, 1, '2026-09-08 14:10:00'),
(3, 3, '减脂期为什么要吃够蛋白质', '热量缺口决定体重下降，蛋白质决定掉的是脂肪还是肌肉。',
'减脂的本质是制造热量缺口，但缺口之下身体会同时分解脂肪和肌肉。蛋白质的作用是尽可能保住肌肉，让体重下降更多来自脂肪。\n普通久坐人群每天每公斤体重摄入一点二克蛋白质即可，规律力量训练者建议提高到一点六到二点零克。以六十公斤为例，每天大约需要一百克蛋白质，相当于三个鸡蛋、三百克鸡胸肉和一杯牛奶。\n把蛋白质平均分配到三餐比集中在晚餐更好，每餐二十五到四十克是比较理想的区间。\n需要注意的是，蛋白质不是越多越好。长期超过每公斤三克会增加肾脏负担，也会挤占碳水和蔬菜的空间。',
'营养师小林', 1876, 1, '2026-09-15 10:05:00'),
(4, 4, '久坐人群的十分钟肩颈放松', '肩颈僵硬不是揉一揉就能解决，先把胸椎和肩胛骨的活动度找回来。',
'长时间伏案会让胸椎变僵、肩胛骨前倾，头也随之向前探。单纯按摩只能短暂缓解，真正的解决办法是恢复活动度并强化背部。\n动作一：胸椎旋转。侧卧屈膝，双臂前平举，上方手臂缓慢向后打开，跟随呼吸停留三秒，每侧八次。\n动作二：墙面天使。背靠墙站立，后脑、上背和臀部贴墙，双臂沿墙面缓慢上滑再下放，做十次。\n动作三：俯身 Y 字伸展。俯身收腹，双臂呈 Y 字抬起，肩胛骨向下向后收紧，停留两秒，做十二次。\n建议每工作一小时起身活动三分钟，把放松动作拆散到一天中，比一次性做半小时更有效。',
'康复师阿哲', 1532, 0, '2026-09-21 16:40:00'),
(5, 5, '训练前到底要不要空腹', '空腹训练不一定更燃脂，但确实会影响你的训练表现。',
'空腹训练时身体更多依赖脂肪供能，这个说法本身没错，但全天脂肪氧化量并不会因此显著增加。决定减脂效果的仍然是二十四小时的总热量平衡。\n真正需要担心的是表现下降。力量训练和间歇训练强度较高，空腹容易出现头晕、力量不足，反而完不成计划。\n比较稳妥的做法是训练前一到两小时吃一份易消化的碳水加少量蛋白质，例如一根香蕉配一杯酸奶，或者两片全麦面包配一个鸡蛋。\n如果只能空腹训练，建议把强度降低，并在训练后尽快补充蛋白质和碳水，避免肌肉分解。',
'营养师小林', 1445, 0, '2026-09-27 08:20:00'),
(6, 6, '跑步膝疼，先别急着停跑', '髂胫束综合征和髌股疼痛是跑者最常见的两类膝痛，处理思路并不相同。',
'膝外侧疼痛多在跑到一定距离后出现，常见于髂胫束摩擦；膝盖正前方、上下楼梯时加重的疼痛，多与髌股关节压力有关。\n两者的共同诱因是训练量增长过快。每周跑量增幅控制在百分之十以内，是公认比较安全的经验值。\n处理上，先减少跑量而不是完全停跑，同时加强臀中肌和股四头肌。侧卧抬腿、蚌式开合、靠墙静蹲都是门槛低、效果稳定的动作。\n如果疼痛持续超过两周、出现肿胀或关节卡顿，应尽快就医，不要自行贴膏药硬扛。',
'康复师阿哲', 1104, 0, '2026-10-06 11:15:00'),
(7, 7, '心率区间：有氧训练的方向盘', '同样跑三十分钟，心率不同，训练效果可能完全相反。',
'最大心率可以用二百二十减年龄粗略估算。把最大心率分成五个区间，可以更清晰地安排训练。\n一区为百分之五十到六十，适合热身与恢复；二区为百分之六十到七十，是提升有氧基础的主力区间，能连续对话但略显吃力；三区为百分之七十到八十，接近乳酸阈值，适合节奏跑；四区以上进入无氧区间，只适合短时间间歇。\n减脂人群最容易被忽视的是二区。它强度不高，却能显著提升脂肪氧化能力和心肺耐力，建议每周安排两到三次、每次三十到四十五分钟。\n没有心率表也没关系，用说话测试判断：能完整说句子属于二区，只能说短句属于三区。',
'跑步教练老周', 1688, 1, '2026-10-12 07:45:00'),
(8, 8, '女性力量训练会变壮吗', '睾酮水平决定了女性很难练出夸张的肌肉围度，力量训练带来的是线条与代谢。',
'女性静息睾酮水平大约只有男性的十分之一到二十分之一，即使认真训练，肌肉增长的速度也远低于男性。所谓练几天就变壮，多数是肌肉充血和水肿造成的错觉。\n规律力量训练对女性的价值很明确：提高基础代谢、改善胰岛素敏感性、增加骨密度，并让腰臀比例更接近理想状态。\n训练安排上，不必回避大重量。八到十二次的中等次数配合复合动作，既能刺激肌肉，也不会让围度失控。\n生理期不是绝对禁区。如果经期反应轻微，可以降低强度继续训练；如果痛经明显，改为散步和拉伸即可。',
'女性训练教练小雅', 2350, 1, '2026-10-19 19:30:00'),
(9, 2, '深蹲膝盖能不能超过脚尖', '这是一个被误解了很多年的问题，答案取决于你的踝关节活动度和动作目的。',
'膝盖超过脚尖并不是错误，而是人体自然的下蹲方式。限制膝盖前移会让髋部过度后移，反而增加下背压力。\n真正需要关注的是膝盖是否与脚尖方向一致。下蹲时膝盖内扣，才是导致膝关节疼痛的高风险因素。\n如果你的踝关节背屈受限，脚跟容易离地，可以先做小腿拉伸，或在脚跟下垫一块薄杠铃片，逐步改善活动度。\n对普通健身者来说，蹲到大腿接近平行地面、全程保持脊柱中立，比纠结膝盖位置更有意义。',
'陈教练', 1962, 0, '2026-10-25 13:05:00'),
(10, 5, '运动后三十分钟是黄金窗口吗', '窗口期确实存在，但没有传说中那么短，全天蛋白质总量更重要。',
'运动后肌肉对营养的敏感性会提高，这个状态可以持续数小时，而不是只有三十分钟。因此不必在训练结束后立刻冲进更衣室喝蛋白粉。\n如果你的上一餐距离训练超过四小时，建议训练后一到两小时内补充二十到四十克蛋白质，并搭配适量碳水帮助恢复。\n如果训练前刚吃过正餐，按正常节奏吃下一餐即可，额外补充并不会带来更多收益。\n记住优先级：全天总热量和总蛋白质大于进食时机，进食时机大于补剂品牌。',
'营养师小林', 1320, 0, '2026-11-01 09:00:00');

INSERT INTO li_exercise (li_id, li_name, li_body_part, li_difficulty, li_equipment, li_target, li_steps, li_tips, li_duration, li_calories) VALUES
(1, '徒手深蹲', '腿部', '入门', '无器械', '股四头肌、臀大肌、核心', '双脚与肩同宽站立，脚尖微微外展。\n吸气，屈髋屈膝下蹲，臀部向后向下坐。\n下蹲至大腿接近平行地面，膝盖与脚尖方向一致。\n呼气，脚跟发力站起，顶端收紧臀部。', '不要弓背或塌腰，全程保持脊柱中立。\n膝盖内扣时，先降低下蹲幅度并加强臀中肌。\n脚跟离地说明踝关节活动度不足，可先做小腿拉伸。', '3 组 × 15 次', '约 6 千卡/分钟'),
(2, '杠铃卧推', '胸部', '进阶', '杠铃、卧推凳', '胸大肌、三角肌前束、肱三头肌', '平躺于卧推凳，双眼位于杠铃正下方。\n肩胛骨后缩下沉，双脚踩实地面。\n握距略宽于肩，出杠后控制下放至胸部中下沿。\n触及胸部后垂直推起，肘部不要完全锁死。', '避免肩膀前送，肩胛始终贴紧凳面。\n下放时前臂保持垂直地面。\n大重量训练务必使用保护架或请人保护。', '4 组 × 8 次', '约 5 千卡/分钟'),
(3, '罗马尼亚硬拉', '腿部', '进阶', '杠铃或哑铃', '腘绳肌、臀大肌、竖脊肌', '双手握杠站立，双脚与髋同宽。\n保持膝盖微屈，髋部向后推，杠铃贴腿下放。\n感受大腿后侧拉伸，下放至小腿中段。\n臀部发力向前顶髋，回到起始位置。', '全程保持背部平直，不要圆背。\n下放深度以腰背不失去中立为限。\n先掌握髋铰链动作，再增加重量。', '4 组 × 10 次', '约 7 千卡/分钟'),
(4, '引体向上', '背部', '高阶', '单杠', '背阔肌、大圆肌、肱二头肌', '双手正握单杠，握距略宽于肩。\n肩胛骨先下沉，想象把杠拉向胸口。\n拉起至下巴超过单杠，停顿一秒。\n控制下放至手臂接近伸直。', '避免耸肩借力，先启动肩胛。\n力量不足可使用弹力带辅助或做离心下放。\n不要甩动身体，保持核心收紧。', '4 组 × 6 次', '约 8 千卡/分钟'),
(5, '标准俯卧撑', '胸部', '入门', '无器械', '胸大肌、肱三头肌、核心', '双手撑地略宽于肩，身体呈一条直线。\n收紧核心与臀部，肘部弯曲下放。\n胸部接近地面，肘部与躯干约成四十五度。\n推起还原，肩胛保持稳定。', '不要塌腰或撅臀。\n手腕不适可改用俯卧撑架。\n力量不足可先从跪姿或上斜俯卧撑开始。', '3 组 × 12 次', '约 7 千卡/分钟'),
(6, '平板支撑', '核心', '入门', '无器械', '腹横肌、腹直肌、竖脊肌', '俯卧，前臂撑地，肘部位于肩膀正下方。\n脚尖着地，身体从头到脚呈直线。\n收紧腹部与臀部，保持均匀呼吸。\n坚持到动作变形前结束。', '不要憋气，也不要塌腰。\n臀部抬高会降低训练效果。\n腰部不适时立即停止，改为跪姿支撑。', '3 组 × 45 秒', '约 4 千卡/分钟'),
(7, '交替弓步蹲', '腿部', '入门', '无器械', '股四头肌、臀大肌、核心', '站姿，双脚与髋同宽。\n向前迈一大步，屈膝下蹲至后膝接近地面。\n前脚掌与脚跟同时发力站起。\n换另一侧重复。', '前膝不要内扣，保持与脚尖同向。\n躯干保持直立，避免前倾过多。\n平衡不稳可扶墙完成。', '3 组 × 每侧 12 次', '约 6 千卡/分钟'),
(8, '单臂哑铃划船', '背部', '进阶', '哑铃、长凳', '背阔肌、斜方肌中下部、肱二头肌', '单手与单膝支撑于长凳，背部平直。\n另一手持哑铃自然下垂。\n肩胛后缩，肘部贴近身体向上拉。\n顶端停顿一秒，缓慢下放。', '不要旋转躯干借力。\n拉起时想象肘部向后裤袋移动。\n避免耸肩。', '4 组 × 每侧 10 次', '约 5 千卡/分钟'),
(9, '臀桥', '臀部', '入门', '无器械', '臀大肌、腘绳肌、核心', '仰卧屈膝，双脚踩地与髋同宽。\n呼气，臀部发力将髋部抬起。\n肩、髋、膝呈一条直线，顶端收紧臀部两秒。\n缓慢下放，不完全落地。', '避免用腰部代偿顶起。\n膝盖不要向外分开过多。\n进阶可做单腿臀桥。', '4 组 × 15 次', '约 4 千卡/分钟'),
(10, '开合跳', '全身', '入门', '无器械', '心肺、肩部、腿部', '双脚并拢站立，双手自然下垂。\n跳起同时双脚向外分开，双手上举过头。\n再次跳起回到起始姿势。\n保持节奏连续进行。', '落地时屈膝缓冲，减少膝踝冲击。\n膝踝有伤可用原地踏步替代。\n保持呼吸节奏，不要憋气。', '4 组 × 40 秒', '约 10 千卡/分钟');

INSERT INTO li_plan (li_id, li_name, li_goal, li_level, li_weeks, li_days_per_week, li_duration_min, li_description, li_schedule) VALUES
(1, '新手四周适应计划', '建立习惯', '零基础', 4, 3, 35, '从自重动作开始，重点建立正确的动作模式与规律训练习惯，不追求重量。', '周一：深蹲 3 组 + 俯卧撑 3 组 + 平板支撑 3 组\n周三：臀桥 4 组 + 弓步蹲 3 组 + 开合跳 4 组\n周五：全身循环，每个动作 2 轮，组间休息 90 秒\n其余时间：快走 20 分钟'),
(2, '减脂 HIIT 四周计划', '减脂', '有基础', 4, 4, 30, '高强度间歇与力量训练结合，在控制总热量的前提下提高能量消耗。', '周一：开合跳、深蹲跳、登山跑循环 5 轮\n周二：上肢力量 30 分钟\n周四：间歇跑 20 分钟 + 核心训练\n周六：全身循环 6 轮\n每次训练后拉伸 8 分钟'),
(3, '增肌上下肢分化计划', '增肌', '进阶', 8, 4, 60, '上下肢分化训练，每周四练，用复合动作配合渐进超负荷提升肌肉围度。', '周一：上肢推（卧推、肩推、臂屈伸）\n周二：下肢（深蹲、硬拉、弓步蹲）\n周四：上肢拉（引体、划船、弯举）\n周六：下肢（前蹲、臀桥、提踵）'),
(4, '居家无器械计划', '塑形', '零基础', 4, 5, 25, '不需要任何器械，利用自重完成全身训练，适合居家与出差场景。', '周一：深蹲 + 俯卧撑 + 平板支撑\n周二：臀桥 + 弓步蹲 + 开合跳\n周三：主动恢复，拉伸 20 分钟\n周四：核心循环 4 轮\n周五：全身循环 5 轮'),
(5, '办公族肩颈改善计划', '康复', '零基础', 4, 5, 15, '针对久坐人群的肩颈僵硬与圆肩问题，以活动度训练和背部激活为主。', '每日：胸椎旋转 8 次/侧 + 墙面天使 10 次\n周一三五：俯身 Y 字伸展 3 组 + 弹力带划船 3 组\n周二四：肩颈拉伸 10 分钟\n每小时起身活动 3 分钟'),
(6, '5 公里跑步入门计划', '耐力', '零基础', 6, 3, 40, '用走跑结合的方式逐步建立跑步能力，避免初期跑量过大导致损伤。', '第一至二周：跑 1 分钟走 2 分钟，重复 8 次\n第三至四周：跑 3 分钟走 1 分钟，重复 6 次\n第五周：连续慢跑 20 分钟\n第六周：尝试完成 5 公里'),
(7, '女性翘臀塑形计划', '塑形', '有基础', 6, 3, 40, '以臀部激活和髋主导动作为核心，兼顾腿部线条与核心稳定。', '周一：臀桥 4 组 + 罗马尼亚硬拉 4 组 + 侧卧抬腿 3 组\n周三：弓步蹲 4 组 + 单腿臀桥 3 组 + 核心训练\n周五：深蹲 4 组 + 蚌式开合 3 组 + 拉伸 10 分钟'),
(8, '核心强化 14 天计划', '塑形', '入门', 2, 5, 20, '用两周时间系统强化腹部与下背，改善体态并提升其他动作的稳定性。', '第 1-7 天：平板支撑 3 组 + 死虫式 3 组 + 臀桥 3 组\n第 8-14 天：侧平板 3 组 + 登山跑 4 组 + 鸟狗式 3 组\n每天训练后拉伸腰背 5 分钟');

INSERT INTO li_message (li_id, li_name, li_contact, li_content, li_created_at) VALUES
(1, '小陈', 'chen@example.com', '看完新手计划终于知道该从哪开始了，之前一直不敢碰深蹲。', '2026-10-02 10:12:00'),
(2, '阿May', 'may@example.com', '请问减脂期晚上训练完还需要加餐吗？', '2026-10-05 21:30:00'),
(3, '跑步的老王', 'wang@example.com', '心率区间那篇很有用，按二区跑了一个月，配速提升明显。', '2026-10-09 07:55:00'),
(4, 'Lily', '', '希望多出一些女性生理期的训练安排。', '2026-10-14 15:20:00'),
(5, '健身房新人', 'newbie@example.com', '卧推总是肩膀疼，是不是肩胛没有收紧？', '2026-10-18 19:05:00'),
(6, '康复中的张先生', 'zhang@example.com', '膝盖疼了两个月，按文章建议加强臀中肌后好多了。', '2026-10-23 12:40:00'),
(7, '大学生小周', 'zhou@example.com', '宿舍没有器械，居家计划非常合适，已经坚持两周。', '2026-10-29 22:10:00'),
(8, '雨桐', 'yutong@example.com', '建议增加训练动作的视频演示，文字看不太懂发力顺序。', '2026-11-02 09:35:00');

```

## 2026-12-03 扩展用户与收藏、LLM 日志表

> 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
> 说明：新增 li_user（用户）、li_favorite（用户收藏）、li_llm_log（LLM 问答日志）三张表，不改动已有 5 张表。
> 密码使用 bcryptjs 生成哈希（saltRounds=10），以下哈希对应明文测试密码 `lzy123456`。

```sql
-- 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-- 扩展表：用户、收藏、LLM 问答日志（健身运动科普网站三级项目）
USE li_fitness;

DROP TABLE IF EXISTS li_llm_log;
DROP TABLE IF EXISTS li_favorite;
DROP TABLE IF EXISTS li_user;

CREATE TABLE li_user (
  li_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  li_username VARCHAR(30) NOT NULL COMMENT '登录名',
  li_password VARCHAR(100) NOT NULL COMMENT '密码（bcrypt 哈希）',
  li_nickname VARCHAR(30) NOT NULL COMMENT '昵称',
  li_avatar VARCHAR(120) NOT NULL DEFAULT '' COMMENT '头像地址',
  li_email VARCHAR(80) NOT NULL DEFAULT '' COMMENT '邮箱',
  li_role ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色：admin 管理员 user 普通用户',
  li_status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 正常 0 禁用',
  li_last_login DATETIME NULL COMMENT '最后登录时间',
  li_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (li_id),
  UNIQUE KEY uk_li_username (li_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

CREATE TABLE li_favorite (
  li_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  li_user_id INT UNSIGNED NOT NULL COMMENT '用户 id',
  li_target_type ENUM('article','exercise') NOT NULL COMMENT '收藏目标类型：article 文章 exercise 动作',
  li_target_id INT UNSIGNED NOT NULL COMMENT '目标 id',
  li_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (li_id),
  UNIQUE KEY uk_li_user_target (li_user_id, li_target_type, li_target_id),
  KEY idx_li_user (li_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户收藏表';

CREATE TABLE li_llm_log (
  li_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '日志主键',
  li_user_id INT UNSIGNED NULL COMMENT '提问用户 id，未登录为空',
  li_scene VARCHAR(30) NOT NULL COMMENT '场景：article/exercise/plan',
  li_context_title VARCHAR(120) NOT NULL DEFAULT '' COMMENT '上下文标题',
  li_question VARCHAR(500) NOT NULL COMMENT '用户问题',
  li_answer TEXT NOT NULL COMMENT '模型回答',
  li_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '提问时间',
  PRIMARY KEY (li_id),
  KEY idx_li_created (li_created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='LLM 问答日志表';

INSERT INTO li_user (li_id, li_username, li_password, li_nickname, li_avatar, li_email, li_role, li_status, li_last_login, li_created_at) VALUES
(1, 'li_admin', '$2b$10$yv7UchF/71TemSSSJYHP4.xSw.qsc012Qv3nGuPfmkQ1.0nM3WPPS', '力之云管理员', '', 'admin@lizhiyun.cn', 'admin', 1, '2026-12-03 09:12:00', '2026-09-01 10:00:00'),
(2, 'lin_xia', '$2b$10$yv7UchF/71TemSSSJYHP4.xSw.qsc012Qv3nGuPfmkQ1.0nM3WPPS', '林夏', '', 'linxia@example.com', 'user', 1, '2026-12-02 21:35:00', '2026-09-05 14:20:00'),
(3, 'wang_yu', '$2b$10$yv7UchF/71TemSSSJYHP4.xSw.qsc012Qv3nGuPfmkQ1.0nM3WPPS', '王宇', '', 'wangyu@example.com', 'user', 1, '2026-12-01 07:48:00', '2026-09-12 19:10:00'),
(4, 'chen_mo', '$2b$10$yv7UchF/71TemSSSJYHP4.xSw.qsc012Qv3nGuPfmkQ1.0nM3WPPS', '陈默', '', 'chenmo@example.com', 'user', 1, '2026-11-30 12:26:00', '2026-09-20 08:45:00'),
(5, 'zhao_lan', '$2b$10$yv7UchF/71TemSSSJYHP4.xSw.qsc012Qv3nGuPfmkQ1.0nM3WPPS', '赵岚', '', 'zhaolan@example.com', 'user', 1, '2026-11-29 20:03:00', '2026-10-02 21:15:00'),
(6, 'liu_qi', '$2b$10$yv7UchF/71TemSSSJYHP4.xSw.qsc012Qv3nGuPfmkQ1.0nM3WPPS', '刘琦', '', 'liuqi@example.com', 'user', 1, '2026-11-28 18:40:00', '2026-10-11 17:30:00'),
(7, 'sun_he', '$2b$10$yv7UchF/71TemSSSJYHP4.xSw.qsc012Qv3nGuPfmkQ1.0nM3WPPS', '孙禾', '', 'sunhe@example.com', 'user', 1, '2026-11-26 06:55:00', '2026-10-18 09:05:00'),
(8, 'zhou_an', '$2b$10$yv7UchF/71TemSSSJYHP4.xSw.qsc012Qv3nGuPfmkQ1.0nM3WPPS', '周安', '', 'zhouan@example.com', 'user', 0, '2026-11-20 22:18:00', '2026-10-26 11:40:00');

INSERT INTO li_favorite (li_id, li_user_id, li_target_type, li_target_id, li_created_at) VALUES
(1, 2, 'article', 1, '2026-11-20 08:15:00'),
(2, 3, 'article', 2, '2026-11-21 21:40:00'),
(3, 4, 'exercise', 1, '2026-11-22 19:05:00'),
(4, 5, 'article', 3, '2026-11-24 12:30:00'),
(5, 6, 'exercise', 5, '2026-11-25 07:50:00'),
(6, 7, 'article', 4, '2026-11-27 16:20:00'),
(7, 1, 'exercise', 9, '2026-11-29 10:10:00'),
(8, 3, 'article', 5, '2026-12-01 22:05:00');

INSERT INTO li_llm_log (li_id, li_user_id, li_scene, li_context_title, li_question, li_answer, li_created_at) VALUES
(1, 2, 'exercise', '徒手深蹲', '深蹲时膝盖总是往内扣，怎么纠正？', '膝盖内扣通常是臀中肌力量不足加上足弓塌陷造成的。先降低重量和蹲的深度，把注意力放在膝盖与脚尖同向；平时加入侧卧抬腿、蚌式开合和弹力带侧向行走，每周两到三次。如果单腿下蹲时仍然内扣，可以先做箱式深蹲，用较慢的速度建立控制，再逐步加深幅度。', '2026-11-27 09:20:00'),
(2, 3, 'article', '运动后三十分钟是黄金窗口吗', '练完马上吃一根香蕉有用吗？', '有用，但不要把它当成必须完成的仪式。训练后两小时内补充二十到四十克蛋白质，再搭配四十到六十克碳水，比较有利于恢复，香蕉正好提供快速碳水。如果训练前刚吃过正餐，按正常节奏吃下一餐同样可以，全天蛋白质总量比进食时机更重要。', '2026-11-27 20:45:00'),
(3, 4, 'plan', '减脂 HIIT 四周计划', '体重卡住两周不动了，是平台期吗？', '两周体重不变不一定就是平台期，先看腰围和训练表现是否仍在改善。常见原因是热量缺口随着体重下降而变小，以及日常活动量不自觉减少。建议把每日摄入下调一百到两百千卡，同时增加三千到五千步的日常步行，并保证每周两次力量训练，避免只靠有氧把肌肉一起减掉。', '2026-11-28 12:10:00'),
(4, 5, 'article', '减脂期为什么要吃够蛋白质', '我六十公斤，每天需要吃多少蛋白质？', '按规律力量训练者每公斤体重一点六到二点零克计算，你每天大约需要九十六到一百二十克蛋白质。平均分到三餐，每餐三十克左右最理想，例如一百克鸡胸肉约含二十三克，两个鸡蛋约十二克，一杯牛奶约八克。不需要一次吃很多，分散摄入的吸收利用率更好。', '2026-11-29 08:30:00'),
(5, NULL, 'article', '久坐人群的十分钟肩颈放松', '肩颈一直酸痛，还能做力量训练吗？', '可以先做，但要避开引起疼痛的动作。肩颈酸痛多与胸椎僵硬、肩胛前倾有关，建议先做胸椎旋转和墙面天使恢复活动度，再从俯身 Y 字伸展、弹力带划船等低负荷背部激活动作开始。训练中如果出现手臂麻木或放射痛，说明可能涉及神经受压，应停止训练并就医评估。', '2026-11-30 14:05:00'),
(6, 6, 'exercise', '交替弓步蹲', '跑步时膝盖外侧疼，还能继续跑吗？', '先减少跑量而不是完全停跑，把每周跑量增幅控制在百分之十以内。膝盖外侧疼痛多见于髂胫束摩擦，处理重点是加强臀中肌，可以做侧卧抬腿、蚌式开合，同时用泡沫轴放松大腿外侧。如果疼痛持续超过两周、出现肿胀或关节卡顿，应尽快就医。', '2026-12-01 19:15:00'),
(7, 7, 'exercise', '徒手深蹲', '深蹲到底时脚跟总是离地，是什么原因？', '多数是踝关节背屈活动度不足，也可能是重心过于靠前。先做靠墙小腿拉伸，每次三十秒、每侧三组；训练时可以在脚跟下垫一块薄杠铃片，帮助找到重心，再逐步降低垫高高度。同时提醒自己全脚掌踩实、脚趾抓地，避免只用前脚掌支撑。', '2026-12-02 10:00:00'),
(8, 2, 'plan', '女性翘臀塑形计划', '生理期这几天训练要怎么安排？', '经期反应轻微时可以继续训练，但把强度降到平时的六到七成，避开大重量深蹲和跳跃类动作，改为臀桥、蚌式开合、拉伸和散步。如果痛经明显或经量较大，休息两三天不会影响训练成果，恢复后从低强度重新开始即可。整个周期内保持蛋白质和铁元素摄入，比强行完成计划更重要。', '2026-12-03 08:05:00');

```

**测试账号（仅测试环境，密码统一为 `lzy123456`）**

- 管理员：`li_admin`
- 普通用户：`lin_xia`、`wang_yu`、`chen_mo`、`zhao_lan`、`liu_qi`、`sun_he`
- 禁用账号：`zhou_an`（li_status = 0，用于验证登录拦截）

