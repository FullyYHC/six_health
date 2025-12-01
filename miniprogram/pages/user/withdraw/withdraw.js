// pages/user/withdraw/withdraw.js
const { post } = require('../../../utils/request.js');
const { requireLogin } = require('../../../utils/auth.js');

Page({
  data: {
    balance: 0,
    withdrawAmount: '',
    accountType: 'wechat', // wechat, alipay, bank
    accountInfo: {
      name: '',
      account: ''
    },
    errors: {}
  },

  onLoad() {
    // 获取账户余额
    const app = getApp();
    this.setData({
      balance: app.globalData.userInfo.balance || 0
    });
  },

  // 输入提现金额
  onAmountInput(e) {
    this.setData({
      withdrawAmount: e.detail.value
    });
  },

  // 选择账户类型
  selectAccountType(e) {
    const type = e.currentTarget.dataset.type;
    
    this.setData({
      accountType: type
    });
  },

  // 输入账户信息
  onAccountInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`accountInfo.${field}`]: value
    });
  },

  // 表单验证
  validateForm() {
    const errors = {};
    
    if (!this.data.withdrawAmount || parseFloat(this.data.withdrawAmount) <= 0) {
      errors.withdrawAmount = '请输入正确的提现金额';
    } else if (parseFloat(this.data.withdrawAmount) > this.data.balance) {
      errors.withdrawAmount = '提现金额不能超过账户余额';
    }
    
    if (!this.data.accountInfo.name.trim()) {
      errors.name = '请输入账户姓名';
    }
    
    if (!this.data.accountInfo.account.trim()) {
      errors.account = '请输入账户信息';
    }
    
    this.setData({
      errors: errors
    });
    
    return Object.keys(errors).length === 0;
  },

  // 提现
  withdraw() {
    if (!this.validateForm()) {
      wx.showToast({
        title: '请完善信息',
        icon: 'none'
      });
      return;
    }
    
    // 显示加载提示
    wx.showLoading({
      title: '提现中...'
    });
    
    // 构造请求数据
    const withdrawData = {
      amount: parseFloat(this.data.withdrawAmount),
      account_type: this.data.accountType,
      account_info: this.data.accountInfo
    };
    
    // 调用提现接口
    post('/transactions/withdraw', withdrawData)
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0) {
          wx.showToast({
            title: '提现申请已提交',
            icon: 'success'
          });
          
          // 返回钱包页面
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: res.message || '提现失败',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('提现失败', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      });
  }
});