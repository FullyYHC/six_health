// 认证工具函数
const app = getApp();

// 检查是否已登录
const isLoggedIn = () => {
  return !!app.globalData.token;
};

// 获取用户信息
const getUserInfo = () => {
  return app.globalData.userInfo;
};

// 保存用户信息
const setUserInfo = (userInfo) => {
  app.globalData.userInfo = userInfo;
};

// 获取token
const getToken = () => {
  return app.globalData.token;
};

// 保存token
const setToken = (token) => {
  app.globalData.token = token;
  wx.setStorageSync('token', token);
};

// 清除登录信息
const clearAuthInfo = () => {
  app.globalData.token = null;
  app.globalData.userInfo = null;
  wx.removeStorageSync('token');
};

// 跳转到登录页面
const redirectToLogin = () => {
  wx.redirectTo({
    url: '/pages/auth/login/login'
  });
};

// 检查用户类型
const checkUserType = (requiredType) => {
  const userInfo = getUserInfo();
  if (!userInfo) return false;
  
  if (requiredType === 'buyer') {
    return userInfo.user_type === 'buyer' || userInfo.user_type === 'both';
  } else if (requiredType === 'seller') {
    return userInfo.user_type === 'seller' || userInfo.user_type === 'both';
  } else if (requiredType === 'both') {
    return userInfo.user_type === 'both';
  }
  return true;
};

// 需要登录的页面守卫
const requireLogin = (callback) => {
  if (isLoggedIn()) {
    if (callback) callback();
  } else {
    wx.showModal({
      title: '提示',
      content: '请先登录',
      showCancel: true,
      confirmText: '去登录',
      success(res) {
        if (res.confirm) {
          redirectToLogin();
        }
      }
    });
  }
};

// 需要特定用户类型的页面守卫
const requireUserType = (type, callback) => {
  requireLogin(() => {
    if (checkUserType(type)) {
      if (callback) callback();
    } else {
      let tip = '';
      if (type === 'buyer') {
        tip = '该功能需要买家身份';
      } else if (type === 'seller') {
        tip = '该功能需要卖家身份';
      } else if (type === 'both') {
        tip = '该功能需要同时具备买家和卖家身份';
      }
      
      wx.showModal({
        title: '权限不足',
        content: tip,
        showCancel: true,
        confirmText: '切换身份',
        success(res) {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/user/profile/profile'
            });
          }
        }
      });
    }
  });
};

module.exports = {
  isLoggedIn,
  getUserInfo,
  setUserInfo,
  getToken,
  setToken,
  clearAuthInfo,
  redirectToLogin,
  checkUserType,
  requireLogin,
  requireUserType
};