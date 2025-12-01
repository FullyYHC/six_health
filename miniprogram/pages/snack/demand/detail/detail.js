// pages/snack/demand/detail/detail.js
const { get, post } = require('../../../../utils/request.js');

Page({
  data: {
    demandId: null,
    demandDetail: null,
    showApplyForm: false,
    applyInfo: {
      message: '',
      proposal: '',
      quoted_price: '',
      delivery_days: ''
    },
    errors: {}
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        demandId: options.id
      });
      
      this.loadDemandDetail();
    }
  },

  // 加载需求详情
  loadDemandDetail() {
    get(`/demands/${this.data.demandId}`)
      .then(res => {
        this.setData({
          demandDetail: res.data
        });
      })
      .catch(err => {
        console.error('加载需求详情失败', err);
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
  },

  // 接取需求
  applyForDemand() {
    this.setData({
      showApplyForm: true
    });
  },

  // 关闭申请表单
  closeApplyForm() {
    this.setData({
      showApplyForm: false,
      applyInfo: {
        message: '',
        proposal: '',
        quoted_price: '',
        delivery_days: ''
      },
      errors: {}
    });
  },

  // 输入申请信息
  onApplyInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`applyInfo.${field}`]: value
    });
  },

  // 表单验证
  validateApplyForm() {
    const errors = {};
    
    if (!this.data.applyInfo.message.trim()) {
      errors.message = '请输入消息内容';
    }
    
    if (!this.data.applyInfo.proposal.trim()) {
      errors.proposal = '请输入详细方案';
    }
    
    if (!this.data.applyInfo.quoted_price || parseFloat(this.data.applyInfo.quoted_price) <= 0) {
      errors.quoted_price = '请输入正确的报价';
    }
    
    if (!this.data.applyInfo.delivery_days || parseInt(this.data.applyInfo.delivery_days) <= 0) {
      errors.delivery_days = '请输入正确的交付天数';
    }
    
    this.setData({
      errors: errors
    });
    
    return Object.keys(errors).length === 0;
  },

  // 提交申请
  submitApplication() {
    if (!this.validateApplyForm()) {
      wx.showToast({
        title: '请完善信息',
        icon: 'none'
      });
      return;
    }
    
    // 显示加载提示
    wx.showLoading({
      title: '提交中...'
    });
    
    // 构造请求数据
    const applyData = {
      message: this.data.applyInfo.message,
      proposal: this.data.applyInfo.proposal,
      quoted_price: parseFloat(this.data.applyInfo.quoted_price),
      delivery_days: parseInt(this.data.applyInfo.delivery_days)
    };
    
    // 调用接取需求接口
    post(`/demands/${this.data.demandId}/apply`, applyData)
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0) {
          wx.showToast({
            title: '申请成功',
            icon: 'success'
          });
          
          // 关闭表单
          this.closeApplyForm();
          
          // 重新加载需求详情
          this.loadDemandDetail();
        } else {
          wx.showToast({
            title: res.message || '申请失败',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('申请接取需求失败', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      });
  },

  // 联系需求方
  contactBuyer() {
    // 这里应该跳转到聊天页面
    // 为了简化示例，直接显示提示信息
    wx.showToast({
      title: '请联系需求方',
      icon: 'none'
    });
  }
});