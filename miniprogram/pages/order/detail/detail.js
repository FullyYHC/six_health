// pages/order/detail/detail.js
const { get, post } = require('../../../utils/request.js');
const { requireLogin } = require('../../../utils/auth.js');

Page({
  data: {
    orderId: null,
    orderDetail: null,
    showPayPopup: false,
    showConfirmPopup: false,
    showCancelPopup: false,
    confirmInfo: {
      evidence_images: [],
      feedback: ''
    },
    cancelInfo: {
      reason: ''
    },
    errors: {}
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        orderId: options.id
      });
      
      this.loadOrderDetail();
    }
  },

  // 加载订单详情
  loadOrderDetail() {
    get(`/orders/${this.data.orderId}`)
      .then(res => {
        this.setData({
          orderDetail: res.data
        });
      })
      .catch(err => {
        console.error('加载订单详情失败', err);
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
  },

  // 显示支付弹窗
  showPayPopup() {
    if (this.data.orderDetail.status !== 'pending_payment') {
      wx.showToast({
        title: '订单状态不支持支付',
        icon: 'none'
      });
      return;
    }
    
    this.setData({
      showPayPopup: true
    });
  },

  // 关闭支付弹窗
  closePayPopup() {
    this.setData({
      showPayPopup: false
    });
  },

  // 支付订单
  payOrder() {
    // 显示加载提示
    wx.showLoading({
      title: '支付中...'
    });
    
    // 调用支付接口
    post(`/orders/${this.data.orderId}/pay`, {
      payment_method: 'wechat'
    })
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0) {
          // 调用微信支付
          wx.requestPayment({
            timeStamp: res.data.payment_params.timeStamp,
            nonceStr: res.data.payment_params.nonceStr,
            package: res.data.payment_params.package,
            signType: res.data.payment_params.signType,
            paySign: res.data.payment_params.paySign,
            success: () => {
              wx.showToast({
                title: '支付成功',
                icon: 'success'
              });
              
              // 关闭支付弹窗
              this.closePayPopup();
              
              // 重新加载订单详情
              this.loadOrderDetail();
            },
            fail: (err) => {
              console.error('支付失败', err);
              wx.showToast({
                title: '支付失败',
                icon: 'none'
              });
            }
          });
        } else {
          wx.showToast({
            title: res.message || '支付失败',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('支付订单失败', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      });
  },

  // 显示确认完成弹窗
  showConfirmPopup() {
    if (this.data.orderDetail.status !== 'paid' && this.data.orderDetail.status !== 'in_progress') {
      wx.showToast({
        title: '订单状态不支持确认完成',
        icon: 'none'
      });
      return;
    }
    
    this.setData({
      showConfirmPopup: true
    });
  },

  // 关闭确认完成弹窗
  closeConfirmPopup() {
    this.setData({
      showConfirmPopup: false,
      confirmInfo: {
        evidence_images: [],
        feedback: ''
      },
      errors: {}
    });
  },

  // 输入确认信息
  onConfirmInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`confirmInfo.${field}`]: value
    });
  },

  // 选择证据图片
  chooseEvidenceImage() {
    wx.chooseImage({
      count: 3 - this.data.confirmInfo.evidence_images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newImages = [...this.data.confirmInfo.evidence_images, ...res.tempFilePaths];
        this.setData({
          'confirmInfo.evidence_images': newImages.slice(0, 3)
        });
      },
      fail: (err) => {
        console.error('选择图片失败', err);
        wx.showToast({
          title: '选择图片失败',
          icon: 'none'
        });
      }
    });
  },

  // 预览证据图片
  previewEvidenceImage(e) {
    const index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: this.data.confirmInfo.evidence_images[index],
      urls: this.data.confirmInfo.evidence_images
    });
  },

  // 删除证据图片
  deleteEvidenceImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = [...this.data.confirmInfo.evidence_images];
    images.splice(index, 1);
    
    this.setData({
      'confirmInfo.evidence_images': images
    });
  },

  // 确认完成订单
  confirmOrder() {
    // 显示加载提示
    wx.showLoading({
      title: '确认中...'
    });
    
    // 构造请求数据
    const confirmData = {
      evidence_images: this.data.confirmInfo.evidence_images, // 实际开发中需要先上传图片获取URL
      feedback: this.data.confirmInfo.feedback
    };
    
    // 调用确认完成接口
    post(`/orders/${this.data.orderId}/confirm`, confirmData)
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0) {
          wx.showToast({
            title: '确认成功',
            icon: 'success'
          });
          
          // 关闭确认弹窗
          this.closeConfirmPopup();
          
          // 重新加载订单详情
          this.loadOrderDetail();
        } else {
          wx.showToast({
            title: res.message || '确认失败',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('确认订单失败', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      });
  },

  // 显示取消订单弹窗
  showCancelPopup() {
    if (this.data.orderDetail.status !== 'pending_payment' && this.data.orderDetail.status !== 'paid') {
      wx.showToast({
        title: '订单状态不支持取消',
        icon: 'none'
      });
      return;
    }
    
    this.setData({
      showCancelPopup: true
    });
  },

  // 关闭取消订单弹窗
  closeCancelPopup() {
    this.setData({
      showCancelPopup: false,
      cancelInfo: {
        reason: ''
      },
      errors: {}
    });
  },

  // 输入取消原因
  onCancelInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`cancelInfo.${field}`]: value
    });
  },

  // 取消订单
  cancelOrder() {
    if (!this.data.cancelInfo.reason.trim()) {
      wx.showToast({
        title: '请输入取消原因',
        icon: 'none'
      });
      return;
    }
    
    // 显示加载提示
    wx.showLoading({
      title: '取消中...'
    });
    
    // 调用取消订单接口
    post(`/orders/${this.data.orderId}/cancel`, {
      reason: this.data.cancelInfo.reason
    })
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0) {
          wx.showToast({
            title: '取消成功',
            icon: 'success'
          });
          
          // 关闭取消弹窗
          this.closeCancelPopup();
          
          // 重新加载订单详情
          this.loadOrderDetail();
        } else {
          wx.showToast({
            title: res.message || '取消失败',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('取消订单失败', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      });
  },

  // 联系对方
  contactPeer() {
    // 这里应该跳转到聊天页面
    // 为了简化示例，直接显示提示信息
    wx.showToast({
      title: '请联系对方',
      icon: 'none'
    });
  }
});