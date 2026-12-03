/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 接口请求封装：统一处理 token、code / msg / data 与登录失效
 */
const LI_API_BASE = '/api';

/**
 * 登录失效：清理本地登录态，并跳转登录页（登录/注册页自身不跳转）
 */
function li_handle_unauthorized() {
  localStorage.removeItem('li_token');
  localStorage.removeItem('li_user');

  const li_path = window.location.pathname;
  const li_page = li_path.replace(/^.*\//, '') || 'index.html';
  const li_skip = li_page === 'login.html'
    || li_page === 'register.html'
    || /\/admin\/login(\.html)?$/.test(li_path);

  if (!li_skip) {
    const li_current = li_page + window.location.search;
    window.location.href = `login.html?redirect=${encodeURIComponent(li_current)}`;
  }
}

async function li_request(li_path, li_options = {}) {
  const li_url = `${LI_API_BASE}${li_path}`;
  const li_headers = Object.assign(
    { 'Content-Type': 'application/json' },
    li_options.headers || {}
  );

  const li_token = localStorage.getItem('li_token');
  if (li_token) {
    li_headers.Authorization = `Bearer ${li_token}`;
  }

  const li_config = {
    method: li_options.method || 'GET',
    headers: li_headers
  };

  if (li_options.body !== undefined && li_options.body !== null) {
    li_config.body = typeof li_options.body === 'string'
      ? li_options.body
      : JSON.stringify(li_options.body);
  }

  try {
    const li_response = await fetch(li_url, li_config);
    const li_text = await li_response.text();

    let li_json = {};
    try {
      li_json = li_text ? JSON.parse(li_text) : {};
    } catch (li_parse_err) {
      throw new Error('接口返回格式异常');
    }

    console.log('[li_api]', li_config.method, li_url, li_json);

    if (li_json.code === 0) {
      return li_json.data;
    }

    if (li_json.code === 401) {
      li_handle_unauthorized();
      throw new Error('未登录或登录已过期');
    }

    throw new Error(li_json.msg || '接口返回异常');
  } catch (li_err) {
    console.error('[li_api_error]', li_url, li_err);
    throw li_err;
  }
}

/**
 * 管理后台接口：自动补 /admin 前缀
 */
function li_admin_request(li_path, li_options = {}) {
  return li_request(`/admin${li_path}`, li_options);
}
