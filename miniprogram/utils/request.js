// 封装wx.request
import config from '../config/index.js';
const app = getApp();

const request = (options) => {
  return new Promise((resolve, reject) => {
    const defaultOptions = {
      url: '',
      method: 'GET',
      data: {},
      header: {
        'Content-Type': 'application/json'
      },
      timeout: config.timeout
    };

    // 合并默认配置和传入选项
    const mergedOptions = { ...defaultOptions, ...options };

    // 添加认证头
    // 确保即使在异步设置token的过程中也能正确获取到token
    const token = app.globalData.token || wx.getStorageSync('token');
    if (token) {
      mergedOptions.header.Authorization = `Bearer ${token}`;
    }

    // 完整URL
    if (!mergedOptions.url.startsWith('http')) {
      // 确保URL以/v1开头
      let apiUrl = mergedOptions.url;
      if (!apiUrl.startsWith('/v1')) {
        apiUrl = '/v1' + (apiUrl.startsWith('/') ? apiUrl : '/' + apiUrl);
      }
      mergedOptions.url = app.globalData.baseUrl + apiUrl;
    }

    // 显示加载提示
    wx.showLoading({
      title: '加载中...',
      mask: true
    });

    wx.request({
      ...mergedOptions,
      success(res) {
        // 统一处理响应
        if (res.statusCode === 200) {
          if (res.data.code === 0) {
            resolve(res.data);
          } else {
            // 业务错误
            wx.showToast({
              title: res.data.message || '请求失败',
              icon: 'none'
            });
            reject(res.data);
          }
        } else {
          // HTTP错误
          wx.showToast({
            title: '网络错误',
            icon: 'none'
          });
          reject(res);
        }
      },
      fail(err) {
        // 提供更详细的错误信息
        let errMsg = '网络连接失败';
        if (err.errMsg && err.errMsg.includes('timeout')) {
          errMsg = '请求超时，请检查网络连接';
        } else if (err.errMsg && err.errMsg.includes('url not in domain list')) {
          errMsg = '域名配置错误';
        }
        wx.showToast({
          title: errMsg,
          icon: 'none'
        });
        reject(err);
      },
      complete() {
        wx.hideLoading();
      }
    });
  });
};

// GET请求
const get = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'GET',
    data,
    ...options
  });
};

// POST请求
const post = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'POST',
    data,
    ...options
  });
};

// PUT请求
const put = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'PUT',
    data,
    ...options
  });
};

// DELETE请求
const del = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'DELETE',
    data,
    ...options
  });
};

module.exports = {
  request,
  get,
  post,
  put,
  delete: del
};