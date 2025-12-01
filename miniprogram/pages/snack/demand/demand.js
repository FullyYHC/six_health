// pages/snack/demand/demand.js
const { get, post } = require('../../../utils/request.js');
const { requireLogin } = require('../../../utils/auth.js');

Page({
  data: {
    category: 'snack',
    title: '',
    description: '',
    budgetMin: '',
    budgetMax: '',
    expectedDate: '',
    contactInfo: {
      phone: ''
    },
    
    // 零食特有需求字段
    snackRequirements: {
      era_background: '',
      region: '',
      flavor: [],
      quantity: ''
    },
    
    // 表单验证错误信息
    errors: {},
    
    // 可选的风味列表
    flavorOptions: ['清甜', '酥脆', '入口即化', '咸香', '麻辣', '酸甜', '奶香', '果香']
  },

  onLoad(options) {
    if (options.category) {
      this.setData({
        category: options.category
      });
    }
    
    // 加载用户手机号
    const userInfo = getApp().globalData.userInfo;
    if (userInfo && userInfo.phone) {
      this.setData({
        'contactInfo.phone': userInfo.phone
      });
    }
  },

  // 输入框变化
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [field]: value
    });
  },

  // 需求信息输入变化
  onRequirementInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`snackRequirements.${field}`]: value
    });
  },

  // 联系信息输入变化
  onContactInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`contactInfo.${field}`]: value
    });
  },

  // 选择风味
  selectFlavor(e) {
    const index = e.currentTarget.dataset.index;
    const flavor = this.data.flavorOptions[index];
    const flavors = [...this.data.snackRequirements.flavor];
    
    const flavorIndex = flavors.indexOf(flavor);
    if (flavorIndex > -1) {
      flavors.splice(flavorIndex, 1);
    } else {
      flavors.push(flavor);
    }
    
    this.setData({
      'snackRequirements.flavor': flavors
    });
  },

  // 选择期望日期
  onDateChange(e) {
    this.setData({
      expectedDate: e.detail.value
    });
  },

  // 表单验证
  validateForm() {
    const errors = {};
    
    if (!this.data.title.trim()) {
      errors.title = '请输入需求标题';
    }
    
    if (!this.data.description.trim()) {
      errors.description = '请输入需求描述';
    }
    
    if (!this.data.budgetMin || parseFloat(this.data.budgetMin) <= 0) {
      errors.budgetMin = '请输入正确的最低预算';
    }
    
    if (!this.data.budgetMax || parseFloat(this.data.budgetMax) <= 0) {
      errors.budgetMax = '请输入正确的最高预算';
    }
    
    if (parseFloat(this.data.budgetMin) > parseFloat(this.data.budgetMax)) {
      errors.budgetMin = '最低预算不能高于最高预算';
      errors.budgetMax = '最高预算不能低于最低预算';
    }
    
    if (!this.data.contactInfo.phone.trim()) {
      errors.phone = '请输入联系电话';
    }
    
    // 零食特有字段验证
    if (this.data.category === 'snack') {
      if (!this.data.snackRequirements.era_background.trim()) {
        errors.era_background = '请输入时代背景';
      }
      
      if (!this.data.snackRequirements.region.trim()) {
        errors.region = '请输入地域特征';
      }
      
      if (this.data.snackRequirements.flavor.length === 0) {
        errors.flavor = '请选择风味口感';
      }
      
      if (!this.data.snackRequirements.quantity.trim()) {
        errors.quantity = '请输入数量要求';
      }
    }
    
    this.setData({
      errors: errors
    });
    
    return Object.keys(errors).length === 0;
  },

  // 发布需求
  publishDemand() {
    if (!this.validateForm()) {
      wx.showToast({
        title: '请完善信息',
        icon: 'none'
        });
      return;
    }
    
    // 显示加载提示
    wx.showLoading({
      title: '发布中...'
    });
    
    // 构造请求数据
    const demandData = {
      category: this.data.category,
      title: this.data.title,
      description: this.data.description,
      budget_min: parseFloat(this.data.budgetMin),
      budget_max: parseFloat(this.data.budgetMax),
      expected_date: this.data.expectedDate,
      contact_info: this.data.contactInfo,
      requirements: {}
    };
    
    // 添加分类特有信息
    if (this.data.category === 'snack') {
      demandData.requirements = {
        era_background: this.data.snackRequirements.era_background,
        region: this.data.snackRequirements.region,
        flavor: this.data.snackRequirements.flavor,
        quantity: this.data.snackRequirements.quantity
      };
    }
    
    // 调用发布接口
    post('/demands', demandData)
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0) {
          wx.showToast({
            title: '发布成功',
            icon: 'success'
          });
          
          // 返回上一页
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: res.message || '发布失败',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('发布需求失败', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      });
  }
});