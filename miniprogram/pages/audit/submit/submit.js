Page({
  data: {
    orderId: '',
    auditType: 'quality', // quality, completion, dispute
    buyerRating: 5,
    sellerRating: 5,
    buyerFeedback: '',
    sellerFeedback: '',
    evidenceImages: [],
    orderInfo: {}
  },

  onLoad(options) {
    if (options.orderId) {
      this.setData({
        orderId: options.orderId
      });
      this.getOrderInfo(options.orderId);
    }
  },

  getOrderInfo(orderId) {
    // 获取订单信息
    wx.request({
      url: getApp().globalData.baseUrl + '/orders/' + orderId,
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      success: (res) => {
        if (res.data.code === 0) {
          this.setData({
            orderInfo: res.data.data
          });
        } else {
          wx.showToast({
            title: res.data.message,
            icon: 'none'
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '获取订单信息失败',
          icon: 'none'
        });
      }
    });
  },

  onAuditTypeChange(e) {
    this.setData({
      auditType: e.detail.value
    });
  },

  onBuyerRatingChange(e) {
    this.setData({
      buyerRating: e.detail.value
    });
  },

  onSellerRatingChange(e) {
    this.setData({
      sellerRating: e.detail.value
    });
  },

  onBuyerFeedbackInput(e) {
    this.setData({
      buyerFeedback: e.detail.value
    });
  },

  onSellerFeedbackInput(e) {
    this.setData({
      sellerFeedback: e.detail.value
    });
  },

  chooseImage() {
    wx.chooseImage({
      count: 3,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFiles = res.tempFiles;
        const evidenceImages = this.data.evidenceImages;
        
        tempFiles.forEach(file => {
          evidenceImages.push(file.tempFilePath);
        });
        
        this.setData({
          evidenceImages: evidenceImages.slice(0, 3)
        });
      }
    });
  },

  removeImage(e) {
    const index = e.currentTarget.dataset.index;
    const evidenceImages = this.data.evidenceImages;
    evidenceImages.splice(index, 1);
    this.setData({
      evidenceImages: evidenceImages
    });
  },

  submitAudit() {
    if (!this.data.buyerFeedback && !this.data.sellerFeedback) {
      wx.showToast({
        title: '请填写评价内容',
        icon: 'none'
      });
      return;
    }

    // 提交审核
    wx.request({
      url: getApp().globalData.baseUrl + '/audits/submit',
      method: 'POST',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token'),
        'Content-Type': 'application/json'
      },
      data: {
        order_id: this.data.orderId,
        audit_type: this.data.auditType,
        buyer_rating: this.data.buyerRating,
        seller_rating: this.data.sellerRating,
        buyer_feedback: this.data.buyerFeedback,
        seller_feedback: this.data.sellerFeedback,
        evidence_images: this.data.evidenceImages
      },
      success: (res) => {
        if (res.data.code === 0) {
          wx.showToast({
            title: '提交成功',
            icon: 'success'
          });
          
          // 返回订单详情页
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: res.data.message,
            icon: 'none'
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '提交失败',
          icon: 'none'
        });
      }
    });
  }
});