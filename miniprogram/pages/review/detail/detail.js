Page({
  data: {
    orderId: '',
    reviews: {}
  },

  onLoad(options) {
    if (options.orderId) {
      this.setData({
        orderId: options.orderId
      });
      this.getReviews(options.orderId);
    }
  },

  getReviews(orderId) {
    // 获取订单评价
    wx.request({
      url: getApp().globalData.baseUrl + '/reviews/order/' + orderId,
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      success: (res) => {
        if (res.data.code === 0) {
          this.setData({
            reviews: res.data.data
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
          title: '获取评价信息失败',
          icon: 'none'
        });
      }
    });
  }
});