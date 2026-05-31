var mockData = require('../../data/mock');

Page({
  data: {
    inputCode: '',        // 手动输入的核销码
    foundOrder: null,     // 查找到的订单
    verifyState: 'idle',  // idle | found | notfound | success
    verifiedAt: '',       // 核销完成时间
    successAnim: false
  },

  // 手动输入核销码
  onInputCode: function(e) {
    this.setData({
      inputCode: e.detail.value,
      foundOrder: null,
      verifyState: 'idle'
    });
  },

  // 扫码核销
  onScan: function() {
    var self = this;
    xhs.scanCode({
      onlyFromCamera: false,
      success: function(res) {
        var code = (res.result || '').trim();
        self.setData({ inputCode: code });
        self._doVerify(code);
      },
      fail: function() {
        xhs.showToast({ title: '扫码失败，请重试', icon: 'none' });
      }
    });
  },

  // 按钮触发手动核销
  onVerifyTap: function() {
    this._doVerify(this.data.inputCode);
  },

  // 核心查询逻辑
  _doVerify: function(code) {
    code = (code || '').trim();
    if (!code || code.length < 4) {
      xhs.showToast({ title: '请输入正确的核销码', icon: 'none' });
      return;
    }

    // 合并 localStorage 订单与 mock 示例订单进行查询
    var stored = [];
    try {
      stored = xhs.getStorageSync('meiz_orders') || [];
    } catch (e) {}
    var all = stored.concat(mockData.orders);

    var order = null;
    for (var i = 0; i < all.length; i++) {
      if (all[i].verifyCode === code) {
        order = all[i];
        break;
      }
    }

    if (!order) {
      this.setData({ verifyState: 'notfound', foundOrder: null });
      return;
    }
    if (order.status === 'completed') {
      xhs.showToast({ title: '该订单已完成核销', icon: 'none' });
      this.setData({ verifyState: 'notfound', foundOrder: null });
      return;
    }
    if (order.status === 'cancelled') {
      xhs.showToast({ title: '订单已取消，无法核销', icon: 'none' });
      this.setData({ verifyState: 'notfound', foundOrder: null });
      return;
    }

    this.setData({ foundOrder: order, verifyState: 'found' });
  },

  // 确认核销，将订单标记为已完成
  confirmVerify: function() {
    var order = this.data.foundOrder;
    if (!order) return;

    var now = this._getNow();

    // 更新 localStorage 中的订单
    var stored = [];
    try {
      stored = xhs.getStorageSync('meiz_orders') || [];
    } catch (e) {}

    var found = false;
    stored = stored.map(function(o) {
      if (o.id === order.id) {
        found = true;
        return Object.assign({}, o, { status: 'completed', verifiedAt: now });
      }
      return o;
    });
    // mock 订单不在 localStorage，补充写入已完成副本
    if (!found) {
      stored.unshift(Object.assign({}, order, { status: 'completed', verifiedAt: now }));
    }
    xhs.setStorageSync('meiz_orders', stored);

    this.setData({ verifyState: 'success', verifiedAt: now });
    setTimeout(() => {
      this.setData({ successAnim: true });
    }, 50);
  },

  // 取消预览，回到输入态
  cancelVerify: function() {
    this.setData({ foundOrder: null, verifyState: 'idle', inputCode: '' });
  },

  // 继续核销，重置页面
  resetVerify: function() {
    this.setData({
      inputCode: '',
      foundOrder: null,
      verifyState: 'idle',
      verifiedAt: '',
      successAnim: false
    });
  },

  _getNow: function() {
    var now = new Date();
    var pad = function(n) { return n < 10 ? '0' + n : n; };
    return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) +
      ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
  }
});
