/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * LLM 问答控制器：游客可用，登录用户自动关联 li_llm_log
 */
const li_llm_service = require('../services/li_llm_service');
const li_llm_log_model = require('../models/li_llm_log_model');
const { li_resolve_user } = require('../middleware/li_auth');
const { li_success, li_fail } = require('../utils/li_response');

const LI_LLM_SCENES = ['article', 'exercise', 'plan', 'general'];

async function li_ask(li_req, li_res) {
  const li_body = li_req.body || {};
  const li_question = String(li_body.li_question == null ? '' : li_body.li_question).trim();

  if (!li_question || li_question.length > 200) {
    return li_fail(li_res, '问题需为 1-200 字', 400, 400);
  }

  const li_scene = LI_LLM_SCENES.includes(li_body.li_scene) ? li_body.li_scene : 'general';
  const li_context_title = String(li_body.li_context_title || '').trim().slice(0, 120);
  const li_context = String(li_body.li_context || '').trim().slice(0, 1500);

  try {
    const li_answer = await li_llm_service.li_ask_llm({
      scene: li_scene,
      contextTitle: li_context_title,
      context: li_context,
      question: li_question
    });

    // 登录态可选：token 无效或缺失都不影响游客提问
    let li_user = null;
    try {
      li_user = await li_resolve_user(li_req);
    } catch (li_user_err) {
      li_user = null;
    }

    try {
      await li_llm_log_model.li_create_llm_log({
        user_id: li_user ? li_user.li_id : null,
        scene: li_scene,
        context_title: li_context_title,
        question: li_question,
        answer: li_answer
      });
    } catch (li_log_err) {
      console.error('[li_llm_controller] 日志写入失败', li_log_err.message);
    }

    li_success(li_res, { li_answer }, '回答成功');
  } catch (li_err) {
    console.error('[li_llm_controller] 提问失败', li_err.message);
    li_fail(li_res, 'AI 助手暂时不可用，请稍后再试');
  }
}

module.exports = { li_ask };
