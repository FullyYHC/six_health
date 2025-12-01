// pages/user/index/index.js
const { get } = require('../../../utils/request.js');
const { getUserInfo } = require('../../../utils/auth.js');

Page({
  data: {
    userInfo: null,
    statistics: {
      myProducts: 0,
      myDemands: 0,
      buyOrders: 0,
      sellOrders: 0,
      totalIncome: 0,
      totalExpense: 0
    }
  },

  onLoad() {
    this.loadUserInfo();
  },

  onShow() {
    this.loadUserInfo();
    // 确保token已设置后再加载统计数据
    if (getApp().globalData.token) {
      this.loadStatistics();
    } else {
      // 如果token尚未设置，等待一段时间后重试
      setTimeout(() => {
        if (getApp().globalData.token) {
          this.loadStatistics();
        }
      }, 500);
    }
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = getUserInfo();
    if (userInfo) {
      this.setData({
        userInfo: userInfo
      });
    }
  },

  // 加载用户统计数据
  loadStatistics() {
    get('/statistics/user')
      .then(res => {
        this.setData({
          statistics: {
            myProducts: res.data.my_products || 0,
            myDemands: res.data.my_demands || 0,
            buyOrders: res.data.buy_orders || 0,
            sellOrders: res.data.sell_orders || 0,
            totalIncome: res.data.total_income || 0,
            totalExpense: res.data.total_expense || 0
          }
        });
      })
      .catch(err => {
        console.error('加载用户统计数据失败', err);
      });
  },

  // 跳转到个人信息页面
  goToProfile() {
    wx.navigateTo({
      url: '/miniprogram/pages/user/profile/profile'
    });
  },

  // 跳转到实名认证页面
  goToVerify() {
    wx.navigateTo({
      url: '/miniprogram/pages/user/verify/verify'
    });
  },

  // 跳转到我的商品页面
  goToMyProducts() {
    wx.navigateTo({
      url: '/miniprogram/pages/user/my-products/my-products'
    });
  },

  // 跳转到我的需求页面
  goToMyDemands() {
    wx.navigateTo({
      url: '/miniprogram/pages/user/my-demands/my-demands'
    });
  },

  // 跳转到钱包页面
  goToWallet() {
    wx.navigateTo({
      url: '/miniprogram/pages/user/wallet/wallet'
    });
  },

  // 切换用户类型
  switchUserType() {
    wx.showActionSheet({
      itemList: ['买家', '卖家', '两者兼有'],
      success: (res) => {
        let userType = '';
        switch (res.tapIndex) {
          case 0:
            userType = 'buyer';
            break;
          case 1:
            userType = 'seller';
            break;
          case 2:
            userType = 'both';
            break;
        }

        if (userType) {
          this.updateUserType(userType);
        }
      }
    });
  },

  // 更新用户类型
  updateUserType(userType) {
    wx.request({
      url: getApp().globalData.baseUrl + '/user/switch-type',
      method: 'POST',
      header: {
        'Authorization': `Bearer ${getApp().globalData.token}`,
        'Content-Type': 'application/json'
      },
      data: {
        user_type: userType
      },
      success: (res) => {
        if (res.data.code === 0) {
          // 更新全局用户信息
          const app = getApp();
          app.globalData.userInfo.user_type = userType;
          
          // 更新本地数据
          this.setData({
            userInfo: app.globalData.userInfo
          });

          wx.showToast({
            title: '切换成功',
            icon: 'success'
          });
        } else {
          wx.showToast({
            title: res.data.message || '切换失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        console.error('切换用户类型失败', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      }
    });
  },

  // 跳转到分类页面
  goToCategory(e) {
    const category = e.currentTarget.dataset.category;
    wx.navigateTo({
      url: `/miniprogram/pages/${category}/list/list`
    });
  },

  // 跳转到购买订单
  navigateToBuyOrders() {
    wx.navigateTo({
      url: '/miniprogram/pages/order/list/list?type=buy'
    });
  },

  // 跳转到销售订单
  navigateToSellOrders() {
    wx.navigateTo({
      url: '/miniprogram/pages/order/list/list?type=sell'
    });
  },

  // 跳转到消息列表
  goToChatList() {
    wx.navigateTo({
      url: '/miniprogram/pages/chat/list/list'
    });
  },

  // 跳转到提交审核
  goToAuditSubmit() {
    wx.navigateTo({
      url: '/miniprogram/pages/audit/submit/submit'
    });
  },

  // 跳转到发表评价
  goToReviewSubmit() {
    wx.navigateTo({
      url: '/miniprogram/pages/review/submit/submit'
    });
  },

  // 跳转到搜索页面
  goToSearch() {
    wx.navigateTo({
      url: '/miniprogram/pages/search/result/result'
    });
  },

  // 跳转到帮助中心
  goToHelp() {
    wx.navigateTo({
      url: '/miniprogram/pages/help/index/index'
    });
  },

  // 跳转到设置页面
  goToSettings() {
    wx.showModal({
      title: '设置',
      content: '设置功能正在开发中，敬请期待！',
      showCancel: false
    });
  },

  // 发布零食商品
  publishSnackProduct() {
    wx.navigateTo({
      url: '/miniprogram/pages/snack/publish/publish?category=snack'
    });
  },

  // 发布零食需求
  publishSnackDemand() {
    wx.navigateTo({
      url: '/miniprogram/pages/snack/demand/demand?category=snack'
    });
  },

  // 退出登录
  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          console.log('用户确认退出登录');
          // 清除登录信息
          const app = getApp();
          app.globalData.token = null;
          app.globalData.userInfo = null;
          wx.removeStorageSync('token');

          // 跳转到登录页面
          wx.redirectTo({
            url: '/miniprogram/pages/auth/login/login',
            success: () => {
              console.log('成功跳转到登录页面');
            },
            fail: (err) => {
              console.error('跳转到登录页面失败', err);
              wx.showToast({
                title: '退出登录失败',
                icon: 'none'
              });
            }
          });
        }
      },
      fail: (err) => {
        console.error('显示模态框失败', err);
      }
    });
  }
});