// pages/user/wallet/wallet.js
const { get } = require('../../../utils/request.js');
const { requireLogin } = require('../../../utils/auth.js');

Page({
  data: {
    walletInfo: {
      balance: 0,
      frozen_amount: 0,
      total_income: 0,
      total_expense: 0
    },
    transactionList: [],
    page: 1,
    pageSize: 10,
    total: 0,
    hasMore: true,
    loading: false
  },

  onLoad() {
    // 加载钱包信息
    this.loadWalletInfo();
    
    // 加载交易记录
    this.loadTransactions();
  },

  // 加载钱包信息
  loadWalletInfo() {
    get('/transactions/wallet')
      .then(res => {
        this.setData({
          walletInfo: res.data
        });
      })
      .catch(err => {
        console.error('加载钱包信息失败', err);
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
  },

  // 加载交易记录
  loadTransactions(reset = false) {
    if (this.data.loading) return;
    
    if (reset) {
      this.setData({
        page: 1,
        transactionList: [],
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
    
    get('/transactions/my', params)
      .then(res => {
        const newList = reset ? res.data.list : [...this.data.transactionList, ...res.data.list];
        const hasMore = newList.length < res.data.total;
        
        this.setData({
          transactionList: newList,
          total: res.data.total,
          page: this.data.page + 1,
          hasMore: hasMore,
          loading: false
        });
      })
      .catch(err => {
        console.error('加载交易记录失败', err);
        this.setData({
          loading: false
        });
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
  },

  // 提现
  withdraw() {
    wx.navigateTo({
      url: '/miniprogram/pages/user/withdraw/withdraw'
    });
  },

  // 上拉加载更多
  onReachBottom() {
    this.loadTransactions();
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadWalletInfo();
    this.loadTransactions(true);
    wx.stopPullDownRefresh();
  }
});