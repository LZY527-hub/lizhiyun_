/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * FitQ&A 助手：抽屉交互、上下文注入与 /llm/ask 请求
 */

const li_ai_state = {
  li_scene: 'general',
  li_context_title: '',
  li_context: '',
  li_busy: false
};

function li_ai_open() {
  li_open_drawer('#li_ai_drawer');
  const li_input = document.getElementById('li_ai_input');
  if (li_input) setTimeout(() => li_input.focus(), 320);
}

function li_ai_close() {
  li_close_drawer('#li_ai_drawer');
}

/**
 * 保存当前页面上下文，提问时随请求发送
 */
function li_ai_set_context(li_options = {}) {
  li_ai_state.li_context_title = String(li_options.contextTitle || '').slice(0, 120);
  li_ai_state.li_context = String(li_options.context || '').slice(0, 1500);
}

/**
 * 把回答按换行与【小标题】拆成段落，全部先转义再渲染
 */
function li_ai_format_answer(li_text) {
  const li_normalized = String(li_text || '')
    .replace(/\r/g, '')
    .replace(/(【[^】]{1,12}】)/g, '\n$1');

  const li_lines = li_normalized
    .split('\n')
    .map((li_line) => li_line.trim())
    .filter(Boolean);

  if (!li_lines.length) {
    return '<p>AI 没有返回内容，请换个问法再试。</p>';
  }

  return li_lines.map((li_line) => {
    const li_safe = li_escape_html(li_line);
    if (/^【[^】]+】/.test(li_line)) {
      return `<p class="li_ai_section">${li_safe}</p>`;
    }
    if (/^([-•·]|\d+[.、)])\s*/.test(li_line)) {
      return `<p class="li_ai_item">${li_safe}</p>`;
    }
    return `<p>${li_safe}</p>`;
  }).join('');
}

function li_ai_show_loading(li_answer) {
  li_answer.classList.add('li_ai_loading');
  li_answer.innerHTML = '<span class="li_ai_loading_text">AI 正在思考</span>'
    + '<span class="li_ai_dot"></span><span class="li_ai_dot"></span><span class="li_ai_dot"></span>';
}

async function li_ai_submit(li_event) {
  li_event.preventDefault();
  if (li_ai_state.li_busy) return;

  const li_form = document.getElementById('li_ai_form');
  const li_input = document.getElementById('li_ai_input');
  const li_answer = document.getElementById('li_ai_answer');
  if (!li_form || !li_input || !li_answer) return;

  const li_question = li_input.value.trim();
  if (!li_question) {
    li_toast('先输入你的问题', 'error');
    return;
  }

  const li_send = li_form.querySelector('button[type="submit"]');
  li_ai_state.li_busy = true;
  if (li_send) li_send.disabled = true;
  li_ai_show_loading(li_answer);

  try {
    const li_data = await li_request('/llm/ask', {
      method: 'POST',
      body: {
        li_scene: li_ai_state.li_scene,
        li_context_title: li_ai_state.li_context_title,
        li_context: li_ai_state.li_context,
        li_question
      }
    });

    const li_text = li_data && li_data.li_answer ? String(li_data.li_answer) : '';
    console.log('[li_ai] 问答返回', li_data);
    if (!li_text.trim()) throw new Error('AI 返回内容为空');

    li_answer.classList.remove('li_ai_loading');
    li_answer.innerHTML = li_ai_format_answer(li_text);
    li_input.value = '';
  } catch (li_err) {
    console.error('[li_ai] 提问失败', li_err);
    li_answer.classList.remove('li_ai_loading');
    li_answer.innerHTML = '<p>AI 助手暂时不可用，请稍后再试</p>';
  } finally {
    li_ai_state.li_busy = false;
    if (li_send) li_send.disabled = false;
  }
}

/**
 * 绑定抽屉交互，元素不存在时直接跳过，重复调用不会重复绑定
 */
function li_ai_init(li_options = {}) {
  const li_fab = document.getElementById('li_ai_fab');
  if (!li_fab) return;

  li_ai_state.li_scene = li_options.scene || 'general';
  if (li_fab.dataset.liAiBound === '1') return;
  li_fab.dataset.liAiBound = '1';

  li_fab.addEventListener('click', li_ai_open);

  const li_close = document.getElementById('li_ai_close');
  if (li_close) li_close.addEventListener('click', li_ai_close);

  const li_suggest = document.getElementById('li_ai_suggest');
  const li_input = document.getElementById('li_ai_input');
  if (li_suggest && li_input) {
    li_suggest.querySelectorAll('.li_chip').forEach((li_chip) => {
      li_chip.addEventListener('click', () => {
        li_input.value = li_chip.dataset.ask || li_chip.textContent.trim();
        li_input.focus();
      });
    });
  }

  const li_form = document.getElementById('li_ai_form');
  if (li_form) li_form.addEventListener('submit', li_ai_submit);
}
