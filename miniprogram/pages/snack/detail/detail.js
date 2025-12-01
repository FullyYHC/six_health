// pages/snack/detail/detail.js
const { get, post } = require('../../../utils/request.js');
const { requireLogin } = require('../../../utils/auth.js');

Page({
  data: {
    productId: null,
    productDetail: null,
    sellerProducts: [],
    showContactSeller: false,
    contactInfo: {
      message: ''
    }
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        productId: options.id
      });
      
      this.loadProductDetail();
    }
  },

  // 加载商品详情
  loadProductDetail() {
    get(`/products/${this.data.productId}`)
      .then(res => {
        this.setData({
          productDetail: res.data
        });
        
        // 加载卖家的其他商品
        this.loadSellerProducts(res.data.seller.id);
      })
      .catch(err => {
        console.error('加载商品详情失败', err);
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
  },

  // 加载卖家的其他商品
  loadSellerProducts(sellerId) {
    get('/products', {
      seller_id: sellerId,
      page: 1,
      page_size: 5
    })
      .then(res => {
        // 过滤掉当前商品
        const otherProducts = res.data.list.filter(item => item.id != this.data.productId);
        this.setData({
          sellerProducts: otherProducts
        });
      })
      .catch(err => {
        console.error('加载卖家商品失败', err);
      });
  },

  // 预览图片
  previewImage(e) {
    const urls = this.data.productDetail.images;
    const current = e.currentTarget.dataset.src;
    
    wx.previewImage({
      current: current,
      urls: urls
    });
  },

  // 收藏商品
  toggleFavorite() {
    requireLogin(() => {
      const isFavorited = this.data.productDetail.is_favorited;
      const url = `/products/${this.data.productId}/${isFavorited ? 'unfavorite' : 'favorite'}`;
      
      post(url)
        .then(res => {
          if (res.code === 0) {
            const productDetail = this.data.productDetail;
            productDetail.is_favorited = !isFavorited;
            
            this.setData({
              productDetail: productDetail
            });
            
            wx.showToast({
              title: isFavorited ? '已取消收藏' : '已收藏',
              icon: 'success'
            });
          }
        })
        .catch(err => {
          console.error('收藏操作失败', err);
          wx.showToast({
            title: '操作失败',
            icon: 'none'
          });
        });
    });
  },

  // 联系卖家
  contactSeller() {
    requireLogin(() => {
      this.setData({
        showContactSeller: true
      });
    });
  },

  // 关闭联系卖家弹窗
  closeContactSeller() {
    this.setData({
      showContactSeller: false,
      contactInfo: {
        message: ''
      }
    });
  },

  // 输入联系信息
  onContactInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`contactInfo.${field}`]: value
    });
  },

  // 发送联系信息
  sendContactMessage() {
    if (!this.data.contactInfo.message.trim()) {
      wx.showToast({
        title: '请输入消息内容',
        icon: 'none'
      });
      return;
    }
    
    // 这里应该调用联系卖家的接口
    // 为了简化示例，直接显示成功消息
    wx.showToast({
      title: '消息已发送',
      icon: 'success'
    });
    
    this.closeContactSeller();
  },

  // 立即购买
  buyNow() {
    requireLogin(() => {
      wx.navigateTo({
        url: `/miniprogram/pages/order/confirm/confirm?product_id=${this.data.productId}`
      });
    });
  },

  // 跳转到卖家店铺
  goToSellerShop() {
    wx.navigateTo({
      url: `/miniprogram/pages/snack/list/list?seller_id=${this.data.productDetail.seller.id}`
    });
  },

  // 跳转到商品详情
  goToProductDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/miniprogram/pages/snack/detail/detail?id=${id}`
    });
  }
});