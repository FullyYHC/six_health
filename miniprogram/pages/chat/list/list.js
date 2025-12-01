// pages/chat/list/list.js
const { get } = require('../../../utils/request.js');
const { requireLogin } = require('../../../utils/auth.js');

Page({
  data: {
    conversationList: [],
    loading: false
  },

  onLoad() {
    // 加载会话列表
    this.loadConversationList();
  },

  onShow() {
    // 页面显示时刷新会话列表
    this.loadConversationList();
  },

  // 加载会话列表
  loadConversationList() {
    if (this.data.loading) return;
    
    this.setData({
      loading: true
    });
    
    get('/conversations')
      .then(res => {
        this.setData({
          conversationList: res.data.list,
          loading: false
        });
      })
      .catch(err => {
        console.error('加载会话列表失败', err);
        this.setData({
          loading: false
        });
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
  },

  // 跳转到聊天室
  goToChatRoom(e) {
    const id = e.currentTarget.dataset.id;
    const peerUserId = e.currentTarget.dataset.peerUserId;
    
    wx.navigateTo({
      url: `/miniprogram/pages/chat/room/room?id=${id}&peer_user_id=${peerUserId}`
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadConversationList();
    wx.stopPullDownRefresh();
  }
});