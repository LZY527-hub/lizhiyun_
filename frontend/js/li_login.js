/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 登录页交互：Canvas 图形验证码、表单校验、登录提交与安全跳转
 */

/* 验证码字符集：去掉易混淆的 I / O / l / 0 / 1 */
const LI_CAPTCHA_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789abcdefghijkmnpqrstuvwxyz';
const LI_USERNAME_PATTERN = /^[A-Za-z0-9_]{4,16}$/;

let li_captcha_code = '';
let li_login_countdown_timer = null;

function li_login_dom(li_id) {
  return document.getElementById(li_id);
}

function li_show_login_error(li_message) {
  const li_box = li_login_dom('li_login_error');
  if (!li_box) return;
  li_box.textContent = li_message || '';
  li_box.hidden = !li_message;
}

function li_show_login_tip(li_message) {
  const li_box = li_login_dom('li_login_tip');
  if (!li_box) return;
  li_box.textContent = li_message || '';
  li_box.hidden = !li_message;
}

/**
 * 绘制 4 位随机字母数字验证码，含随机颜色、旋转、干扰线与噪点
 */
function li_draw_captcha() {
  const li_canvas = li_login_dom('li_captcha_canvas');
  if (!li_canvas || !li_canvas.getContext) return;

  const li_rect = li_canvas.getBoundingClientRect();
  const li_width = li_rect.width || 108;
  const li_height = li_rect.height || 46;
  const li_ratio = Math.min(window.devicePixelRatio || 1, 2);

  li_canvas.width = Math.round(li_width * li_ratio);
  li_canvas.height = Math.round(li_height * li_ratio);

  const li_ctx = li_canvas.getContext('2d');
  li_ctx.setTransform(li_ratio, 0, 0, li_ratio, 0, 0);
  li_ctx.clearRect(0, 0, li_width, li_height);

  const li_bg = li_ctx.createLinearGradient(0, 0, li_width, li_height);
  li_bg.addColorStop(0, '#f7fbf4');
  li_bg.addColorStop(1, '#edf5e8');
  li_ctx.fillStyle = li_bg;
  li_ctx.fillRect(0, 0, li_width, li_height);

  li_captcha_code = '';
  li_ctx.textAlign = 'center';
  li_ctx.textBaseline = 'middle';

  for (let li_i = 0; li_i < 4; li_i += 1) {
    const li_char = LI_CAPTCHA_CHARS.charAt(Math.floor(Math.random() * LI_CAPTCHA_CHARS.length));
    li_captcha_code += li_char;

    const li_x = 16 + li_i * 25 + (Math.random() * 4 - 2);
    const li_y = li_height / 2 + (Math.random() * 6 - 3);
    const li_size = 22 + Math.floor(Math.random() * 4);
    const li_hue = Math.floor(Math.random() * 360);

    li_ctx.save();
    li_ctx.translate(li_x, li_y);
    li_ctx.rotate(Math.random() * 0.5 - 0.25);
    li_ctx.font = '700 ' + li_size + 'px "PingFang SC", "Microsoft YaHei", Arial, sans-serif';
    li_ctx.fillStyle = 'hsl(' + li_hue + ', 55%, 34%)';
    li_ctx.fillText(li_char, 0, 0);
    li_ctx.restore();
  }

  for (let li_line = 0; li_line < 3; li_line += 1) {
    li_ctx.beginPath();
    li_ctx.strokeStyle = 'hsla(' + Math.floor(Math.random() * 360) + ', 60%, 50%, 0.45)';
    li_ctx.lineWidth = 1;
    li_ctx.moveTo(Math.random() * li_width, Math.random() * li_height);
    li_ctx.lineTo(Math.random() * li_width, Math.random() * li_height);
    li_ctx.stroke();
  }

  for (let li_dot = 0; li_dot < 26; li_dot += 1) {
    li_ctx.beginPath();
    li_ctx.fillStyle = 'hsla(' + Math.floor(Math.random() * 360) + ', 55%, 45%, 0.4)';
    li_ctx.arc(
      Math.random() * li_width,
      Math.random() * li_height,
      Math.random() * 1.6 + 0.6,
      0,
      Math.PI * 2
    );
    li_ctx.fill();
  }

  console.log('[li_login] 图形验证码已刷新');
}

function li_set_login_loading(li_loading) {
  const li_btn = li_login_dom('li_login_submit');
  if (!li_btn) return;
  li_btn.disabled = Boolean(li_loading);
  li_btn.textContent = li_loading ? '登录中...' : '登录';
}

/**
 * 只接受站内相对路径：拒绝协议、协议相对、绝对路径与目录穿越
 */
