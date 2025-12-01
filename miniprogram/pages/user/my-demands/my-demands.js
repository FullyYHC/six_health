// pages/user/my-demands/my-demands.js
const { get } = require('../../../utils/request.js');
const { requireLogin } = require('../../../utils/auth.js');

Page({
  data: {
    demandList: [],
    page: 1,
    pageSize: 10,
    total: 0,
    hasMore: true,
    loading: false,
    status: '' // all, pending, matched, completed, cancelled
  },

  onLoad() {
    this.loadDemandList(true);
  },

  // 加载需求列表
  loadDemandList(reset = false) {
    if (this.data.loading) return;
    
    if (reset) {
      this.setData({
        page: 1,
        demandList: [],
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
    
    get('/demands/my', params)
      .then(res => {
        const newList = reset ? res.data.list : [...this.data.demandList, ...res.data.list];
        const hasMore = newList.length < res.data.total;
        
        this.setData({
          demandList: newList,
          total: res.data.total,
          page: this.data.page + 1,
          hasMore: hasMore,
          loading: false
        });
      })
      .catch(err => {
        console.error('加载需求列表失败', err);
        this.setData({
          loading: false
        });
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
  },

  // 切换状态筛选
  switchStatus(e) {
    const status = e.currentTarget.dataset.status;
    
    this.setData({
      status: status,
      page: 1,
      demandList: []
    });
    
    this.loadDemandList(true);
  },

  // 跳转到需求详情
  goToDemandDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/miniprogram/pages/snack/demand/detail/detail?id=${id}`
    });
  },

  // 发布新需求
  publishDemand() {
    wx.navigateTo({
      url: '/miniprogram/pages/snack/demand/demand'
    });
  },

  // 上拉加载更多
  onReachBottom() {
    this.loadDemandList();
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadDemandList(true);
    wx.stopPullDownRefresh();
  }
});