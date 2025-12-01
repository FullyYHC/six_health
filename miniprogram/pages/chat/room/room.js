// pages/chat/room/room.js
const { get, post } = require('../../../utils/request.js');
const { requireLogin } = require('../../../utils/auth.js');

Page({
  data: {
    conversationId: null,
    peerUserId: null,
    peerUser: null,
    messageList: [],
    messageContent: '',
    loading: false,
    hasMore: true,
    page: 1,
    pageSize: 20,
    scrollTop: 0,
    socketOpen: false,
    socketTask: null
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        conversationId: options.id
      });
    }
    
    if (options.peer_user_id) {
      this.setData({
        peerUserId: options.peer_user_id
      });
    }
    
    // 加载聊天记录
    this.loadMessages();
    
    // 连接WebSocket
    this.connectWebSocket();
  },

  onUnload() {
    // 页面卸载时关闭WebSocket连接
    if (this.data.socketTask) {
      this.data.socketTask.close();
    }
  },

  // 加载聊天记录
  loadMessages(reset = false) {
    if (this.data.loading) return;
    
    if (reset) {
      this.setData({
        page: 1,
        messageList: [],
        hasMore: true
      });
    }
    
    if (!this.data.hasMore) return;
    
    this.setData({
      loading: true
    });
    
    const params = {
      before_id: reset ? null : (this.data.messageList.length > 0 ? this.data.messageList[0].id : null),
      limit: this.data.pageSize
    };
    
    get(`/conversations/${this.data.conversationId}/messages`, params)
      .then(res => {
        const newMessages = reset ? res.data.messages : [...res.data.messages, ...this.data.messageList];
        const hasMore = res.data.has_more;
        
        this.setData({
          messageList: newMessages,
          hasMore: hasMore,
          loading: false,
          page: this.data.page + 1
        });
        
        // 滚动到底部
        if (reset) {
          this.scrollToBottom();
        }
      })
      .catch(err => {
        console.error('加载聊天记录失败', err);
        this.setData({
          loading: false
        });
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
  },

  // 连接WebSocket
  connectWebSocket() {
    const app = getApp();
    const url = `${app.globalData.baseUrl.replace('https', 'wss')}/ws?token=${app.globalData.token}`;
    
    const socketTask = wx.connectSocket({
      url: url,
      header: {
        'Authorization': `Bearer ${app.globalData.token}`
      }
    });
    
    socketTask.onOpen(() => {
      console.log('WebSocket连接已打开');
      this.setData({
        socketOpen: true,
        socketTask: socketTask
      });
    });
    
    socketTask.onMessage((res) => {
      console.log('收到WebSocket消息', res);
      const message = JSON.parse(res.data);
      
      // 如果是当前会话的消息，添加到消息列表
      if (message.conversation_id === this.data.conversationId) {
        const newMessages = [...this.data.messageList, message];
        this.setData({
          messageList: newMessages
        });
        
        // 滚动到底部
        this.scrollToBottom();
      }
    });
    
    socketTask.onError((err) => {
      console.error('WebSocket连接错误', err);
      this.setData({
        socketOpen: false
      });
    });
    
    socketTask.onClose(() => {
      console.log('WebSocket连接已关闭');
      this.setData({
        socketOpen: false
      });
    });
  },

  // 发送消息
  sendMessage() {
    if (!this.data.messageContent.trim()) {
      wx.showToast({
        title: '请输入消息内容',
        icon: 'none'
      });
      return;
    }
    
    // 构造消息数据
    const messageData = {
      to_user_id: this.data.peerUserId,
      message_type: 'text',
      content: this.data.messageContent
    };
    
    // 通过WebSocket发送消息
    if (this.data.socketOpen) {
      this.data.socketTask.send({
        data: JSON.stringify(messageData)
      });
      
      // 清空输入框
      this.setData({
        messageContent: ''
      });
    } else {
      // WebSocket未连接，通过HTTP发送
      post('/messages/send', messageData)
        .then(res => {
          if (res.code === 0) {
            // 添加到消息列表
            const newMessage = {
              id: res.data.message_id,
              from_user_id: getApp().globalData.userInfo.id,
              to_user_id: this.data.peerUserId,
              message_type: 'text',
              content: this.data.messageContent,
              send_time: new Date().toISOString()
            };
            
            const newMessages = [...this.data.messageList, newMessage];
            this.setData({
              messageList: newMessages,
              messageContent: ''
            });
            
            // 滚动到底部
            this.scrollToBottom();
          } else {
            wx.showToast({
              title: res.message || '发送失败',
              icon: 'none'
            });
          }
        })
        .catch(err => {
          console.error('发送消息失败', err);
          wx.showToast({
            title: '发送失败',
            icon: 'none'
          });
        });
    }
  },

  // 输入消息内容
  onInput(e) {
    this.setData({
      messageContent: e.detail.value
    });
  },

  // 滚动到底部
  scrollToBottom() {
    this.setData({
      scrollTop: 999999
    });
  },

  // 下拉刷新加载更多历史消息
  onScrollToUpper() {
    this.loadMessages();
  }
});