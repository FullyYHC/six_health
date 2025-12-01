// pages/order/list/list.js
const { get } = require('../../../utils/request.js');
const { requireLogin } = require('../../../utils/auth.js');

Page({
  data: {
    orderList: [],
    page: 1,
    pageSize: 10,
    total: 0,
    hasMore: true,
    loading: false,
    orderType: 'buy', // buy: 我购买的, sell: 我卖出的
    status: '', // all: 全部, pending_payment: 待支付, paid: 已支付, in_progress: 进行中, completed: 已完成, cancelled: 已取消
    statusOptions: [
      { value: '', label: '全部' },
      { value: 'pending_payment', label: '待支付' },
      { value: 'paid', label: '已支付' },
      { value: 'in_progress', label: '进行中' },
      { value: 'completed', label: '已完成' },
      { value: 'cancelled', label: '已取消' }
    ],
    selectedStatus: 0
  },

  onLoad(options) {
    if (options.type) {
      this.setData({
        orderType: options.type
      });
    }
    
    // 加载订单列表
    this.loadOrderList();
  },

  // 切换订单类型
  switchOrderType(e) {
    const type = e.currentTarget.dataset.type;
    
    this.setData({
      orderType: type,
      page: 1,
      orderList: []
    });
    
    this.loadOrderList(true);
  },

  // 选择状态筛选
  selectStatus(e) {
    const index = e.currentTarget.dataset.index;
    const statusOption = this.data.statusOptions[index];
    
    this.setData({
      selectedStatus: index,
      status: statusOption.value,
      page: 1,
      orderList: []
    });
    
    this.loadOrderList(true);
  },

  // 加载订单列表
  loadOrderList(reset = false) {
    if (this.data.loading) return;
    
    if (reset) {
      this.setData({
        page: 1,
        orderList: [],
        hasMore: true
      });
    }
    
    if (!this.data.hasMore) return;
    
    this.setData({
      loading: true
    });
    
    const params = {
      type: this.data.orderType,
      page: this.data.page,
      page_size: this.data.pageSize
    };
    
    if (this.data.status) {
      params.status = this.data.status;
    }
    
    get('/orders', params)
      .then(res => {
        const newList = reset ? res.data.list : [...this.data.orderList, ...res.data.list];
        const hasMore = newList.length < res.data.total;
        
        this.setData({
          orderList: newList,
          total: res.data.total,
          page: this.data.page + 1,
          hasMore: hasMore,
          loading: false
        });
      })
      .catch(err => {
        console.error('加载订单列表失败', err);
        this.setData({
          loading: false
        });
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
  },

  // 跳转到订单详情
  goToOrderDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/miniprogram/pages/order/detail/detail?id=${id}`
    });
  },

  // 上拉加载更多
  onReachBottom() {
    this.loadOrderList();
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadOrderList(true);
    wx.stopPullDownRefresh();
  }
});