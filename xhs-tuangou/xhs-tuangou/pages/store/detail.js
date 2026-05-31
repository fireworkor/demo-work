const api = require('../../utils/api');
const { formatDistance, formatPrice } = require('../../utils/format');

Page({
  data: {
    storeId: '',
    store: null,
    products: [],
    distanceText: '',
  },

  onLoad(options) {
    const storeId = options.id || 's001';
    this.setData({ storeId });
    this.loadData(storeId);
  },

  loadData(storeId) {
    xhs.showLoading({ title: '加载中' });
    api.getStoreDetail(storeId)
      .then(({ store, products }) => {
        xhs.hideLoading();
        const productList = products.map(p => ({
          ...p,
          groupPrice: formatPrice(p.groupPrice),
          originalPrice: formatPrice(p.originalPrice),
        }));
        this.setData({
          store: { ...store, images: store.images && store.images.length ? store.images : [store.coverImage] },
          products: productList,
          distanceText: formatDistance(store.distance),
        });
        xhs.setNavigationBarTitle({ title: store.name });
      })
      .catch(() => {
        xhs.hideLoading();
        xhs.showToast({ title: '加载失败', icon: 'none' });
      });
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

  openMap() {
    const { store } = this.data;
    if (!store) return;
    xhs.openLocation({
      latitude: store.latitude,
      longitude: store.longitude,
      name: store.name,
      address: store.address,
    });
  },

  makeCall() {
    const { store } = this.data;
    if (!store || !store.phone) return;
    xhs.makePhoneCall({ phoneNumber: store.phone });
  },
});
