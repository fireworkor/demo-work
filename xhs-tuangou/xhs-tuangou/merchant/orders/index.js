const api = require('../../utils/api');
const { formatPrice, maskPhone, getOrderStatusText, getOrderStatusClass } = require('../../utils/format');

const TABS = [
  { key: 'all', label: '全部' },
  { key: 'pending_use', label: '待使用' },
  { key: 'used', label: '已使用' },
  { key: 'refunding', label: '退款中' },
  { key: 'refunded', label: '已退款' },
];

Page({
  data: {
    tabs: TABS,
    activeTab: 'all',
    orders: [],
    loading: false,
  },

  onLoad() {
    this.loadOrders();
  },

  onShow() {
    this.loadOrders();
  },

  switchTab(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ activeTab: key, orders: [] });
    this.loadOrders();
  },

  loadOrders() {
    this.setData({ loading: true });
    const status = this.data.activeTab;
    api.getMerchantOrders({ status: status === 'all' ? null : status })
      .then((res) => {
        const orders = res.list.map(o => ({
          ...o,
          statusText: getOrderStatusText(o.status),
          statusClass: getOrderStatusClass(o.status),
          totalAmountText: formatPrice(o.totalAmount),
          phoneText: maskPhone(o.phone),
        }));
        this.setData({ orders, loading: false });
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  acceptRefund(e) {
    const id = e.currentTarget.dataset.id;
    xhs.showModal({
      title: '同意退款',
      content: '确认同意该用户的退款申请？',
      confirmText: '同意退款',
      success: (res) => {
        if (res.confirm) {
          api.handleRefund(id, 'accept', '')
            .then(() => {
              xhs.showToast({ title: '已同意退款', icon: 'success' });
              this.loadOrders();
            });
        }
      },
    });
  },

  rejectRefund(e) {
    const id = e.currentTarget.dataset.id;
    xhs.showModal({
      title: '拒绝退款',
      content: '请输入拒绝原因（用户将收到通知）',
      editable: true,
      placeholderText: '请输入拒绝原因',
      success: (res) => {
        if (res.confirm) {
          api.handleRefund(id, 'reject', res.content || '商家拒绝退款')
            .then(() => {
              xhs.showToast({ title: '已拒绝退款', icon: 'none' });
              this.loadOrders();
            });
        }
      },
    });
  },
});
