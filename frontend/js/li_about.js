/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 关于页逻辑：站点统计、留言提交与最新留言
 */

function li_about_number(li_value) {
  const li_number = Number(li_value);
  return Number.isFinite(li_number) ? li_number.toLocaleString('zh-CN') : '--';
}

/* ============================================================
 * 一、网站数据
 * ============================================================ */
async function li_about_load_stats() {
  const li_fields = {
    li_about_article: 'li_article_count',
    li_about_exercise: 'li_exercise_count',
    li_about_plan: 'li_plan_count',
    li_about_read: 'li_read_total'
  };

  try {
    const li_data = await li_request('/stats');
    const li_stats = li_data.li_stats || {};
    console.log('[li_about] 站点统计', li_stats);

    Object.keys(li_fields).forEach((li_id) => {
      const li_el = document.getElementById(li_id);
      if (li_el) li_el.textContent = li_about_number(li_stats[li_fields[li_id]]);
    });
  } catch (li_err) {
    console.error('[li_about] 统计加载失败', li_err);
    Object.keys(li_fields).forEach((li_id) => {
      const li_el = document.getElementById(li_id);
      if (li_el) li_el.textContent = '--';
    });
  }
}

/* ============================================================
 * 二、最新留言（最多 6 条，联系方式不展示）
 * ============================================================ */
async function li_about_load_messages() {
  const li_box = document.getElementById('li_about_messages');
  if (!li_box) return;

  try {
    const li_data = await li_request('/messages');
    const li_list = (li_data.li_list || []).slice(0, 6);
    console.log('[li_about] 最新留言', li_list);

    if (!li_list.length) {
      li_render_empty(li_box, '还没有留言，来写下第一条吧。');
      return;
    }

    li_box.innerHTML = li_list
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
    li_render_empty(li_box, '留言加载失败，请稍后重试');
  }
}

/* ============================================================
 * 三、留言表单
 * ============================================================ */
function li_about_bind_form() {
  const li_form = document.getElementById('li_message_form');
  const li_note = document.getElementById('li_form_note');
  const li_submit = document.getElementById('li_message_submit');
  if (!li_form) return;

  li_form.addEventListener('submit', async (li_event) => {
    li_event.preventDefault();

    const li_payload = {
      li_name: li_form.li_name.value.trim(),
      li_contact: li_form.li_contact.value.trim(),
      li_content: li_form.li_content.value.trim()
    };

    if (!li_payload.li_name) {
      li_note.textContent = '请先填写昵称。';
      li_note.style.color = '#c2410c';
      li_toast('请先填写昵称', 'error');
      return;
    }
    if (li_payload.li_content.length < 5) {
      li_note.textContent = '留言内容至少 5 个字，方便我们理解你的问题。';
      li_note.style.color = '#c2410c';
      li_toast('留言内容至少 5 个字', 'error');
      return;
    }

    li_note.style.color = '';
    li_note.textContent = '正在提交...';
    if (li_submit) {
      li_submit.disabled = true;
      li_submit.textContent = '提交中...';
    }

    try {
      await li_request('/messages', { method: 'POST', body: li_payload });
      li_form.reset();
      li_note.textContent = '留言提交成功，感谢你的反馈！';
      li_note.style.color = '#2f6b1c';
      li_toast('留言提交成功', 'success');
      await li_about_load_messages();
    } catch (li_err) {
      console.error('[li_about] 留言提交失败', li_err);
      li_note.textContent = li_err.message || '提交失败，请稍后重试。';
      li_note.style.color = '#c2410c';
      li_toast(li_err.message || '提交失败，请稍后重试', 'error');
    } finally {
      if (li_submit) {
        li_submit.disabled = false;
        li_submit.textContent = '提交留言';
      }
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  li_about_load_stats();
  li_about_load_messages();
  li_about_bind_form();
});
