// pages/user/verify/verify.js
const { post } = require('../../../utils/request.js');
const { getUserInfo, setUserInfo } = require('../../../utils/auth.js');

Page({
  data: {
    userInfo: null,
    formData: {
      real_name: '',
      id_card: '',
      id_card_front: '',
      id_card_back: ''
    },
    errors: {}
  },

  onLoad() {
    const userInfo = getUserInfo();
    if (userInfo) {
      this.setData({
        userInfo: userInfo,
        'formData.real_name': userInfo.real_name || ''
      });
    }
  },

  // 输入框变化
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`formData.${field}`]: value
    });
  },

  // 选择身份证正面照片
  chooseIdCardFront() {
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
          
          this.setData({
            'formData.id_card_front': tempFilePath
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
  },

  // 选择身份证反面照片
  chooseIdCardBack() {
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
          
          this.setData({
            'formData.id_card_back': tempFilePath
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
  },

  // 表单验证
  validateForm() {
    const errors = {};
    
    if (!this.data.formData.real_name.trim()) {
      errors.real_name = '请输入真实姓名';
    }
    
    if (!this.data.formData.id_card.trim()) {
      errors.id_card = '请输入身份证号码';
    } else if (!/^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/.test(this.data.formData.id_card)) {
      errors.id_card = '身份证号码格式不正确';
    }
    
    if (!this.data.formData.id_card_front) {
      errors.id_card_front = '请上传身份证正面照片';
    }
    
    if (!this.data.formData.id_card_back) {
      errors.id_card_back = '请上传身份证反面照片';
    }
    
    this.setData({
      errors: errors
    });
    
    return Object.keys(errors).length === 0;
  },

  // 提交实名认证
  submitVerify() {
    if (!this.validateForm()) {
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
    const verifyData = {
      real_name: this.data.formData.real_name,
      id_card: this.data.formData.id_card,
      id_card_front: this.data.formData.id_card_front, // 实际开发中需要先上传图片获取URL
      id_card_back: this.data.formData.id_card_back   // 实际开发中需要先上传图片获取URL
    };
    
    // 调用实名认证接口
    post('/user/verify', verifyData)
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0) {
          wx.showToast({
            title: '提交成功，等待审核',
            icon: 'success'
          });
          
          // 更新全局用户信息
          const app = getApp();
          app.globalData.userInfo.real_name = this.data.formData.real_name;
          app.globalData.userInfo.is_verified = true;
          setUserInfo(app.globalData.userInfo);
          
          // 返回上一页
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: res.message || '提交失败',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('实名认证失败', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      });
  }
});