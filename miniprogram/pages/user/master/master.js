// pages/user/master/master.js
const { get, put, post } = require('../../../utils/request.js');
const { getUserInfo, setUserInfo } = require('../../../utils/auth.js');

Page({
  data: {
    userInfo: null,
    isEditing: false,
    formData: {
      // 大师形象照片
      master_photo: '',
      work_photos: [], // 作品照片3-5张
      
      // 个人资历
      professional_title: '', // 专业职称
      experience_years: '', // 从业年限
      education: '', // 教育背景
      certifications: [], // 专业证书
      
      // 个人简介
      bio: '', // 重要简介
      specialties: '', // 擅长领域
      style: '', // 风格特色
      
      // 联系信息
      wechat: '', // 微信号
      phone: '', // 联系电话
      location: '', // 所在地
    },
    
    // 预设选项
    titleOptions: ['国家级大师', '省级大师', '高级技师', '资深匠人', '非遗传承人', '民间艺人'],
    styleOptions: ['传统手工', '现代创意', '复古怀旧', '时尚新潮', '健康养生', '地方特色'],
    
    // 表单验证错误
    errors: {}
  },

  onLoad() {
    this.loadUserInfo();
    this.loadMasterProfile();
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = getUserInfo();
    this.setData({ userInfo });
  },

  // 加载大师资料
  loadMasterProfile() {
    wx.showLoading({ title: '加载中...' });
    
    get('/user/master/profile')
      .then(res => {
        wx.hideLoading();
        if (res.code === 0 && res.data) {
          const { profile, works } = res.data;
          if (profile) {
            // 将后端返回的profile数据转换为前端formData格式
            const formattedData = {
              ...this.data.formData,
              master_photo: profile.master_photo || '',
              professional_title: profile.master_title || '',
              experience_years: profile.work_experience || '',
              bio: profile.master_intro || '',
              specialties: profile.specialties || '',
              education: profile.education || '',
              certifications: profile.awards ? JSON.parse(profile.awards) : [],
              style: profile.style || '',
              products: profile.products ? JSON.parse(profile.products) : []
            };
            
            // 处理作品照片
            if (works && works.length > 0) {
              formattedData.work_photos = works.map(work => work.work_photo);
            }
            
            this.setData({
              formData: formattedData
            });
          }
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.log('暂无大师资料', err);
      });
  },

  // 切换编辑状态
  toggleEdit() {
    this.setData({
      isEditing: !this.data.isEditing,
      errors: {}
    });
  },

  // 返回上一页
  navigateBack() {
    wx.navigateBack({
      delta: 1
    });
  },

  // 输入框变化
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`formData.${field}`]: value
    });

    // 清除对应字段的错误
    if (this.data.errors[field]) {
      this.setData({
        [`errors.${field}`]: ''
      });
    }
  },

  // 选择大师形象照
  chooseMasterPhoto() {
    if (!this.data.isEditing) return;
    
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          'formData.master_photo': res.tempFilePaths[0]
        });
      }
    });
  },

  // 选择作品照片
  chooseWorkPhotos() {
    if (!this.data.isEditing) return;
    
    const maxCount = 5 - this.data.formData.work_photos.length;
    if (maxCount <= 0) {
      wx.showToast({
        title: '最多上传5张作品照片',
        icon: 'none'
      });
      return;
    }

    wx.chooseImage({
      count: maxCount,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          'formData.work_photos': [...this.data.formData.work_photos, ...res.tempFilePaths]
        });
      }
    });
  },

  // 删除作品照片
  deleteWorkPhoto(e) {
    const index = e.currentTarget.dataset.index;
    const workPhotos = [...this.data.formData.work_photos];
    workPhotos.splice(index, 1);
    
    this.setData({
      'formData.work_photos': workPhotos
    });
  },

  // 预览图片
  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    const urls = e.currentTarget.dataset.urls || [url];
    
    wx.previewImage({
      current: url,
      urls: urls
    });
  },



  // 选择器变化
  onPickerChange(e) {
    const field = e.currentTarget.dataset.field;
    const index = e.detail.value;
    
    // 根据当前字段获取对应的选项数组
    let options = [];
    if (field === 'professional_title') {
      options = this.data.titleOptions;
    } else if (field === 'style') {
      options = this.data.styleOptions;
    }
    
    this.setData({
      [`formData.${field}`]: options[index]
    });
  },

  // 擅长领域输入处理
  onSpecialtyInput(e) {
    this.setData({
      'formData.specialties': e.detail.value
    });
  },

  // 表单验证
  validateForm() {
    const { formData } = this.data;
    const errors = {};

    if (!formData.master_photo) {
      errors.master_photo = '请上传大师形象照';
    }
    
    if (!formData.professional_title) {
      errors.professional_title = '请选择专业职称';
    }
    
    if (!formData.experience_years) {
      errors.experience_years = '请输入从业年限';
    }
    
    if (!formData.bio || formData.bio.length < 20) {
      errors.bio = '请输入至少20字的个人简介';
    }
    
    if (!formData.specialties) {
      errors.specialties = '请输入擅长领域';
    }

    this.setData({ errors });
    
    return Object.keys(errors).length === 0;
  },

  // 保存大师资料
  saveMasterProfile() {
    if (!this.validateForm()) {
      wx.showToast({
        title: '请完善必填信息',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '保存中...' });

    // 将前端formData转换为后端期望的格式
    const { formData } = this.data;
    const submitData = {
      master_name: this.data.userInfo?.nickName || '大师',
      master_photo: formData.master_photo,
      master_title: formData.professional_title,
      work_experience: formData.experience_years,
      master_intro: formData.bio,
      specialties: formData.specialties,
      education: formData.education,
      awards: JSON.stringify(formData.certifications || []),
      products: formData.products || [],
      // 转换作品照片格式
      works: formData.work_photos.map(photo => ({
        work_photo: photo,
        work_desc: ''
      }))
    };

    put('/user/master/profile', submitData)
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0) {
          this.setData({
            isEditing: false
          });

          wx.showToast({
            title: '保存成功',
            icon: 'success'
          });

          // 更新用户信息
          const app = getApp();
          app.globalData.userInfo.is_master = true;
          setUserInfo(app.globalData.userInfo);
        } else {
          wx.showToast({
            title: res.message || '保存失败',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        wx.showToast({
          title: '网络错误，请重试',
          icon: 'none'
        });
      });
  }
});