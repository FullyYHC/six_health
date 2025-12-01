Page({
  data: {
    orderId: '',
    rating: 5,
    content: '',
    images: [],
    isAnonymous: false,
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

  onRatingChange(e) {
    this.setData({
      rating: e.detail
    });
  },

  onContentInput(e) {
    this.setData({
      content: e.detail.value
    });
  },

  onAnonymousChange(e) {
    this.setData({
      isAnonymous: e.detail.value
    });
  },

  chooseImage() {
    wx.chooseImage({
      count: 3,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFiles = res.tempFiles;
        const images = this.data.images;
        
        tempFiles.forEach(file => {
          images.push(file.tempFilePath);
        });
        
        this.setData({
          images: images.slice(0, 3)
        });
      }
    });
  },

  removeImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.images;
    images.splice(index, 1);
    this.setData({
      images: images
    });
  },

  submitReview() {
    if (!this.data.content) {
      wx.showToast({
        title: '请填写评价内容',
        icon: 'none'
      });
      return;
    }

    // 提交评价
    wx.request({
      url: getApp().globalData.baseUrl + '/reviews',
      method: 'POST',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token'),
        'Content-Type': 'application/json'
      },
      data: {
        order_id: this.data.orderId,
        rating: this.data.rating,
        content: this.data.content,
        images: this.data.images,
        is_anonymous: this.data.isAnonymous
      },
      success: (res) => {
        if (res.data.code === 0) {
          wx.showToast({
            title: '评价成功',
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
          title: '评价失败',
          icon: 'none'
        });
      }
    });
  }
});