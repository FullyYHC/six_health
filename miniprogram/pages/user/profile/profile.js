// pages/user/profile/profile.js
const { get, put } = require('../../../utils/request.js');
const { getUserInfo, setUserInfo } = require('../../../utils/auth.js');

Page({
  data: {
    userInfo: null,
    isEditing: false,
    formData: {
      nickname: '',
      phone: '',
      real_name: ''
    }
  },

  onLoad() {
    this.loadUserInfo();
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = getUserInfo();
    if (userInfo) {
      this.setData({
        userInfo: userInfo,
        formData: {
          nickname: userInfo.nickname || '',
          phone: userInfo.phone || '',
          real_name: userInfo.real_name || ''
        }
      });
    }
  },

  // 切换编辑状态
  toggleEdit() {
    this.setData({
      isEditing: !this.data.isEditing
    });
  },

  // 输入框变化
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`formData.${field}`]: value
    });
  },

  // 保存用户信息
  saveProfile() {
    wx.showLoading({
      title: '保存中...'
    });

    put('/user/profile', this.data.formData)
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0) {
          // 更新全局用户信息
          const app = getApp();
          Object.assign(app.globalData.userInfo, this.data.formData);
          setUserInfo(app.globalData.userInfo);
          
          // 更新本地数据
          this.setData({
            userInfo: app.globalData.userInfo,
            isEditing: false
          });

          wx.showToast({
            title: '保存成功',
            icon: 'success'
          });
        } else {
          wx.showToast({
            title: res.message || '保存失败',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('保存用户信息失败', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      });
  },

  // 上传头像
  uploadAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        
        // 显示上传进度
        wx.showLoading({
          title: '上传中...'
        });

        // 这里应该调用上传接口，为了简化示例直接使用本地图片
        // 实际开发中需要调用文件上传接口
        setTimeout(() => {
          wx.hideLoading();
          
          // 模拟上传成功，更新头像
          const app = getApp();
          app.globalData.userInfo.avatar = tempFilePath;
          setUserInfo(app.globalData.userInfo);
          
          this.setData({
            userInfo: app.globalData.userInfo
          });

          wx.showToast({
            title: '上传成功',
            icon: 'success'
          });
        }, 1000);
      },
      fail: (err) => {
        console.error('选择图片失败', err);
        wx.showToast({
          title: '选择图片失败',
          icon: 'none'
        });
      }
    });
  }
});