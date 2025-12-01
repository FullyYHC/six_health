Page({
  data: {
    faqs: [
      {
        id: 1,
        question: '如何注册账号？',
        answer: '您可以通过微信授权登录的方式注册账号。首次使用时，系统会自动为您创建账户。'
      },
      {
        id: 2,
        question: '如何发布商品？',
        answer: '进入"我的"页面，点击"我的商品"，然后点击右上角"+"按钮即可发布新商品。'
      },
      {
        id: 3,
        question: '如何购买商品？',
        answer: '在商品列表或详情页面点击"立即购买"按钮，确认订单信息后完成支付即可。'
      },
      {
        id: 4,
        question: '如何发布需求？',
        answer: '在首页或分类页面点击"发布需求"按钮，填写相关信息并提交即可。'
      },
      {
        id: 5,
        question: '如何联系客服？',
        answer: '您可以在"我的"页面找到"联系客服"选项，或直接拨打我们的客服热线：400-123-4567。'
      },
      {
        id: 6,
        question: '如何申请退款？',
        answer: '在订单详情页面点击"申请退款"按钮，填写退款原因并提交申请，等待审核通过后即可退款。'
      }
    ],
    activeIndex: -1
  },

  // 展开/收起FAQ
  toggleFAQ(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      activeIndex: this.data.activeIndex === index ? -1 : index
    });
  },

  // 联系客服
  contactSupport() {
    wx.showModal({
      title: '联系客服',
      content: '客服热线：400-123-4567\\n服务时间：周一至周日 9:00-21:00',
      showCancel: true,
      confirmText: '拨打',
      success: (res) => {
        if (res.confirm) {
          wx.makePhoneCall({
            phoneNumber: '400-123-4567'
          });
        }
      }
    });
  },

  // 查看用户协议
  viewAgreement() {
    wx.navigateTo({
      url: '/miniprogram/pages/help/agreement/agreement'
    });
  },

  // 查看隐私政策
  viewPrivacy() {
    wx.navigateTo({
      url: '/miniprogram/pages/help/privacy/privacy'
    });
  }
});