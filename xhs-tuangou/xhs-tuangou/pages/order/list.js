const api = require('../../utils/api');
const { formatPrice, getOrderStatusText, getOrderStatusClass } = require('../../utils/format');

const TABS = [
  { key: 'all', label: '全部' },
  { key: 'pending_use', label: '待使用' },
  { key: 'used', label: '已使用' },
  { key: 'refunded', label: '已退款' },
  { key: 'expired', label: '已过期' },
];

Page({
  data: {
    tabs: TABS,
    activeTab: 'all',
    orders: [],
    loading: false,
  },

  onLoad(options) {
    if (options.status) {
      this.setData({ activeTab: options.status });
    }
    this.loadOrders();
  },

  onShow() {
    const app = getApp();
    if (!app.globalData.isLogin) {
      xhs.navigateTo({ url: '/pages/login/index' });
      return;
    }
    this.loadOrders();
  },

  onPullDownRefresh() {
    this.loadOrders().then(() => {
      xhs.stopPullDownRefresh();
    });
  },

  switchTab(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ activeTab: key, orders: [] });
    this.loadOrders();
  },

  loadOrders() {
    this.setData({ loading: true });
    const status = this.data.activeTab;
    return api.getOrderList({ status: status === 'all' ? null : status })
      .then((res) => {
        const orders = res.list.map(o => ({
          ...o,
          statusText: getOrderStatusText(o.status),
          statusClass: getOrderStatusClass(o.status),
          totalAmountText: formatPrice(o.totalAmount),
        }));
        this.setData({ orders, loading: false });
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  loadMore() {
    // 分页加载（mock 阶段暂不实现）
  },

  goOrderDetail(e) {
    const id = e.currentTarget.dataset.id;
    xhs.navigateTo({ url: '/pages/order/detail?id=' + id });
  },

  viewCode(e) {
    const id = e.currentTarget.dataset.id;
    xhs.navigateTo({ url: '/pages/order/detail?id=' + id });
  },

  applyRefund(e) {
    const id = e.currentTarget.dataset.id;
    xhs.showModal({
      title: '申请退款',
      content: '确认申请退款？退款将原路返回，请耐心等待。',
      confirmText: '确认退款',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          api.requestRefund(id, '用户主动退款')
            .then(() => {
              xhs.showToast({ title: '退款申请已提交', icon: 'success' });
              this.loadOrders();
            });
        }
      },
    });
  },

  reorder(e) {
    const id = e.currentTarget.dataset.id;
    const order = this.data.orders.find(o => o.orderId === id);
    if (order) {
      xhs.navigateTo({ url: '/pages/product/detail?id=' + order.productId });
    }
  },
});
