/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * LLM 服务：硅基流动对话接口封装（系统提示词、上下文注入、30 秒超时）
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const LI_LLM_TIMEOUT_MS = 30000;

const LI_LLM_SYSTEM_PROMPT = [
  '你是「FitQ&A」健身科普助手，服务对象是普通健身爱好者。',
  '你只做健身、训练、营养方面的科普建议，不做医疗诊断，也不能替代医生或康复师。',
  '回答必须严格按以下三段输出，顺序固定，且每段都要出现：',
  '【一句话结论】用一句话给出核心结论。',
  '【关键点】用两到三条简短要点说明原因或做法。',
  '【注意事项】提示适用人群、风险或需要避免的情况。',
  '总字数不超过 200 字，语气客观、通俗，不使用夸张和绝对化的表达。',
  '涉及疼痛、伤病或身体不适时，必须明确建议咨询医生或专业人士。'
].join('\n');

/**
 * 只保留最近 6 条合法的 user / assistant 历史消息
 */
function li_normalize_history(li_history) {
  if (!Array.isArray(li_history)) return [];
  return li_history
    .filter((li_item) => li_item
      && (li_item.role === 'user' || li_item.role === 'assistant')
      && typeof li_item.content === 'string'
      && li_item.content.trim())
    .slice(-6)
    .map((li_item) => ({ role: li_item.role, content: li_item.content.trim().slice(0, 1000) }));
}

function li_build_user_content(li_context_title, li_context, li_question) {
  const li_title = String(li_context_title || '').trim() || '健身科普内容';
  const li_context_text = String(li_context || '').trim() || '暂无更多内容要点。';
  return `用户正在阅读/查看：${li_title}。内容要点：${li_context_text}。\n用户问题：${li_question}`;
}

/**
 * 向模型提问，返回纯文本回答
 */
async function li_ask_llm({ scene, contextTitle, context, question, history } = {}) {
  const li_api_key = process.env.SILICONFLOW_API_KEY || '';
  const li_model = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
  const li_api_url = process.env.SILICONFLOW_API_URL || 'https://api.siliconflow.cn/v1/chat/completions';

  if (!li_api_key) {
    throw new Error('缺少 SILICONFLOW_API_KEY 环境变量');
  }

  const li_question = String(question || '').trim();
  if (!li_question) {
    throw new Error('问题不能为空');
  }

  const li_messages = [
    { role: 'system', content: LI_LLM_SYSTEM_PROMPT },
    ...li_normalize_history(history),
    { role: 'user', content: li_build_user_content(contextTitle, context, li_question) }
  ];

  const li_controller = new AbortController();
  const li_timer = setTimeout(() => li_controller.abort(), LI_LLM_TIMEOUT_MS);

  try {
    const li_response = await fetch(li_api_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${li_api_key}`
      },
      body: JSON.stringify({
        model: li_model,
        messages: li_messages,
        temperature: 0.6,
        max_tokens: 500,
        stream: false
      }),
      signal: li_controller.signal
    });

    if (!li_response.ok) {
      throw new Error(`LLM 接口返回状态 ${li_response.status}`);
    }

    const li_json = await li_response.json();
    const li_answer = String(
      (li_json && li_json.choices && li_json.choices[0]
        && li_json.choices[0].message && li_json.choices[0].message.content) || ''
    ).trim();

    if (!li_answer) {
      throw new Error('LLM 返回内容为空');
    }

    return li_answer;
  } catch (li_err) {
    const li_message = li_err && li_err.name === 'AbortError'
      ? 'LLM 请求超时（30 秒）'
      : (li_err && li_err.message) || 'LLM 请求失败';
    // 只记录错误说明，不输出密钥与请求头
    console.error('[li_llm_service] 请求失败：', li_message);
    throw new Error(li_message);
  } finally {
    clearTimeout(li_timer);
  }
}

module.exports = { li_ask_llm };
