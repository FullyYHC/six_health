// pages/snack/list/list.js
const { get, post } = require('../../../utils/request.js');

Page({
  data: {
    // 定制大师数据
    mastersList: [
      {
        id: 1,
        name: "王师傅",
        title: "中式糕点宗师",
        specialty: "擅长传统宫廷点心制作",
        avatar: "../../../assets/images/master1.jpg",
        works: [
          { work_id: 1, image: "../../../assets/images/work1.jpg" },
          { work_id: 2, image: "../../../assets/images/work2.jpg" },
          { work_id: 3, image: "../../../assets/images/work3.jpg" },
          { work_id: 4, image: "../../../assets/images/work4.jpg" },
          { work_id: 5, image: "../../../assets/images/work5.jpg" }
        ]
      },
      {
        id: 2,
        name: "李师傅",
        title: "糖果工艺大师",
        specialty: "专注手工糖果制作30年",
        avatar: "../../../assets/images/master2.jpg",
        works: []
      },
      {
        id: 3,
        name: "张师傅",
        title: "现代烘焙专家",
        specialty: "融合传统与现代烘焙技艺",
        avatar: "../../../assets/images/master3.jpg",
        works: []
      }
    ],

    // 定制需求数据
    customDemands: [
      {
        id: 1,
        title: "寻找童年记忆中的桂花糕",
        era: "传统",
        region: "江南",
        flavors: "甜、软糯",
        budget: "200-500",
        apply_count: 5
      },
      {
        id: 2,
        title: "定制现代中式婚礼喜糖",
        era: "现代国潮",
        region: "不限",
        flavors: "甜、精美",
        budget: "800-1500",
        apply_count: 3
      },
      {
        id: 3,
        title: "需要怀旧味道的酥糖",
        era: "复古",
        region: "北京",
        flavors: "酥、香、甜",
        budget: "100-300",
        apply_count: 8
      }
    ],

    // 定制橱窗商品数据
    customProducts: [
      {
        id: 1,
        title: "宫廷桂花糕",
        era: "传统",
        region: "江南",
        price: "168",
        image: "../../../assets/images/product1.jpg",
        master_avatar: "../../../assets/images/master1.jpg",
        master_name: "王师傅"
      },
      {
        id: 2,
        title: "手工牛轧糖",
        era: "传统",
        region: "台湾",
        price: "98",
        image: "../../../assets/images/product2.jpg",
        master_avatar: "../../../assets/images/master2.jpg",
        master_name: "李师傅"
      },
      {
        id: 3,
        title: "国潮雪花酥",
        era: "国潮",
        region: "上海",
        price: "128",
        image: "../../../assets/images/product3.jpg",
        master_avatar: "../../../assets/images/master3.jpg",
        master_name: "张师傅"
      },
      {
        id: 4,
        title: "古法芝麻糖",
        era: "复古",
        region: "广东",
        price: "88",
        image: "../../../assets/images/product4.jpg",
        master_avatar: "../../../assets/images/master1.jpg",
        master_name: "王师傅"
      }
    ],

    // 筛选选项
    filterOptions: {
      era: ['全部', '传统', '现代', '复古', '国潮'],
      region: ['全部', '北京', '上海', '广东', '江南', '川味', '台湾'],
      flavor: ['全部', '甜', '咸', '酸', '辣', '酥', '脆', '软糯']
    },

    // 当前筛选状态
    activeFilter: {
      era: '全部',
      region: '全部',
      flavor: '全部'
    },

    // 浮动按钮状态
    showFabOptions: false
  },

  onLoad() {
    this.loadMastersList();
    this.loadCustomDemands();
    this.loadCustomProducts();
  },

  // 加载定制大师列表
  loadMastersList() {
    // 调用服务器API获取大师列表
    get('v1/masters').then(res => {
      console.log('获取大师列表成功:', res);
      if (res.code === 0 && res.data) {
        this.setData({
          mastersList: res.data.list
        });
      }
    }).catch(error => {
      console.error('获取大师列表失败:', error);
    });
  },

  // 加载定制需求列表
  loadCustomDemands() {
    // 模拟API调用
    setTimeout(() => {
      this.setData({
        customDemands: this.data.customDemands
      });
    }, 800);
  },

  // 加载定制橱窗商品
  loadCustomProducts() {
    // 模拟API调用
    setTimeout(() => {
      this.setData({
        customProducts: this.data.customProducts
      });
    }, 1000);
  },

  // 跳转到定制大师列表
  goToMasters() {
    wx.navigateTo({
      url: '/miniprogram/pages/snack/masters/masters'
    });
  },

  // 跳转到大师详情
  goToMasterDetail(e) {
    const masterId = e.currentTarget.dataset.masterId;
    wx.navigateTo({
      url: `/miniprogram/pages/snack/master-detail/master-detail?id=${masterId}`
    });
  },

  // 跳转到定制需求
  goToCustomDemands() {
    wx.navigateTo({
      url: '/miniprogram/pages/snack/demands/demands'
    });
  },

  // 跳转到需求详情
  goToDemandDetail(e) {
    const demandId = e.currentTarget.dataset.demandId;
    wx.navigateTo({
      url: `/miniprogram/pages/snack/demand/detail/detail?id=${demandId}`
    });
  },

  // 跳转到定制橱窗
  goToCustomWindow() {
    wx.navigateTo({
      url: '/miniprogram/pages/snack/window/window'
    });
  },

  // 跳转到商品详情
  goToProductDetail(e) {
    const productId = e.currentTarget.dataset.productId;
    wx.navigateTo({
      url: `/miniprogram/pages/snack/detail/detail?id=${productId}`
    });
  },

  // 筛选功能 - 时代背景
  selectEraFilter(e) {
    const era = e.currentTarget.dataset.era;
    this.setData({
      'activeFilter.era': era
    });
    this.filterProducts();
  },

  // 筛选功能 - 地域特征
  selectRegionFilter(e) {
    const region = e.currentTarget.dataset.region;
    this.setData({
      'activeFilter.region': region
    });
    this.filterProducts();
  },

  // 筛选功能 - 风味口感
  selectFlavorFilter(e) {
    const flavor = e.currentTarget.dataset.flavor;
    this.setData({
      'activeFilter.flavor': flavor
    });
    this.filterProducts();
  },

  // 执行商品筛选
  filterProducts() {
    // 这里应该根据筛选条件重新加载商品
    console.log('筛选条件：', this.data.activeFilter);
    
    // 显示加载状态
    wx.showLoading({
      title: '筛选中...'
    });

    // 模拟筛选过程
    setTimeout(() => {
      wx.hideLoading();
      // 这里应该调用API获取筛选后的商品
      this.loadCustomProducts();
    }, 500);
  },

  // 显示/隐藏浮动按钮选项
  showPublishFab() {
    this.setData({
      showFabOptions: !this.data.showFabOptions
    });
  },

  // 作为大师发布
  publishAsMaster() {
    console.log('点击了作为大师发布');
    
    // 关闭浮动菜单
    this.setData({
      showFabOptions: false
    });
    
    // 显示加载提示
    wx.showLoading({
      title: '检查中...',
    });
    
    // 检查大师资料是否完整
    const { get } = require('../../../utils/request.js');
    
    get('/user/master/profile')
      .then(res => {
        wx.hideLoading();
        
        if (res.code === 0 && res.data) {
          const masterProfile = res.data;
          
          // 检查关键资料是否完整
          if (!masterProfile.master_photo || 
              !masterProfile.professional_title || 
              !masterProfile.experience_years || 
              !masterProfile.bio || masterProfile.bio.length < 20 || 
              !masterProfile.specialties || masterProfile.specialties.length === 0) {
            // 资料不完整，引导用户完善
            wx.showModal({
              title: '提示',
              content: '您的大师资料还未完善，请先完善个人资料后再发布商品',
              showCancel: true,
              cancelText: '取消',
              confirmText: '去完善',
              success: (modalRes) => {
                if (modalRes.confirm) {
                  // 跳转到大师资料页面
                  wx.navigateTo({
                    url: '/pages/user/master/master',
                    success: () => {
                      console.log('成功跳转到大师资料页面');
                    },
                    fail: (err) => {
                      console.error('跳转失败:', err);
                      wx.showToast({
                        title: '页面跳转失败',
                        icon: 'none'
                      });
                    }
                  });
                }
              }
            });
          } else {
            // 资料完整，直接跳转到发布页面
            wx.showToast({
              title: '正在跳转...',
              icon: 'success',
              duration: 1000
            });
            
            setTimeout(() => {
              wx.navigateTo({
                url: '/pages/snack/publish/publish?category=snack',
                success: () => {
                  console.log('成功跳转到发布页面');
                },
                fail: (err) => {
                  console.error('跳转失败:', err);
                  wx.showToast({
                    title: '页面跳转失败',
                    icon: 'none'
                  });
                }
              });
            }, 1000);
          }
        } else {
          // 未找到大师资料，引导用户认证
          wx.showModal({
            title: '提示',
            content: '您还未认证为大师，请先完善大师资料',
            showCancel: true,
            cancelText: '取消',
            confirmText: '去认证',
            success: (modalRes) => {
              if (modalRes.confirm) {
                // 跳转到大师资料页面
                wx.navigateTo({
                  url: '/pages/user/master/master',
                  success: () => {
                    console.log('成功跳转到大师资料页面');
                  },
                  fail: (err) => {
                    console.error('跳转失败:', err);
                    wx.showToast({
                      title: '页面跳转失败',
                      icon: 'none'
                    });
                  }
                });
              }
            }
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('检查大师资料失败:', err);
        
        // 网络错误，引导用户检查网络或重试
        wx.showModal({
          title: '提示',
          content: '检查大师资料失败，请稍后重试或先完善大师资料',
          showCancel: true,
          cancelText: '取消',
          confirmText: '去完善',
          success: (modalRes) => {
            if (modalRes.confirm) {
              // 跳转到大师资料页面
              wx.navigateTo({
                url: '/pages/user/master/master',
                success: () => {
                  console.log('成功跳转到大师资料页面');
                },
                fail: (err) => {
                  console.error('跳转失败:', err);
                  wx.showToast({
                    title: '页面跳转失败',
                    icon: 'none'
                  });
                }
              });
            }
          }
        });
      });
  },

  // 作为用户发布需求
  publishAsUser() {
    console.log('点击了发布定制需求');
    
    // 关闭浮动菜单
    this.setData({
      showFabOptions: false
    });
    
    // 显示提示
    wx.showToast({
      title: '正在跳转...',
      icon: 'success',
      duration: 1500
    });
    
    // 直接跳转
    wx.navigateTo({
      url: '/pages/snack/demand/demand?category=snack',
      success: () => {
        console.log('成功跳转到需求发布页面');
      },
      fail: (err) => {
        console.error('跳转失败:', err);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 点击页面其他地方关闭浮动按钮
  onBlankTap() {
    if (this.data.showFabOptions) {
      this.setData({
        showFabOptions: false
      });
    }
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 阻止事件冒泡，不关闭浮动菜单
  },
});