/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 注册页交互：字段校验、提交注册与跳转登录
 */

const LI_USERNAME_PATTERN = /^[A-Za-z0-9_]{4,16}$/;
const LI_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LI_NICKNAME_MAX = 20;
const LI_PASSWORD_MIN = 6;
const LI_PASSWORD_MAX = 20;

function li_register_dom(li_id) {
  return document.getElementById(li_id);
}

function li_show_register_error(li_message) {
  const li_box = li_register_dom('li_register_error');
  if (!li_box) return;
  li_box.textContent = li_message || '';
  li_box.hidden = !li_message;
}

function li_set_register_loading(li_loading) {
  const li_btn = li_register_dom('li_register_submit');
  if (!li_btn) return;
  li_btn.disabled = Boolean(li_loading);
  li_btn.textContent = li_loading ? '注册中...' : '注册';
}

/**
 * 返回第一个校验错误信息；全部通过返回空字符串
 */
function li_validate_register(li_value) {
  if (!LI_USERNAME_PATTERN.test(li_value.li_username)) {
    return '用户名需为 4-16 位字母、数字或下划线';
  }
  if (!li_value.li_nickname) {
    return '昵称不能为空';
  }
  if (li_value.li_nickname.length > LI_NICKNAME_MAX) {
    return '昵称最多 ' + LI_NICKNAME_MAX + ' 个字';
  }
  if (li_value.li_email && !LI_EMAIL_PATTERN.test(li_value.li_email)) {
    return '邮箱格式不正确';
  }
  if (li_value.li_password.length < LI_PASSWORD_MIN || li_value.li_password.length > LI_PASSWORD_MAX) {
    return '密码需为 ' + LI_PASSWORD_MIN + '-' + LI_PASSWORD_MAX + ' 位';
  }
  if (!/[A-Za-z]/.test(li_value.li_password) || !/[0-9]/.test(li_value.li_password)) {
    return '密码需同时包含字母和数字';
  }
  if (li_value.li_password !== li_value.li_confirm) {
    return '两次输入的密码不一致';
  }
  return '';
}

async function li_submit_register(li_event) {
  li_event.preventDefault();
  li_show_register_error('');

  const li_username_input = li_register_dom('li_reg_username');
  const li_nickname_input = li_register_dom('li_reg_nickname');
  const li_email_input = li_register_dom('li_reg_email');
  const li_password_input = li_register_dom('li_reg_password');
  const li_confirm_input = li_register_dom('li_reg_confirm');
  if (!li_username_input || !li_nickname_input || !li_email_input
    || !li_password_input || !li_confirm_input) {
    return;
  }

  const li_value = {
    li_username: (li_username_input.value || '').trim(),
    li_nickname: (li_nickname_input.value || '').trim(),
    li_email: (li_email_input.value || '').trim(),
    li_password: li_password_input.value || '',
    li_confirm: li_confirm_input.value || ''
  };

  const li_error = li_validate_register(li_value);
  if (li_error) {
    li_show_register_error(li_error);
    if (li_error.indexOf('用户名') === 0) {
      li_username_input.focus();
    } else if (li_error.indexOf('昵称') === 0) {
      li_nickname_input.focus();
    } else if (li_error.indexOf('邮箱') === 0) {
      li_email_input.focus();
    } else if (li_error.indexOf('两次') === 0) {
      li_confirm_input.focus();
    } else {
      li_password_input.focus();
    }
    return;
  }

  li_set_register_loading(true);

  try {
    const li_data = await li_request('/auth/register', {
      method: 'POST',
      body: {
        li_username: li_value.li_username,
        li_password: li_value.li_password,
        li_nickname: li_value.li_nickname,
        li_email: li_value.li_email
      }
    });

    console.log('[li_register] 注册成功', li_data);
    const li_btn = li_register_dom('li_register_submit');
    if (li_btn) {
      li_btn.disabled = true;
      li_btn.textContent = '注册成功，正在跳转…';
    }
    li_toast('注册成功，请登录', 'success');

    window.setTimeout(() => {
      window.location.href = 'login.html?registered=1';
    }, 700);
  } catch (li_err) {
    console.error('[li_register] 注册失败', li_err);
    li_show_register_error(li_err && li_err.message ? li_err.message : '注册失败，请稍后重试');
    li_set_register_loading(false);
  }
}

function li_init_register() {
  const li_form = li_register_dom('li_register_form');
  if (li_form) li_form.addEventListener('submit', li_submit_register);

  const li_username_input = li_register_dom('li_reg_username');
  if (li_username_input) li_username_input.focus();

  if (li_is_login()) {
    li_toast('你已登录，可直接前往个人中心', 'info');
  }
}

document.addEventListener('DOMContentLoaded', li_init_register);
