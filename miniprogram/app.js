import config from './config/index.js';

App({
  globalData: {
    userInfo: null,
    token: null,
    baseUrl: config.baseUrl,
    timeout: config.timeout
  },

  onLaunch() {
    // 检查登录状态
    this.checkLoginStatus();
  },

  // 检查登录状态
  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.token = token;
      // 验证token有效性
      this.verifyToken(token);
    }
  },

  // 验证token有效性
  verifyToken(token) {
    wx.request({
      url: `${this.globalData.baseUrl}/v1/user/profile`,
      header: {
        'Authorization': `Bearer ${token}`
      },
      timeout: 15000, // 设置15秒超时
      success: (res) => {
        if (res.data.code === 0) {
          this.globalData.userInfo = res.data.data;
        } else {
          // token失效，清除本地存储
          wx.removeStorageSync('token');
          this.globalData.token = null;
        }
      },
      fail: (err) => {
        console.error('验证token失败', err);
        wx.removeStorageSync('token');
        this.globalData.token = null;
      }
    });
  },

  // 登录方法
  login(successCallback, errorCallback) {
    wx.login({
      success: (res) => {
        if (res.code) {
          // 发送code到后端换取token
          wx.request({
            url: `${this.globalData.baseUrl}/v1/auth/login`,
            method: 'POST',
            timeout: 15000, // 设置15秒超时
            data: {
              code: res.code
            },
            success: (loginRes) => {
              if (loginRes.data.code === 0) {
                const token = loginRes.data.data.access_token;
                this.globalData.token = token;
                this.globalData.userInfo = loginRes.data.data.user_info;
                wx.setStorageSync('token', token);
                
                if (successCallback) successCallback(loginRes.data.data);
              } else {
                if (errorCallback) errorCallback(loginRes.data.message);
              }
            },
            fail: (err) => {
              console.error('登录请求失败', err);
              let errMsg = '登录失败';
              if (err.errMsg && err.errMsg.includes('timeout')) {
                errMsg = '请求超时，请检查网络连接';
              } else if (err.errMsg && err.errMsg.includes('url not in domain list')) {
                errMsg = '域名配置错误';
              }
              if (errorCallback) errorCallback(errMsg);
            }
          });
        } else {
          if (errorCallback) errorCallback('登录失败');
        }
      },
      fail: () => {
        if (errorCallback) errorCallback('登录失败');
      }
    });
  }
});