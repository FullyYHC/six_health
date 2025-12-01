// pages/user/my-products/my-products.js
const { get } = require('../../../utils/request.js');

Page({
  data: {
    productList: [],
    page: 1,
    pageSize: 10,
    total: 0,
    hasMore: true,
    loading: false,
    status: '', // all: 全部, draft: 草稿, pending: 待审核, online: 已上架, offline: 已下架
    statusOptions: [
      { value: '', label: '全部' },
      { value: 'draft', label: '草稿' },
      { value: 'pending', label: '待审核' },
      { value: 'online', label: '已上架' },
      { value: 'offline', label: '已下架' }
    ],
    selectedStatus: 0
  },

  onLoad() {
    // 加载商品列表
    this.loadProductList();
  },

  // 选择状态筛选
  selectStatus(e) {
    const index = e.currentTarget.dataset.index;
    const statusOption = this.data.statusOptions[index];
    
    this.setData({
      selectedStatus: index,
      status: statusOption.value,
      page: 1,
      productList: []
    });
    
    this.loadProductList(true);
  },

  // 加载商品列表
  loadProductList(reset = false) {
    if (this.data.loading) return;
    
    if (reset) {
      this.setData({
        page: 1,
        productList: [],
        hasMore: true
      });
    }
    
    if (!this.data.hasMore) return;
    
    this.setData({
      loading: true
    });
    
    const params = {
      page: this.data.page,
      page_size: this.data.pageSize
    };
    
    if (this.data.status) {
      params.status = this.data.status;
    }
    
    get('/products/my', params)
      .then(res => {
        const newList = reset ? res.data.list : [...this.data.productList, ...res.data.list];
        const hasMore = newList.length < res.data.total;
        
        this.setData({
          productList: newList,
          total: res.data.total,
          page: this.data.page + 1,
          hasMore: hasMore,
          loading: false
        });
      })
      .catch(err => {
        console.error('加载商品列表失败', err);
        this.setData({
          loading: false
        });
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
  },

  // 跳转到商品详情
  goToProductDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/miniprogram/pages/snack/detail/detail?id=${id}`
    });
  },

  // 发布新商品
  publishProduct() {
    wx.navigateTo({
      url: '/miniprogram/pages/snack/publish/publish'
    });
  },

  // 上拉加载更多
  onReachBottom() {
    this.loadProductList();
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadProductList(true);
    wx.stopPullDownRefresh();
  }
});