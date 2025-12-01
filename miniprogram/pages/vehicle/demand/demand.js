// pages/vehicle/demand/demand.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    vehicleTypes: ['汽车', '摩托车', '电动车', '自行车', '其他'],
    selectedVehicleType: '',
    date: '',
    urgency: ''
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

  // 选择载具类型
  bindVehicleTypeChange(e) {
    this.setData({
      selectedVehicleType: this.data.vehicleTypes[e.detail.value]
    })
  },

  // 选择日期
  bindDateChange(e) {
    this.setData({
      date: e.detail.value
    })
  },

  // 选择紧急程度
  bindUrgencyChange(e) {
    this.setData({
      urgency: e.detail.value
    })
  },

  // 提交需求
  submitDemand() {
    wx.showToast({
      title: '需求提交成功',
      icon: 'success'
    })
    
    // 返回上一页
    setTimeout(() => {
      wx.navigateBack()
    }, 1500)
  }
})