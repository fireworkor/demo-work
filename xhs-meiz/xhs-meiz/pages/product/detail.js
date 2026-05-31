var mockData = require('../../data/mock');

Page({
  data: {
    product: {},
    store: mockData.store,
    coverList: ['0', '1', '2'],
    noticeExpanded: false
  },

  onLoad: function(options) {
    var id = options.id;
    var product = mockData.products.filter(function(p) {
      return p.id === id;
    })[0];
    if (!product) {
      xhs.showToast({ title: '商品不存在', icon: 'none' });
      return;
    }
    this.setData({ product: product });
    // 设置导航栏标题
    xhs.setNavigationBarTitle({ title: product.name });
  },

  toggleNotice: function() {
    this.setData({ noticeExpanded: !this.data.noticeExpanded });
  },

  openMap: function() {
    xhs.openLocation({
      name: this.data.store.name,
      address: this.data.store.address,
      latitude: 31.23,
      longitude: 121.47
    });
  },

  goCheckout: function() {
    if (!this.data.product.id) return;
    xhs.navigateTo({
      url: '/pages/order/checkout?productId=' + this.data.product.id
    });
  }
});
