const api = require('../../utils/api');
const { formatPrice, maskPhone, formatDate } = require('../../utils/format');

Page({
  data: {
    merchantName: '商家',
    todayDate: '',
    stats: {
      todayOrders: 0,
      todayVerify: 0,
      todayRevenueText: '0',
    },
    recentOrders: [],
    loading: false,
  },

  onLoad() {
    const app = getApp();
    if (!app.globalData.isMerchantLogin) {
      xhs.redirectTo({ url: '/merchant/login/index' });
      return;
    }
    const merchantInfo = app.globalData.merchantInfo;
    const todayDate = formatDate(Date.now(), 'YYYY年MM月DD日');
    this.setData({
      merchantName: merchantInfo ? merchantInfo.name : '商家',
      todayDate,
    });
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    this.setData({ loading: true });
    Promise.all([
      api.getMerchantStats(),
      api.getMerchantOrders({ status: 'pending_use' }),
    ])
      .then(([stats, ordersRes]) => {
        const recentOrders = ordersRes.list
          .slice(0, 5)
          .map(o => ({
            ...o,
            totalAmountText: formatPrice(o.totalAmount),
            phoneText: maskPhone(o.phone),
          }));
        this.setData({
          stats: {
            todayOrders: stats.todayOrders || 0,
            todayVerify: stats.todayVerify || 0,
            todayRevenueText: formatPrice(stats.todayRevenue || 0),
          },
          recentOrders,
          loading: false,
        });
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  goVerify() {
    xhs.navigateTo({ url: '/merchant/verify/index' });
  },

  goProducts() {
    xhs.navigateTo({ url: '/merchant/products/index' });
  },

  goOrders() {
    xhs.navigateTo({ url: '/merchant/orders/index' });
  },

  goOrderDetail(e) {
    const id = e.currentTarget.dataset.id;
    xhs.showToast({ title: '订单：' + id, icon: 'none' });
  },
});
