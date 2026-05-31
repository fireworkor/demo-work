var mockData = require('../../data/mock');

Page({
  data: {
    tabs: [
      { key: 'all', label: '全部' },
      { key: 'pending', label: '待使用' },
      { key: 'completed', label: '已完成' },
      { key: 'cancelled', label: '已取消' }
    ],
    currentTab: 'all',
    allOrders: [],
    filteredOrders: []
  },

  onShow: function() {
    this.loadOrders();
  },

  loadOrders: function() {
    // 从本地存储读取用户订单，合并 mock 示例订单
    var stored = [];
    try {
      stored = xhs.getStorageSync('meiz_orders') || [];
    } catch (e) {
      stored = [];
    }
    // mock 示例订单作为兜底展示
    var all = stored.concat(mockData.orders);
    this.setData({ allOrders: all });
    this.filterOrders(this.data.currentTab, all);
  },

  filterOrders: function(tabKey, orders) {
    var list = orders || this.data.allOrders;
    var filtered;
    if (tabKey === 'all') {
      filtered = list;
    } else {
      filtered = list.filter(function(o) {
        return o.status === tabKey;
      });
    }
    this.setData({ filteredOrders: filtered });
  },

  switchTab: function(e) {
    var key = e.currentTarget.dataset.key;
    if (key === this.data.currentTab) return;
    this.setData({ currentTab: key });
    this.filterOrders(key);
  },

  callStore: function(e) {
    xhs.makePhoneCall({ phoneNumber: '021-00000000' });
  },

  refundOrder: function(e) {
    var id = e.currentTarget.dataset.id;
    var self = this;
    xhs.showModal({
      title: '申请退款',
      content: '确认申请退款？退款将在3-5个工作日内原路退回。',
      confirmText: '确认退款',
      cancelText: '取消',
      success: function(res) {
        if (res.confirm) {
          // 更新本地存储中的订单状态
          var stored = [];
          try {
            stored = xhs.getStorageSync('meiz_orders') || [];
          } catch (e) {
            stored = [];
          }
          stored = stored.map(function(o) {
            if (o.id === id) {
              return Object.assign({}, o, { status: 'cancelled' });
            }
            return o;
          });
          xhs.setStorageSync('meiz_orders', stored);
          xhs.showToast({ title: '退款申请已提交', icon: 'success' });
          self.loadOrders();
        }
      }
    });
  },

  buyAgain: function(e) {
    var productId = e.currentTarget.dataset.productId;
    xhs.navigateTo({
      url: '/pages/product/detail?id=' + productId
    });
  },

  goHome: function() {
    xhs.switchTab({ url: '/pages/store/index' });
  },

  goVerify: function() {
    xhs.navigateTo({ url: '/pages/verify/index' });
  },

  showQrcode: function(e) {
    var id = e.currentTarget.dataset.id;
    xhs.navigateTo({ url: '/pages/order/qrcode?orderId=' + id });
  }
});
