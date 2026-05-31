/**
 * 网络请求封装
 * 统一处理 token、错误提示、loading 状态
 */

const BASE_URL = 'http://127.0.0.1:8080'; // 本地开发地址，上线时替换为真实域名

function request(options) {
  const app = getApp();
  const token = app.globalData.token;

  return new Promise((resolve, reject) => {
    xhs.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: Object.assign(
        {
          'Content-Type': 'application/json',
          Authorization: token ? 'Bearer ' + token : '',
        },
        options.header || {}
      ),
      success(res) {
        if (res.statusCode === 200) {
          const data = res.data;
          if (data.code === 0 || data.code === 200) {
            resolve(data.data);
          } else if (data.code === 401) {
            // token 失效，清除登录态并跳转登录
            app.logout();
            xhs.navigateTo({ url: '/pages/login/index' });
            reject(new Error(data.message || '登录已过期'));
          } else {
            xhs.showToast({ title: data.message || '请求失败', icon: 'none' });
            reject(new Error(data.message));
          }
        } else {
          xhs.showToast({ title: '网络异常，请稍后重试', icon: 'none' });
          reject(new Error('HTTP ' + res.statusCode));
        }
      },
      fail(err) {
        xhs.showToast({ title: '网络连接失败', icon: 'none' });
        reject(err);
      },
    });
  });
}

function get(url, data) {
  return request({ url, method: 'GET', data });
}

function post(url, data) {
  return request({ url, method: 'POST', data });
}

function put(url, data) {
  return request({ url, method: 'PUT', data });
}

function del(url, data) {
  return request({ url, method: 'DELETE', data });
}

/**
 * 商家端请求封装（使用 merchantToken）
 */
function merchantRequest(options) {
  const app = getApp();
  const token = app.globalData.merchantToken;

  return new Promise((resolve, reject) => {
    xhs.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        Authorization: token ? 'Bearer ' + token : '',
        'X-Client-Type': 'merchant',
      },
      success(res) {
        if (res.statusCode === 200) {
          const data = res.data;
          if (data.code === 0 || data.code === 200) {
            resolve(data.data);
          } else if (data.code === 401) {
            app.merchantLogout();
            xhs.navigateTo({ url: '/merchant/login/index' });
            reject(new Error('商家登录已过期'));
          } else {
            xhs.showToast({ title: data.message || '请求失败', icon: 'none' });
            reject(new Error(data.message));
          }
        } else {
          xhs.showToast({ title: '网络异常', icon: 'none' });
          reject(new Error('HTTP ' + res.statusCode));
        }
      },
      fail(err) {
        xhs.showToast({ title: '网络连接失败', icon: 'none' });
        reject(err);
      },
    });
  });
}

module.exports = { get, post, put, del, merchantRequest };
