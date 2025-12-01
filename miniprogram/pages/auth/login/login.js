// login.js
Page({
  data: {
    canIUseGetUserProfile: false
  },

  onLoad() {
    // 检查是否支持 wx.getUserProfile
    this.setData({
      canIUseGetUserProfile: wx.canIUse('getUserProfile')
    });
  },

  // 微信授权登录
  onGetUserProfile() {
    const app = getApp();
    
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        // 用户同意授权，获取用户信息
        const userInfo = res.userInfo;
        
        // 调用登录接口
        this.wechatLogin(userInfo);
      },
      fail: (err) => {
        console.error('用户拒绝授权', err);
        wx.showToast({
          title: '登录失败，请重新尝试',
          icon: 'none'
        });
      }
    });
  },

  // 微信登录
  wechatLogin(userInfo) {
    wx.login({
      success: (res) => {
        if (res.code) {
          // 发送code和用户信息到后端
          wx.request({
            url: getApp().globalData.baseUrl + '/auth/login',
            method: 'POST',
            timeout: getApp().globalData.timeout || 15000, // 使用全局超时设置
            data: {
              code: res.code,
              encrypt_data: userInfo ? JSON.stringify(userInfo) : null
            },
            success: (loginRes) => {
              if (loginRes.data.code === 0) {
                const token = loginRes.data.data.access_token;
                const userData = loginRes.data.data.user_info;
                
                // 保存登录信息
                getApp().globalData.token = token;
                getApp().globalData.userInfo = userData;
                wx.setStorageSync('token', token);
                
                // 登录成功，跳转到首页
                wx.showToast({
                  title: '登录成功',
                  icon: 'success'
                });
                
                setTimeout(() => {
                  wx.switchTab({
                    url: '/pages/index/index',
                    fail: (err) => {
                      console.error('跳转失败:', err);
                      wx.showToast({
                        title: '跳转失败，请重试',
                        icon: 'none'
                      });
                    }
                  });
                }, 1000);
              } else {
                wx.showToast({
                  title: loginRes.data.message || '登录失败',
                  icon: 'none'
                });
              }
            },
            fail: (err) => {
              console.error('登录请求失败', err);
              // 提供更详细的错误信息
              let errMsg = '网络错误，请重试';
              if (err.errMsg && err.errMsg.includes('timeout')) {
                errMsg = '请求超时，请检查网络连接';
              } else if (err.errMsg && err.errMsg.includes('url not in domain list')) {
                errMsg = '域名配置错误';
              }
              wx.showToast({
                title: errMsg,
                icon: 'none'
              });
            }
          });
        } else {
          console.error('登录失败！' + res.errMsg);
          wx.showToast({
            title: '登录失败，请重试',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        console.error('wx.login调用失败', err);
        wx.showToast({
          title: '登录失败，请重试',
          icon: 'none'
        });
      }
    });
  },

  // 获取用户信息（兼容旧版本）
  onGetUserInfo(e) {
    if (e.detail.userInfo) {
      // 用户同意授权
      this.wechatLogin(e.detail.userInfo);
    } else {
      // 用户拒绝授权
      wx.showToast({
        title: '需要授权才能登录',
        icon: 'none'
      });
    }
  }
});