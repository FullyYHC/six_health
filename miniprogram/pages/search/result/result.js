Page({
  data: {
    keyword: '',
    products: [],
    demands: [],
    activeTab: 'product', // product 或 demand
    page: 1,
    pageSize: 10,
    hasMore: true
  },

  onLoad(options) {
    if (options.keyword) {
      const keyword = decodeURIComponent(options.keyword);
      this.setData({
        keyword: keyword
      });
      this.searchProducts(keyword);
    }
  },

  // 搜索商品
  searchProducts(keyword) {
    wx.request({
      url: getApp().globalData.baseUrl + '/products',
      method: 'GET',
      data: {
        keyword: keyword,
        page: this.data.page,
        page_size: this.data.pageSize
      },
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      success: (res) => {
        if (res.data.code === 0) {
          this.setData({
            products: res.data.data.list,
            hasMore: res.data.data.list.length === this.data.pageSize
          });
        } else {
          wx.showToast({
            title: res.data.message,
            icon: 'none'
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '搜索商品失败',
          icon: 'none'
        });
      }
    });
  },

  // 搜索需求
  searchDemands(keyword) {
    wx.request({
      url: getApp().globalData.baseUrl + '/demands',
      method: 'GET',
      data: {
        keyword: keyword,
        page: this.data.page,
        page_size: this.data.pageSize
      },
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      success: (res) => {
        if (res.data.code === 0) {
          this.setData({
            demands: res.data.data.list,
            hasMore: res.data.data.list.length === this.data.pageSize
          });
        } else {
          wx.showToast({
            title: res.data.message,
            icon: 'none'
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '搜索需求失败',
          icon: 'none'
        });
      }
    });
  },

  // 切换标签页
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      activeTab: tab,
      page: 1,
      hasMore: true
    });

    if (tab === 'product') {
      this.searchProducts(this.data.keyword);
    } else {
      this.searchDemands(this.data.keyword);
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({
      page: 1
    });
    
    if (this.data.activeTab === 'product') {
      this.searchProducts(this.data.keyword);
    } else {
      this.searchDemands(this.data.keyword);
    }
    
    wx.stopPullDownRefresh();
  },

  // 上拉加载更多
  onReachBottom() {
    if (!this.data.hasMore) return;
    
    this.setData({
      page: this.data.page + 1
    });
    
    const requestData = {
      keyword: this.data.keyword,
      page: this.data.page,
      page_size: this.data.pageSize
    };
    
    const url = this.data.activeTab === 'product' 
      ? getApp().globalData.baseUrl + '/products'
      : getApp().globalData.baseUrl + '/demands';
      
    wx.request({
      url: url,
      method: 'GET',
      data: requestData,
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      success: (res) => {
        if (res.data.code === 0) {
          const newData = res.data.data.list;
          const hasMore = newData.length === this.data.pageSize;
          
          if (this.data.activeTab === 'product') {
            this.setData({
              products: [...this.data.products, ...newData],
              hasMore: hasMore
            });
          } else {
            this.setData({
              demands: [...this.data.demands, ...newData],
              hasMore: hasMore
            });
          }
        } else {
          wx.showToast({
            title: res.data.message,
            icon: 'none'
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '加载更多失败',
          icon: 'none'
        });
      }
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
  }
});