const api = require('../../utils/api');
const { formatDistance, formatPrice } = require('../../utils/format');

Page({
  data: {
    city: '上海',
    banners: [],
    categories: [],
    stores: [],
    featuredProducts: [],
    loading: false,
    errorMsg: '',
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    // 从登录页返回时刷新
  },

  onPullDownRefresh() {
    this.loadData().then(() => {
      xhs.stopPullDownRefresh();
    });
  },

  loadData() {
    this.setData({ loading: true, errorMsg: '' });
    var errorCount = 0;
    var self = this;

    function onError(label, e) {
      errorCount++;
      var msg = (e && (e.errMsg || e.message || JSON.stringify(e))) || '未知错误';
      console.error('[Home] ' + label + ' 失败:', msg);
      self.setData({ errorMsg: label + ': ' + msg });
    }

    var p1 = api.getBanners()
      .then(function(banners) { self.setData({ banners: banners || [] }); })
      .catch(function(e) { onError('Banner', e); });

    var p2 = api.getCategories()
      .then(function(categories) { self.setData({ categories: categories || [] }); })
      .catch(function(e) { onError('Category', e); });

    var p3 = api.getNearbyStores()
      .then(function(res) {
        var stores = (res.list || []).map(function(s) {
          return Object.assign({}, s, {
            distanceText: formatDistance(s.distance),
            minPrice: formatPrice(s.minPrice),
          });
        });
        self.setData({ stores: stores });
      })
      .catch(function(e) { onError('Store', e); });

    var p4 = api.getFeaturedProducts()
      .then(function(list) {
        var featuredProducts = (list || []).map(function(p) {
          return Object.assign({}, p, {
            groupPrice: formatPrice(p.groupPrice),
            originalPrice: formatPrice(p.originalPrice),
          });
        });
        self.setData({ featuredProducts: featuredProducts });
      })
      .catch(function(e) { onError('Product', e); });

    return Promise.all([p1, p2, p3, p4])
      .then(function() { self.setData({ loading: false }); })
      .catch(function() { self.setData({ loading: false }); });
  },

  onBannerTap(e) {
    const item = e.currentTarget.dataset.item;
    if (item.linkType === 'product') {
      xhs.navigateTo({ url: '/pages/product/detail?id=' + item.linkId });
    } else if (item.linkType === 'store') {
      xhs.navigateTo({ url: '/pages/store/detail?id=' + item.linkId });
    }
  },

  onCategoryTap(e) {
    const cat = e.currentTarget.dataset.cat;
    xhs.showToast({ title: cat.name + ' 分类', icon: 'none' });
  },

  goStoreDetail(e) {
    const id = e.currentTarget.dataset.id;
    xhs.navigateTo({ url: '/pages/store/detail?id=' + id });
  },

  goProductDetail(e) {
    const id = e.currentTarget.dataset.id;
    xhs.navigateTo({ url: '/pages/product/detail?id=' + id });
  },

  onBuyTap(e) {
    const id = e.currentTarget.dataset.id;
    const app = getApp();
    if (!app.checkLogin()) return;
    xhs.navigateTo({ url: '/pages/order/confirm?productId=' + id });
  },

  goSearch() {
    xhs.showToast({ title: '搜索功能开发中', icon: 'none' });
  },

  chooseCity() {
    xhs.showToast({ title: '城市切换功能开发中', icon: 'none' });
  },

  viewMoreStores() {
    xhs.showToast({ title: '查看更多', icon: 'none' });
  },
});