function li_get_safe_redirect() {
  const li_raw = li_get_query('redirect');
  if (!li_raw) return '';

  let li_path = li_raw;
  try {
    li_path = decodeURIComponent(li_raw);
  } catch (li_err) {
    console.error('[li_login] redirect 参数解析失败', li_err);
    return '';
  }

  li_path = li_path.trim();
  if (!li_path) return '';
  if (/^([a-z][a-z0-9+.-]*:|\/\/|\\|\/)/i.test(li_path)) return '';
  if (li_path.indexOf('..') !== -1) return '';
  return li_path;
}

/**
 * 跳转优先级：安全的 redirect > 管理员后台 > 个人中心
 */
function li_login_target(li_user) {
  const li_redirect = li_get_safe_redirect();
  if (li_redirect) return li_redirect;
  if (li_user && String(li_user.li_role) === 'admin') return 'admin/index.html';
  return 'profile.html';
}

async function li_submit_login(li_event) {
  li_event.preventDefault();
  li_show_login_error('');

  const li_username_input = li_login_dom('li_login_username');
  const li_password_input = li_login_dom('li_login_password');
  const li_captcha_input = li_login_dom('li_login_captcha');
  if (!li_username_input || !li_password_input || !li_captcha_input) return;

  const li_username = (li_username_input.value || '').trim();
  const li_password = li_password_input.value || '';
  const li_captcha = (li_captcha_input.value || '').trim();

  if (!LI_USERNAME_PATTERN.test(li_username)) {
    li_show_login_error('用户名需为 4-16 位字母、数字或下划线');
    li_username_input.focus();
    return;
  }

  if (li_password.length < 6 || li_password.length > 20) {
    li_show_login_error('密码需为 6-20 位');
    li_password_input.focus();
    return;
  }

  if (!li_captcha || li_captcha.toLowerCase() !== li_captcha_code.toLowerCase()) {
    li_show_login_error('验证码不正确');
    li_captcha_input.value = '';
    li_draw_captcha();
    li_captcha_input.focus();
    return;
  }

  let li_ok = false;
  li_set_login_loading(true);

  try {
    const li_data = await li_request('/auth/login', {
      method: 'POST',
      body: { li_username: li_username, li_password: li_password }
    });

    console.log('[li_login] 登录成功', li_data);
    if (!li_data || !li_data.li_token) {
      throw new Error('登录失败，请稍后重试');
    }

    li_set_auth(li_data.li_token, li_data.li_user);
    li_ok = true;

    const li_btn = li_login_dom('li_login_submit');
    if (li_btn) li_btn.textContent = '登录成功，正在跳转…';
    li_show_login_tip('登录成功，正在跳转…');
    li_toast('登录成功', 'success');

    const li_target = li_login_target(li_data.li_user);
    console.log('[li_login] 跳转目标', li_target);
    window.setTimeout(() => {
      window.location.href = li_target;
    }, 400);
  } catch (li_err) {
    console.error('[li_login] 登录失败', li_err);
    li_show_login_error(li_err && li_err.message ? li_err.message : '登录失败，请稍后重试');
    li_captcha_input.value = '';
    li_draw_captcha();
  } finally {
    if (!li_ok) li_set_login_loading(false);
  }
}

/**
 * 已登录用户不再展示表单，倒计时后前往个人中心
 */
function li_redirect_when_logged_in() {
  if (!li_is_login()) return false;

  const li_user = li_get_user();
  const li_name = li_user && li_user.li_nickname ? li_user.li_nickname : '当前账号';
  let li_left = 3;

  li_set_login_loading(true);
  const li_btn = li_login_dom('li_login_submit');
  if (li_btn) li_btn.textContent = '已登录，正在跳转…';
  li_show_login_tip('你已登录（' + li_name + '），' + li_left + ' 秒后前往个人中心…');

  li_login_countdown_timer = window.setInterval(() => {
    li_left -= 1;
    if (li_left > 0) {
      li_show_login_tip('你已登录（' + li_name + '），' + li_left + ' 秒后前往个人中心…');
      return;
    }
    window.clearInterval(li_login_countdown_timer);
    window.location.href = 'profile.html';
  }, 1000);

  return true;
}

function li_init_login() {
  li_draw_captcha();

  const li_canvas = li_login_dom('li_captcha_canvas');
  const li_captcha_input = li_login_dom('li_login_captcha');
  if (li_canvas && li_captcha_input) {
    li_canvas.addEventListener('click', () => {
      li_draw_captcha();
      li_captcha_input.value = '';
    });
  }

  const li_form = li_login_dom('li_login_form');
  if (li_form) li_form.addEventListener('submit', li_submit_login);

  if (li_redirect_when_logged_in()) return;

  if (li_get_query('registered') === '1') {
    li_show_login_tip('注册成功，请登录');
  }

  const li_username_input = li_login_dom('li_login_username');
  if (li_username_input) li_username_input.focus();
}

document.addEventListener('DOMContentLoaded', li_init_login);
