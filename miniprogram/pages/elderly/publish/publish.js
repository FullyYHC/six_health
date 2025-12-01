// pages/elderly/publish/publish.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    categories: ['健康用品', '营养保健品', '生活辅助器具', '休闲娱乐', '其他'],
    selectedCategory: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },

  // 选择商品分类
  bindCategoryChange(e) {
    this.setData({
      selectedCategory: this.data.categories[e.detail.value]
    })
  },

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['original', 'compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        wx.showToast({
          title: '图片上传成功',
          icon: 'success'
        })
      },
      fail: () => {
        wx.showToast({
          title: '图片上传失败',
          icon: 'none'
        })
      }
    })
  },

  // 发布商品
  submitProduct() {
    wx.showToast({
      title: '商品发布成功',
      icon: 'success'
    })
    
    // 返回上一页
    setTimeout(() => {
      wx.navigateBack()
    }, 1500)
  }
})