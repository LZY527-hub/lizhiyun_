/**
 * 姓名：lzy | 学号：527 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 接口请求封装：统一处理 code / msg / data
 */
const LI_API_BASE = '/api';

async function li_request(li_path, li_options = {}) {
  const li_url = `${LI_API_BASE}${li_path}`;
  const li_config = {
    method: li_options.method || 'GET',
    headers: { 'Content-Type': 'application/json' }
  };
  if (li_options.body) {
    li_config.body = JSON.stringify(li_options.body);
  }

  try {
    const li_response = await fetch(li_url, li_config);
    const li_json = await li_response.json();
    console.log('[li_api]', li_config.method, li_url, li_json);
    if (li_json.code !== 0) {
      throw new Error(li_json.msg || '接口返回异常');
    }
    return li_json.data;
  } catch (li_err) {
    console.error('[li_api_error]', li_url, li_err);
    throw li_err;
  }
}
