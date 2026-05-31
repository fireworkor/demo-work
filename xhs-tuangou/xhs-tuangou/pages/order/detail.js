const api = require('../../utils/api');
const { formatPrice, maskPhone, getOrderStatusText, getOrderStatusClass } = require('../../utils/format');

Page({
  data: {
    orderId: '',
    order: null,
  },

  onLoad(options) {
    const orderId = options.id;
    this.setData({ orderId });
    this.loadData(orderId);
  },

  onShow() {
    if (this.data.orderId) {
      this.loadData(this.data.orderId);
    }
  },

  loadData(orderId) {
    xhs.showLoading({ title: '加载中' });
    api.getOrderDetail(orderId)
      .then((order) => {
        xhs.hideLoading();
        this.setData({
          order: {
            ...order,
            statusText: getOrderStatusText(order.status),
            statusClass: getOrderStatusClass(order.status),
            totalAmountText: formatPrice(order.totalAmount),
            phoneText: maskPhone(order.phone),
          },
        });
      })
      .catch(() => {
        xhs.hideLoading();
        xhs.showToast({ title: '加载失败', icon: 'none' });
      });
  },

  copyCode() {
    const { order } = this.data;
    if (!order) return;
    xhs.setClipboardData({
      data: order.verificationCode,
      success() {
        xhs.showToast({ title: '核销码已复制', icon: 'success' });
      },
    });
  },

  copyOrderId() {
    const { order } = this.data;
    if (!order) return;
    xhs.setClipboardData({
      data: order.orderId,
      success() {
        xhs.showToast({ title: '订单编号已复制', icon: 'success' });
      },
    });
  },

  openMap() {
    const { order } = this.data;
    if (!order || !order.store) return;
    xhs.openLocation({
      latitude: order.store.latitude,
      longitude: order.store.longitude,
      name: order.store.name,
      address: order.store.address,
    });
  },

  makeCall() {
    const { order } = this.data;
    if (!order || !order.store || !order.store.phone) return;
    xhs.makePhoneCall({ phoneNumber: order.store.phone });
  },

  applyRefund() {
    xhs.showModal({
      title: '申请售后',
      content: '确认申请退款？退款将原路返回至您的支付账户。',
      confirmText: '确认退款',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          api.requestRefund(this.data.orderId, '用户主动申请退款')
            .then(() => {
              xhs.showToast({ title: '退款申请已提交', icon: 'success' });
              setTimeout(() => {
                this.loadData(this.data.orderId);
              }, 1500);
            });
        }
      },
    });
  },
});
