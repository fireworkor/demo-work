const api = require('../../utils/api');
const { formatPrice } = require('../../utils/format');

Page({
  data: {
    productId: '',
    product: null,
    store: null,
    quantity: 1,
    maxQty: 5,
    phone: '',
    couponDiscount: 0,
    productTotal: '0',
    totalAmount: '0',
  },

  onLoad(options) {
    const productId = options.productId || 'p001';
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
        this.setData({
          product: p,
          store,
          maxQty: product.maxPerOrder || 5,
          _rawPrice: product.groupPrice,
        });
        this._calcTotal();
      })
      .catch(() => {
        xhs.hideLoading();
        xhs.showToast({ title: '加载失败', icon: 'none' });
      });
  },

  _calcTotal() {
    const { quantity, couponDiscount } = this.data;
    const price = this.data._rawPrice || 0;
    const total = Math.max(0, quantity * price - couponDiscount);
    this.setData({
      productTotal: formatPrice(quantity * price),
      totalAmount: formatPrice(total),
    });
  },

  increaseQty() {
    const { quantity, maxQty } = this.data;
    if (quantity >= maxQty) {
      xhs.showToast({ title: '已达最大购买份数', icon: 'none' });
      return;
    }
    this.setData({ quantity: quantity + 1 });
    this._calcTotal();
  },

  decreaseQty() {
    const { quantity } = this.data;
    if (quantity <= 1) return;
    this.setData({ quantity: quantity - 1 });
    this._calcTotal();
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },

  fillPhone() {
    // 调用小红书获取手机号授权
    xhs.showToast({ title: '获取手机号功能需真机授权', icon: 'none' });
  },

  selectCoupon() {
    xhs.showToast({ title: '暂无可用优惠券', icon: 'none' });
  },

  viewStores() {
    xhs.showToast({ title: '查看适用门店', icon: 'none' });
  },

  viewNotes() {
    const { product } = this.data;
    if (!product) return;
    xhs.showModal({
      title: '购买须知',
      content: product.purchaseNotes || '请在有效期内使用',
      showCancel: false,
      confirmText: '我知道了',
    });
  },

  onPay() {
    const { phone, quantity, totalAmount } = this.data;
    if (!phone || phone.length !== 11) {
      xhs.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }

    xhs.showLoading({ title: '创建订单...' });

    api.createOrder({
      productId: this.data.productId,
      quantity,
      phone,
      totalAmount: this.data._rawPrice * quantity,
    })
      .then((res) => {
        xhs.hideLoading();
        // 模拟支付成功直接跳转（真实场景调用 xhs.requestPayment）
        xhs.showToast({ title: '支付成功', icon: 'success' });
        setTimeout(() => {
          xhs.redirectTo({ url: '/pages/order/detail?id=' + res.orderId });
        }, 1200);
      })
      .catch(() => {
        xhs.hideLoading();
      });
  },
});
