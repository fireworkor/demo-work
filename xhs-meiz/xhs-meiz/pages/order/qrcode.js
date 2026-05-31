var mockData = require('../../data/mock');
var drawQrcode = require('../../utils/drawQrcode');

Page({
  data: {
    order: null,
    qrReady: false
  },

  onLoad: function (options) {
    var orderId = options.orderId || '';
    var order = this._findOrder(orderId);
    if (!order) {
      xhs.showToast({ title: '订单不存在', icon: 'none' });
      return;
    }
    this.setData({ order: order });
    // 提高屏幕亮度，方便店员扫码
    xhs.setScreenBrightness && xhs.setScreenBrightness({ value: 1 });
  },

  onUnload: function () {
    // 离开页面恢复亮度
    xhs.setScreenBrightness && xhs.setScreenBrightness({ value: 0.5 });
  },

  onReady: function () {
    this._drawQR();
  },

  _findOrder: function (orderId) {
    var stored = [];
    try { stored = xhs.getStorageSync('meiz_orders') || []; } catch (e) {}
    var all = stored.concat(mockData.orders);
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === orderId) return all[i];
    }
    return null;
  },

  _drawQR: function () {
    var order = this.data.order;
    if (!order) return;

    var self = this;
    var sysInfo = xhs.getSystemInfoSync();
    var dpr = sysInfo.pixelRatio;
    // QR 码显示区域为 560rpx，换算为 px
    var sizePx = 560 * (sysInfo.windowWidth / 750);

    xhs.createSelectorQuery()
      .in(this)
      .select('#qrCanvas')
      .fields({ node: true, size: true })
      .exec(function (res) {
        if (!res || !res[0] || !res[0].node) return;
        var canvas = res[0].node;
        var ctx = canvas.getContext('2d');
        drawQrcode.drawQRCodeOnCanvas(
          order.verifyCode,
          sizePx,
          ctx,
          canvas,
          dpr,
          '#1A0F18',
          '#ffffff'
        );
        self.setData({ qrReady: true });
      });
  }
});
