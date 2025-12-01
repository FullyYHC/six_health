// pages/snack/demand/list/list.js
const { get } = require('../../../../utils/request.js');
const { requireLogin } = require('../../../../utils/auth.js');

Page({
  data: {
    category: 'snack',
    demandList: [],
    page: 1,
    pageSize: 10,
    total: 0,
    hasMore: true,
    loading: false,
    searchKeyword: '',
    budgetRange: ['', ''],
    sortBy: 'created_at', // created_at, budget_asc, budget_desc
    sortOptions: [
      { value: 'created_at', label: '最新发布' },
      { value: 'budget_asc', label: '预算最低' },
      { value: 'budget_desc', label: '预算最高' }
    ],
    selectedSort: 0
  },

  onLoad(options) {
    if (options.category) {
      this.setData({
        category: options.category
      });
    }
    
    // 加载需求列表
    this.loadDemandList();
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
      category: this.data.category,
      page: this.data.page,
      page_size: this.data.pageSize,
      sort: this.data.sortBy
    };
    
    if (this.data.searchKeyword) {
      params.keyword = this.data.searchKeyword;
    }
    
    if (this.data.budgetRange[0]) {
      params.budget_min = parseFloat(this.data.budgetRange[0]);
    }
    
    if (this.data.budgetRange[1]) {
      params.budget_max = parseFloat(this.data.budgetRange[1]);
    }
    
    get('/demands', params)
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

  // 搜索
  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    });
  },

  // 执行搜索
  onSearch() {
    this.setData({
      page: 1,
      demandList: []
    });
    
    this.loadDemandList(true);
  },

  // 预算范围变化
  onBudgetChange(e) {
    const index = e.currentTarget.dataset.index;
    const value = e.detail.value;
    
    this.setData({
      [`budgetRange[${index}]`]: value
    });
  },

  // 选择排序方式
  selectSort(e) {
    const index = e.currentTarget.dataset.index;
    const sortOption = this.data.sortOptions[index];
    
    this.setData({
      selectedSort: index,
      sortBy: sortOption.value,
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

  // 发布需求
  publishDemand() {
    requireLogin(() => {
      wx.navigateTo({
        url: '/miniprogram/pages/snack/demand/demand?category=' + this.data.category
      });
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