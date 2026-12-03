/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 关于页逻辑：站点统计、留言提交与最新留言
 */

async function li_load_about_stats() {
  const li_list = document.getElementById('li_about_stats');
  try {
    const li_data = await li_request('/stats');
    const li_stats = li_data.li_stats;
    li_list.innerHTML = `
      <li><span>科普文章</span><b>${li_stats.li_article_count} 篇</b></li>
      <li><span>标准动作</span><b>${li_stats.li_exercise_count} 个</b></li>
      <li><span>训练计划</span><b>${li_stats.li_plan_count} 套</b></li>
      <li><span>累计阅读</span><b>${li_stats.li_read_total} 次</b></li>`;
  } catch (li_err) {
    console.error('[li_about] 统计加载失败', li_err);
    li_list.innerHTML = '<li><span>数据加载失败</span><b>--</b></li>';
  }
}

async function li_load_messages() {
  const li_list = document.getElementById('li_message_list');
  try {
    const li_data = await li_request('/messages');
    if (!li_data.li_list.length) {
      li_list.innerHTML = '<div class="li_empty">还没有留言，来写下第一条吧。</div>';
      return;
    }
    li_list.innerHTML = li_data.li_list
      .map((li_item) => `
        <div class="li_msg_item">
          <header>
            <strong>${li_escape_html(li_item.li_name)}</strong>
            <span>${li_format_date(li_item.li_created_at)}</span>
          </header>
          <p>${li_escape_html(li_item.li_content)}</p>
        </div>`)
      .join('');
  } catch (li_err) {
    console.error('[li_about] 留言加载失败', li_err);
    li_render_error(li_list, '留言加载失败');
  }
}

function li_bind_message_form() {
  const li_form = document.getElementById('li_message_form');
  const li_note = document.getElementById('li_form_note');
  if (!li_form) return;

  li_form.addEventListener('submit', async (li_event) => {
    li_event.preventDefault();
    const li_payload = {
      li_name: li_form.li_name.value.trim(),
      li_contact: li_form.li_contact.value.trim(),
      li_content: li_form.li_content.value.trim()
    };
    if (!li_payload.li_name || li_payload.li_content.length < 5) {
      li_note.textContent = '请填写昵称，并让留言不少于 5 个字。';
      li_note.style.color = '#c2410c';
      return;
    }
    li_note.style.color = '';
    li_note.textContent = '正在提交...';
    try {
      await li_request('/messages', { method: 'POST', body: li_payload });
      li_form.reset();
      li_note.textContent = '留言提交成功，感谢你的反馈！';
      li_note.style.color = '#2f6b1c';
      li_load_messages();
      li_load_about_stats();
    } catch (li_err) {
      console.error('[li_about] 留言提交失败', li_err);
      li_note.textContent = li_err.message || '提交失败，请稍后重试。';
      li_note.style.color = '#c2410c';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  li_load_about_stats();
  li_load_messages();
  li_bind_message_form();
});
