Page({
  data: {
    isLogin: false,
    userInfo: null,
    orderEntries: [
      { key: 'pending_use', label: '待使用', icon: '🎫', count: 0 },
      { key: 'used', label: '已使用', icon: '✅', count: 0 },
      { key: 'refunded', label: '已退款', icon: '💰', count: 0 },
      { key: 'expired', label: '已过期', icon: '⏰', count: 0 },
    ],
  },

  onShow() {
    const app = getApp();
    const { isLogin, userInfo } = app.globalData;
    this.setData({ isLogin, userInfo });
  },

  goLogin() {
    xhs.navigateTo({ url: '/pages/login/index' });
  },

  goOrderList(e) {
    const status = e.currentTarget.dataset.status;
    xhs.navigateTo({ url: '/pages/order/list?status=' + status });
  },

  goCoupon() {
    xhs.showToast({ title: '优惠券功能开发中', icon: 'none' });
  },

  goService() {
    xhs.showToast({ title: '请联系客服: 400-800-0000', icon: 'none' });
  },

  goSettings() {
    xhs.showToast({ title: '设置功能开发中', icon: 'none' });
  },

  goMerchant() {
    xhs.navigateTo({ url: '/merchant/login/index' });
  },

  logout() {
    xhs.showModal({
      title: '退出登录',
      content: '确认退出当前账号？',
      confirmText: '确认退出',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          const app = getApp();
          app.logout();
          this.setData({ isLogin: false, userInfo: null });
          xhs.showToast({ title: '已退出登录', icon: 'success' });
        }
      },
    });
  },
});
