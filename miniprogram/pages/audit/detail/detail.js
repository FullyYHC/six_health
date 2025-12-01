Page({
  data: {
    auditId: '',
    auditInfo: {}
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        auditId: options.id
      });
      this.getAuditInfo(options.id);
    }
  },

  getAuditInfo(auditId) {
    // 获取审核信息
    wx.request({
      url: getApp().globalData.baseUrl + '/audits/' + auditId,
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      success: (res) => {
        if (res.data.code === 0) {
          this.setData({
            auditInfo: res.data.data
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
          title: '获取审核信息失败',
          icon: 'none'
        });
      }
    });
  }
});