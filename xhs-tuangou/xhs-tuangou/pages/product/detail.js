const api = require('../../utils/api');
const { formatPrice, formatExpiry } = require('../../utils/format');

Page({
  data: {
    productId: '',
    product: null,
    store: null,
    validityText: '',
    showNotes: false,
    followed: false,
  },

  onLoad(options) {
    const productId = options.id || 'p001';
    this.setData({ productId });
    this.loadData(productId);
  },

  loadData(productId) {
    xhs.showLoading({ title: '加载中' });
    api.getProductDetail(productId)
      .then(({ product, store }) => {
        xhs.hideLoading();
        const p = {
          ...product,
          groupPrice: formatPrice(product.groupPrice),
          originalPrice: formatPrice(product.originalPrice),
        };
        const validityText = formatExpiry(
          product.validityType,
          product.validityDays,
          product.validityStart,
          product.validityEnd
        );
        this.setData({ product: p, store, validityText });
      })
      .catch(() => {
        xhs.hideLoading();
        xhs.showToast({ title: '加载失败', icon: 'none' });
      });
  },

  toggleNotes() {
    this.setData({ showNotes: !this.data.showNotes });
  },

  viewStores() {
    xhs.showToast({ title: '查看适用门店', icon: 'none' });
  },

  toggleFollow() {
    this.setData({ followed: !this.data.followed });
    xhs.showToast({
      title: this.data.followed ? '已关注商家' : '已取消关注',
      icon: 'none',
    });
  },

  onBuy() {
    const app = getApp();
    if (!app.checkLogin()) return;
    const { productId } = this.data;
    xhs.navigateTo({ url: '/pages/order/confirm?productId=' + productId });
  },
});
