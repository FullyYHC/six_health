// index.js
const { get } = require('../../utils/request.js');
const { requireLogin } = require('../../utils/auth.js');

Page({
  data: {
    userInfo: null,
    statistics: {
      totalProducts: 0,
      totalDemands: 0,
      totalOrders: 0
    },
    categories: [
      {
        id: 'snack',
        name: '零食定售',
        icon: '../../assets/icons/snack-category.png',
        color: '#FF9900'
      },
      {
        id: 'elderly',
        name: '银发服务',
        icon: '../../assets/icons/elderly-category.png',
        color: '#00CCFF'
      },
      {
        id: 'food',
        name: '美食定制',
        icon: '../../assets/icons/food-category.png',
        color: '#FF6666'
      },
      {
        id: 'vehicle',
        name: '载具保养',
        icon: '../../assets/icons/vehicle-category.png',
        color: '#66CC66'
      }
    ],
    featuredProducts: [],
    featuredDemands: [],
    searchKeyword: '',
    announcements: [
      {
        id: 1,
        title: '平台新规上线，保障交易安全',
        time: '2024-01-15'
      },
      {
        id: 2,
        title: '春节活动即将开启，多重优惠等你来',
        time: '2024-01-10'
      }
    ]
  },

  onLoad() {
    // 页面加载时检查登录状态
    this.checkLoginStatus();
  },

  onShow() {
    // 页面显示时刷新数据
    this.loadStatistics();
    this.loadFeaturedProducts();
    this.loadFeaturedDemands();
  },

  // 检查登录状态
  checkLoginStatus() {
    const app = getApp();
    if (app.globalData.userInfo) {
      this.setData({
        userInfo: app.globalData.userInfo
      });
    }
  },

  // 加载统计数据
  loadStatistics() {
    // 首页允许未登录用户访问，但只在登录后加载数据
    if (getApp().globalData.token) {
      get('/statistics/home')
        .then(res => {
          this.setData({
            statistics: {
              totalProducts: res.data.total_products || 0,
              totalDemands: res.data.total_demands || 0,
              totalOrders: res.data.total_orders || 0
            }
          });
        })
        .catch(err => {
          console.error('加载统计数据失败', err);
        });
    }
  },

  // 加载推荐商品
  loadFeaturedProducts() {
    // 首页允许未登录用户访问，但只在登录后加载数据
    if (getApp().globalData.token) {
      get('/products', {
        page: 1,
        page_size: 5,
        sort: 'sales_count'
      })
        .then(res => {
          this.setData({
            featuredProducts: res.data.list || []
          });
        })
        .catch(err => {
          console.error('加载推荐商品失败', err);
        });
    }
  },

  // 加载推荐需求
  loadFeaturedDemands() {
    // 首页允许未登录用户访问，但只在登录后加载数据
    if (getApp().globalData.token) {
      get('/demands', {
        page: 1,
        page_size: 5
      })
        .then(res => {
          this.setData({
            featuredDemands: res.data.list || []
          });
        })
        .catch(err => {
          console.error('加载推荐需求失败', err);
        });
    }
  },

  // 跳转到分类页面
  goToCategory(e) {
    const category = e.currentTarget.dataset.category;
    wx.navigateTo({
      url: `/miniprogram/pages/${category}/list/list`
    });
  },

  // 跳转到商品详情
  goToProductDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/miniprogram/pages/snack/detail/detail?id=${id}`
    });
  },

  // 跳转到需求详情
  goToDemandDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/miniprogram/pages/snack/demand/detail/detail?id=${id}`
    });
  },

  // 跳转到用户中心
  goToUserCenter() {
    wx.navigateTo({
      url: '/miniprogram/pages/user/index/index'
    });
  },

  // 搜索输入处理
  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    });
  },

  // 搜索确认处理
  onSearchConfirm(e) {
    const keyword = e.detail.value;
    if (keyword) {
      // 跳转到搜索结果页面
      wx.navigateTo({
        url: `/miniprogram/pages/snack/list/list?keyword=${encodeURIComponent(keyword)}`
      });
    }
  }
});