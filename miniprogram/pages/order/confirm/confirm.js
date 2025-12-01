// pages/order/confirm/confirm.js
const { post } = require('../../../utils/request.js');
const { requireLogin } = require('../../../utils/auth.js');

Page({
  data: {
    product: null,
    demand: null,
    orderType: 'product', // product 或 custom
    productId: null,
    demandId: null,
    title: '',
    description: '',
    amount: '',
    remark: '',
    errors: {}
  },

  onLoad(options) {
    if (options.product_id) {
      this.setData({
        orderType: 'product',
        productId: options.product_id
      });
      this.loadProductInfo(options.product_id);
    } else if (options.demand_id) {
      this.setData({
        orderType: 'custom',
        demandId: options.demand_id
      });
      this.loadDemandInfo(options.demand_id);
    }
  },

  // 加载商品信息
  loadProductInfo(productId) {
    // 这里应该调用商品详情接口
    // 为了简化示例，使用模拟数据
    const product = {
      id: productId,
      title: '传统手工绿豆糕',
      description: '2盒装，每盒500g',
      price_min: 88.00,
      price_max: 88.00,
      seller: {
        id: 10002,
        nickname: '糕点师傅',
        avatar: ''
      }
    };
    
    this.setData({
      product: product,
      title: product.title,
      description: product.description,
      amount: product.price_min
    });
  },

  // 加载需求信息
  loadDemandInfo(demandId) {
    // 这里应该调用需求详情接口
    // 为了简化示例，使用模拟数据
    const demand = {
      id: demandId,
      title: '寻找80年代老味道零食',
      description: '希望找到儿时记忆中的味道...',
      budget_min: 200.00,
      budget_max: 300.00,
      buyer: {
        id: 10001,
        nickname: '怀旧爱好者',
        avatar: ''
      }
    };
    
    this.setData({
      demand: demand,
      title: demand.title,
      description: demand.description,
      amount: demand.budget_min
    });
  },

  // 输入框变化
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [field]: value
    });
  },

  // 表单验证
  validateForm() {
    const errors = {};
    
    if (!this.data.title.trim()) {
      errors.title = '请输入订单标题';
    }
    
    if (!this.data.description.trim()) {
      errors.description = '请输入订单描述';
    }
    
    if (!this.data.amount || parseFloat(this.data.amount) <= 0) {
      errors.amount = '请输入正确的订单金额';
    }
    
    this.setData({
      errors: errors
    });
    
    return Object.keys(errors).length === 0;
  },

  // 创建订单
  createOrder() {
    if (!this.validateForm()) {
      wx.showToast({
        title: '请完善信息',
        icon: 'none'
      });
      return;
    }
    
    // 显示加载提示
    wx.showLoading({
      title: '创建订单中...'
    });
    
    // 构造请求数据
    const orderData = {
      order_type: this.data.orderType,
      category: this.data.orderType === 'product' ? 'snack' : 'snack',
      title: this.data.title,
      description: this.data.description,
      amount: parseFloat(this.data.amount),
      remark: this.data.remark
    };
    
    if (this.data.orderType === 'product') {
      orderData.product_id = this.data.productId;
      orderData.seller_id = this.data.product.seller.id;
    } else {
      orderData.demand_id = this.data.demandId;
      orderData.seller_id = getApp().globalData.userInfo.id;
    }
    
    // 调用创建订单接口
    post('/orders', orderData)
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0) {
          wx.showToast({
            title: '订单创建成功',
            icon: 'success'
          });
          
          // 跳转到订单详情页面
          setTimeout(() => {
            wx.navigateTo({
              url: `/miniprogram/pages/order/detail/detail?id=${res.data.order_id}`
            });
          }, 1500);
        } else {
          wx.showToast({
            title: res.message || '创建订单失败',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('创建订单失败', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      });
  }
});