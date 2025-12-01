// pages/snack/publish/publish.js
const { post } = require('../../../utils/request.js');

Page({
  data: {
    category: 'snack',
    currentStep: 1,
    selectedSubCategory: '',
    title: '',
    description: '',
    images: [],
    priceMin: '',
    priceMax: '',
    isCustomizable: false,
    stock: '',
    notes: '',
    
    // 零食特有字段
    snackInfo: {
      era_background: '',
      region: '',
      flavor: [],
      craft: '',
      ingredients: [],
      shelf_life: '',
      storage_conditions: ''
    },
    
    // 表单验证错误信息
    errors: {},
    
    // 可选的风味列表
    flavorOptions: ['清甜', '酥脆', '入口即化', '咸香', '麻辣', '酸甜', '奶香', '果香', '香脆', '软糯', '浓郁', '清淡'],
    
    // 可选的原材料列表
    ingredientOptions: ['绿豆', '白糖', '植物油', '面粉', '鸡蛋', '牛奶', '坚果', '水果干', '蜂蜜', '芝麻', '红豆', '花生'],
    
    // 时代背景建议
    eraSuggestions: ['传统手工', '宫廷御膳', '民国老字号', '现代创新', '国潮风', '网红爆款'],
    
    // 地域特征建议
    regionSuggestions: ['北京', '上海', '广东', '四川', '江南', '东北', '西北', '湖南', '云南', '台湾'],
    
    // 制作工艺选项
    craftOptions: ['手工制作', '传统工艺', '现代烘焙', '天然发酵', '低温烘焙', '古法制作'],
    
    // 储存条件选项
    storageOptions: ['常温保存', '冷藏保存', '冷冻保存', '阴凉干燥', '密封保存'],
    
    // 配送方式选项
    deliveryOptions: [
      { name: 'express', label: '快递配送' },
      { name: 'pickup', label: '到店自提' },
      { name: 'delivery', label: '同城配送' }
    ],
    deliveryMethods: [],
    
    // 定制选项
    customOptions: [
      { name: 'flavor', label: '口味定制', enabled: false },
      { name: 'packaging', label: '包装定制', enabled: false },
      { name: 'quantity', label: '数量定制', enabled: false },
      { name: 'shape', label: '形状定制', enabled: false }
    ],
    
    // 自定义输入
    customFlavor: '',
    customIngredient: '',
    
    // 商品模板
    productTemplates: [
      {
        name: '传统糕点',
        description: '适合各种节日和聚会',
        icon: '../../../assets/icons/template-cake.png',
        data: {
          title: '传统手工糕点',
          description: '精选优质原料，传统工艺制作，口感香甜软糯',
          snackInfo: {
            era_background: '传统手工',
            region: '江南',
            flavor: ['甜', '软糯'],
            craft: '传统工艺',
            ingredients: ['面粉', '白糖', '鸡蛋']
          }
        }
      },
      {
        name: '坚果零食',
        description: '健康营养的休闲食品',
        icon: '../../../assets/icons/template-nuts.png',
        data: {
          title: '精选坚果零食',
          description: '天然无添加，营养丰富，口感香脆',
          snackInfo: {
            era_background: '现代创新',
            region: '各地精选',
            flavor: ['香脆'],
            craft: '现代烘焙',
            ingredients: ['坚果', '蜂蜜']
          }
        }
      }
    ]
  },

  onLoad(options) {
    if (options.category) {
      this.setData({
        category: options.category
      });
    }
    
    // 检查用户是否登录
    const app = getApp();
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
    
    if (!userInfo) {
      wx.showModal({
        title: '提示',
        content: '请先登录后再发布商品',
        showCancel: false,
        confirmText: '确定',
        success() {
          wx.navigateBack();
        }
      });
    }
  },

  // 输入框变化
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [field]: value
    });
  },

  // 零食信息输入变化
  onSnackInfoInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`snackInfo.${field}`]: value
    });
  },

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 9 - this.data.images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newImages = [...this.data.images, ...res.tempFilePaths];
        this.setData({
          images: newImages.slice(0, 9)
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

  // 预览图片
  previewImage(e) {
    const index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: this.data.images[index],
      urls: this.data.images
    });
  },

  // 删除图片
  deleteImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = [...this.data.images];
    images.splice(index, 1);
    
    this.setData({
      images: images
    });
  },

  // 选择风味
  selectFlavor(e) {
    const index = e.currentTarget.dataset.index;
    const flavor = this.data.flavorOptions[index];
    const flavors = [...this.data.snackInfo.flavor];
    
    const flavorIndex = flavors.indexOf(flavor);
    if (flavorIndex > -1) {
      flavors.splice(flavorIndex, 1);
    } else {
      flavors.push(flavor);
    }
    
    this.setData({
      'snackInfo.flavor': flavors
    });
  },

  // 步骤控制
  nextStep() {
    if (this.validateCurrentStep()) {
      const nextStep = Math.min(this.data.currentStep + 1, 3);
      this.setData({
        currentStep: nextStep
      });
    }
  },

  prevStep() {
    const prevStep = Math.max(this.data.currentStep - 1, 1);
    this.setData({
      currentStep: prevStep
    });
  },

  // 验证当前步骤
  validateCurrentStep() {
    const step = this.data.currentStep;
    const errors = {};
    
    if (step === 1) {
      if (!this.data.title.trim()) {
        errors.title = '请输入商品标题';
      }
      
      if (!this.data.selectedSubCategory) {
        errors.subCategory = '请选择商品分类';
      }
      
      if (!this.data.description.trim()) {
        errors.description = '请输入商品描述';
      }
      
      if (this.data.images.length === 0) {
        errors.images = '请至少上传一张图片';
      }
    } else if (step === 2 && this.data.category === 'snack') {
      if (!this.data.snackInfo.era_background.trim()) {
        errors.era_background = '请输入时代背景';
      }
      
      if (!this.data.snackInfo.region.trim()) {
        errors.region = '请输入地域特征';
      }
      
      if (this.data.snackInfo.flavor.length === 0) {
        errors.flavor = '请选择风味口感';
      }
      
      if (!this.data.snackInfo.craft.trim()) {
        errors.craft = '请输入制作工艺';
      }
      
      if (this.data.snackInfo.ingredients.length === 0) {
        errors.ingredients = '请选择原材料';
      }
    }
    
    this.setData({ errors });
    return Object.keys(errors).length === 0;
  },

  // 建议选择
  selectEraSuggestion(e) {
    const value = e.currentTarget.dataset.value;
    this.setData({
      'snackInfo.era_background': value
    });
  },

  selectRegionSuggestion(e) {
    const value = e.currentTarget.dataset.value;
    this.setData({
      'snackInfo.region': value
    });
  },

  // 制作工艺选择
  selectCraft(e) {
    const craft = e.currentTarget.dataset.craft;
    this.setData({
      'snackInfo.craft': this.data.snackInfo.craft === craft ? '' : craft
    });
  },

  // 储存条件选择
  selectStorage(e) {
    const storage = e.currentTarget.dataset.storage;
    this.setData({
      'snackInfo.storage_conditions': this.data.snackInfo.storage_conditions === storage ? '' : storage
    });
  },

  // 定制选项控制
  toggleCustomOption(e) {
    const name = e.currentTarget.dataset.name;
    const customOptions = this.data.customOptions.map(option => {
      if (option.name === name) {
        option.enabled = !option.enabled;
      }
      return option;
    });
    this.setData({ customOptions });
  },

  // 配送方式控制
  toggleDeliveryMethod(e) {
    const name = e.currentTarget.dataset.name;
    let deliveryMethods = [...this.data.deliveryMethods];
    const index = deliveryMethods.indexOf(name);
    
    if (index > -1) {
      deliveryMethods.splice(index, 1);
    } else {
      deliveryMethods.push(name);
    }
    
    this.setData({ deliveryMethods });
  },

  // 自定义风味
  onCustomFlavorInput(e) {
    this.setData({
      customFlavor: e.detail.value
    });
  },

  addCustomFlavor() {
    const customFlavor = this.data.customFlavor.trim();
    if (customFlavor && !this.data.flavorOptions.includes(customFlavor)) {
      const newFlavorOptions = [...this.data.flavorOptions, customFlavor];
      this.setData({
        flavorOptions: newFlavorOptions,
        customFlavor: ''
      });
    }
  },

  // 自定义原材料
  onCustomIngredientInput(e) {
    this.setData({
      customIngredient: e.detail.value
    });
  },

  addCustomIngredient() {
    const customIngredient = this.data.customIngredient.trim();
    if (customIngredient && !this.data.ingredientOptions.includes(customIngredient)) {
      const newIngredientOptions = [...this.data.ingredientOptions, customIngredient];
      this.setData({
        ingredientOptions: newIngredientOptions,
        customIngredient: ''
      });
    }
  },

  // 使用模板
  useTemplate(e) {
    const index = e.currentTarget.dataset.index;
    const template = this.data.productTemplates[index];
    const data = template.data;
    
    this.setData({
      title: data.title,
      description: data.description,
      'snackInfo.era_background': data.snackInfo.era_background,
      'snackInfo.region': data.snackInfo.region,
      'snackInfo.flavor': data.snackInfo.flavor,
      'snackInfo.craft': data.snackInfo.craft,
      'snackInfo.ingredients': data.snackInfo.ingredients
    });
    
    wx.showToast({
      title: '模板已应用',
      icon: 'success'
    });
  },

  // 选择原材料
  selectIngredient(e) {
    const index = e.currentTarget.dataset.index;
    const ingredient = this.data.ingredientOptions[index];
    const ingredients = [...this.data.snackInfo.ingredients];
    
    const ingredientIndex = ingredients.indexOf(ingredient);
    if (ingredientIndex > -1) {
      ingredients.splice(ingredientIndex, 1);
    } else {
      ingredients.push(ingredient);
    }
    
    this.setData({
      'snackInfo.ingredients': ingredients
    });
  },

  // 切换是否支持定制
  toggleCustomizable() {
    this.setData({
      isCustomizable: !this.data.isCustomizable
    });
  },

  // 表单验证
  validateForm() {
    const errors = {};
    
    if (!this.data.title.trim()) {
      errors.title = '请输入商品标题';
    }
    
    if (!this.data.description.trim()) {
      errors.description = '请输入商品描述';
    }
    
    if (this.data.images.length === 0) {
      errors.images = '请至少上传一张图片';
    }
    
    if (!this.data.priceMin || parseFloat(this.data.priceMin) <= 0) {
      errors.priceMin = '请输入正确的最低价格';
    }
    
    if (!this.data.priceMax || parseFloat(this.data.priceMax) <= 0) {
      errors.priceMax = '请输入正确的最高价格';
    }
    
    if (parseFloat(this.data.priceMin) > parseFloat(this.data.priceMax)) {
      errors.priceMin = '最低价格不能高于最高价格';
      errors.priceMax = '最高价格不能低于最低价格';
    }
    
    if (!this.data.stock || parseInt(this.data.stock) <= 0) {
      errors.stock = '请输入正确的库存数量';
    }
    
    // 零食特有字段验证
    if (this.data.category === 'snack') {
      if (!this.data.snackInfo.era_background.trim()) {
        errors.era_background = '请输入时代背景';
      }
      
      if (!this.data.snackInfo.region.trim()) {
        errors.region = '请输入地域特征';
      }
      
      if (this.data.snackInfo.flavor.length === 0) {
        errors.flavor = '请选择风味口感';
      }
      
      if (!this.data.snackInfo.craft.trim()) {
        errors.craft = '请输入制作工艺';
      }
      
      if (this.data.snackInfo.ingredients.length === 0) {
        errors.ingredients = '请选择原材料';
      }
      
      if (!this.data.snackInfo.shelf_life || parseInt(this.data.snackInfo.shelf_life) <= 0) {
        errors.shelf_life = '请输入正确的保质期';
      }
      
      if (!this.data.snackInfo.storage_conditions.trim()) {
        errors.storage_conditions = '请输入储存条件';
      }
    }
    
    this.setData({
      errors: errors
    });
    
    return Object.keys(errors).length === 0;
  },

  // 发布商品
  publishProduct() {
    if (!this.validateForm()) {
      wx.showToast({
        title: '请完善信息',
        icon: 'none'
      });
      return;
    }
    
    // 显示加载提示
    wx.showLoading({
      title: '发布中...'
    });
    
    // 构造请求数据
    const productData = {
      category: this.data.category,
      sub_category: this.data.subCategory,
      title: this.data.title,
      description: this.data.description,
      images: this.data.images, // 实际开发中需要先上传图片获取URL
      price_min: parseFloat(this.data.priceMin),
      price_max: parseFloat(this.data.priceMax),
      is_customizable: this.data.isCustomizable,
      stock: parseInt(this.data.stock),
      detail: {}
    };
    
    // 添加分类特有信息
    if (this.data.category === 'snack') {
      productData.detail.snack_info = {
        era_background: this.data.snackInfo.era_background,
        region: this.data.snackInfo.region,
        flavor: this.data.snackInfo.flavor,
        craft: this.data.snackInfo.craft,
        ingredients: this.data.snackInfo.ingredients,
        shelf_life: parseInt(this.data.snackInfo.shelf_life),
        storage_conditions: this.data.snackInfo.storage_conditions
      };
    }
    
    // 调用发布接口
    post('/products', productData)
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0) {
          wx.showToast({
            title: '发布成功，等待审核',
            icon: 'success'
          });
          
          // 返回上一页
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: res.message || '发布失败',
            icon: 'none'
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('发布商品失败', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      });
  }
});