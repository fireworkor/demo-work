var mockData = require('../../data/mock');
var app = getApp();

Page({
  data: {
    product: {},
    store: mockData.store,
    timeSlots: mockData.timeSlots,
    userInfo: null,          // 已登录用户信息（仅展示用）
    phoneStatus: 'loading',  // 'loading' | 'authorized' | 'unauthorized'
    phoneRaw: '',            // 完整手机号（用于校验和提交）
    phoneDisplay: '',        // 脱敏展示（138****8888）
    phoneEditing: false,     // 是否处于手动编辑态
    phoneError: false,       // 校验失败高亮
    form: {
      contactName: '',
      contactPhone: '',
      appointmentDate: '',
      appointmentSlot: '',
      slotIndex: 0,
      remark: ''
    },
    showSuccess: false,
    successAnim: false
  },

  onLoad: function(options) {
    var productId = options.productId;
    var product = mockData.products.filter(function(p) {
      return p.id === productId;
    })[0];
    if (!product) {
      xhs.showToast({ title: '商品不存在', icon: 'none' });
      return;
    }

    // 获取登录用户信息
    var userInfo = app.globalData.userInfo || null;

    var update = { product: product, userInfo: userInfo };

    // 已登录：用昵称预填联系人（可手动修改）
    if (userInfo && userInfo.nickName) {
      update['form.contactName'] = userInfo.nickName;
    }

    // 尝试从缓存或 globalData 读取已授权的手机号
    var cachedPhone = '';
    try {
      cachedPhone = xhs.getStorageSync('meiz_userPhone') || '';
    } catch (e) {}
    if (!cachedPhone && app.globalData && app.globalData.userPhone) {
      cachedPhone = app.globalData.userPhone;
    }

    if (cachedPhone) {
      update.phoneStatus = 'authorized';
      update.phoneRaw = cachedPhone;
      update.phoneDisplay = this._maskPhone(cachedPhone);
      update['form.contactPhone'] = cachedPhone;
    } else {
      update.phoneStatus = 'unauthorized';
    }

    this.setData(update);
  },

  onInputChange: function(e) {
    var field = e.currentTarget.dataset.field;
    var val = e.detail.value;
    var key = 'form.' + field;
    this.setData({ [key]: val });
  },

  pickDate: function() {
    var today = new Date();
    var y = today.getFullYear();
    var m = today.getMonth() + 1;
    var d = today.getDate();
    var startDate = y + '-' + (m < 10 ? '0' + m : m) + '-' + (d < 10 ? '0' + d : d);
    xhs.showDateTimePicker && xhs.showDateTimePicker({
      type: 'date',
      startDate: startDate,
      success: (res) => {
        this.setData({ 'form.appointmentDate': res.date || res.value });
      }
    }) || this._fallbackDatePicker(startDate);
  },

  _fallbackDatePicker: function(startDate) {
    // 降级：使用 input picker 模拟
    var self = this;
    xhs.showActionSheet({
      itemList: ['今天', '明天', '后天'],
      success: function(res) {
        var dates = [];
        for (var i = 0; i < 3; i++) {
          var d = new Date();
          d.setDate(d.getDate() + i);
          var y = d.getFullYear();
          var m = d.getMonth() + 1;
          var day = d.getDate();
          dates.push(y + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day));
        }
        self.setData({ 'form.appointmentDate': dates[res.tapIndex] });
      }
    });
  },

  onSlotChange: function(e) {
    var idx = e.detail.value;
    this.setData({
      'form.slotIndex': idx,
      'form.appointmentSlot': mockData.timeSlots[idx]
    });
  },

  // ─── 手机号相关 ───────────────────────────────────────

  // 小红书授权获取手机号回调
  onGetPhoneNumber: function(e) {
    var detail = e.detail || {};
    var errMsg = detail.errMsg || '';

    // 用户拒绝授权
    if (errMsg && errMsg.indexOf('ok') === -1) {
      xhs.showToast({ title: '未授权，请手动填写手机号', icon: 'none' });
      this.setData({ phoneEditing: true });
      return;
    }

    // 部分平台版本直接返回明文手机号，优先使用
    var phone = detail.phoneNumber || detail.phone || detail.purePhoneNumber || detail.mobile || '';
    if (phone && /^1[3-9]\d{9}$/.test(phone)) {
      this._applyPhone(phone);
      return;
    }

    // 标准流程：平台返回 encryptedData/code，生产环境需发送至服务端解密换取真实手机号
    // 【Demo 演示】无服务端时模拟解密结果，确保完整 UX 流程可见；上线前替换为真实服务端调用
    var demoPhone = '13812345678';
    this._applyPhone(demoPhone);
  },

  // 将手机号写入状态和缓存
  _applyPhone: function(phone) {
    try { xhs.setStorageSync('meiz_userPhone', phone); } catch (e) {}
    if (app.globalData) app.globalData.userPhone = phone;
    this.setData({
      phoneStatus: 'authorized',
      phoneRaw: phone,
      phoneDisplay: this._maskPhone(phone),
      'form.contactPhone': phone,
      phoneEditing: false,
      phoneError: false
    });
  },

  // 手机号脱敏：138****8888
  _maskPhone: function(phone) {
    if (!phone || phone.length !== 11) return phone;
    return phone.substring(0, 3) + '****' + phone.substring(7);
  },

  // 点击「修改」进入编辑态
  onPhoneEditTap: function() {
    this.setData({ phoneEditing: true });
  },

  // 手机号输入框 input 事件
  onPhoneInput: function(e) {
    var val = e.detail.value;
    this.setData({
      phoneRaw: val,
      'form.contactPhone': val,
      phoneError: false
    });
  },

  // ─────────────────────────────────────────────────────

  validateForm: function() {
    var form = this.data.form;
    if (!form.contactName.trim()) {
      xhs.showToast({ title: '请填写联系人姓名', icon: 'none' });
      return false;
    }
    if (!form.contactPhone || !/^1[3-9]\d{9}$/.test(form.contactPhone)) {
      xhs.showToast({ title: '请填写正确的手机号', icon: 'none' });
      this.setData({ phoneError: true });
      return false;
    }
    this.setData({ phoneError: false });
    if (!form.appointmentDate) {
      xhs.showToast({ title: '请选择预约日期', icon: 'none' });
      return false;
    }
    if (!form.appointmentSlot) {
      xhs.showToast({ title: '请选择预约时间段', icon: 'none' });
      return false;
    }
    return true;
  },

  submitOrder: function() {
    if (!this.validateForm()) return;

    var form = this.data.form;
    var product = this.data.product;

    // 构建订单
    var order = {
      id: 'o' + Date.now(),
      productId: product.id,
      productName: product.name,
      productSubtitle: product.subtitle,
      amount: product.discountPrice,
      quantity: 1,
      status: 'pending',
      storeName: this.data.store.name,
      storeAddress: this.data.store.address,
      contactName: form.contactName,
      contactPhone: form.contactPhone,
      appointmentDate: form.appointmentDate,
      appointmentSlot: form.appointmentSlot,
      remark: form.remark,
      verifyCode: this._generateVerifyCode(),
      createdAt: this._getNow()
    };

    // 写入本地存储
    var orders = [];
    try {
      orders = xhs.getStorageSync('meiz_orders') || [];
    } catch (e) {
      orders = [];
    }
    orders.unshift(order);
    xhs.setStorageSync('meiz_orders', orders);

    // 显示成功蒙层
    this.setData({ showSuccess: true });
    setTimeout(() => {
      this.setData({ successAnim: true });
    }, 50);
  },

  _getNow: function() {
    var now = new Date();
    var pad = function(n) { return n < 10 ? '0' + n : n; };
    return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) +
      ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
  },

  // 生成 6 位核销码（100000–999999）
  _generateVerifyCode: function() {
    return String(Math.floor(Math.random() * 900000) + 100000);
  },

  goOrderList: function() {
    xhs.switchTab({ url: '/pages/order/list' });
  },

  goHome: function() {
    xhs.switchTab({ url: '/pages/store/index' });
  }
});
