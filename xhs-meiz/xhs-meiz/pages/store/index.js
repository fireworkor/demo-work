var mockData = require('../../data/mock');
var app = getApp();

var coverColors = ['0', '1', '2', '3', '4', '5'];

Page({
  data: {
    store: mockData.store,
    productList: [],
    leftProducts: [],
    rightProducts: [],
    currentTab: 0,
    loading: false,
    noMore: false,
    currentTime: '',
    statusBarHeight: 20,
    navBarHeight: 64,
    navRightPadding: 96,   // 为系统胶囊按钮预留的右侧空间(px)
    // 登录态
    hasLogin: false,
    userInfo: null,
    // 登录弹窗
    showLoginModal: false,
    loginPanelAnim: false,
    // 用户菜单
    showUserMenu: false,
    userMenuAnim: false
  },

  onLoad: function() {
    var sysInfo = xhs.getSystemInfoSync();
    var statusBarHeight = sysInfo.statusBarHeight || 20;
    var navBarHeight = statusBarHeight + 44;

    // 获取系统胶囊按钮位置，计算导航栏右侧留白
    var navRightPadding = 96; // 默认值
    try {
      var menuBtn = xhs.getMenuButtonBoundingClientRect();
      if (menuBtn && menuBtn.left) {
        // 屏幕宽度 - 胶囊左边距 + 8px 额外间距
        navRightPadding = sysInfo.screenWidth - menuBtn.left + 8;
      }
    } catch (e) {}

    this.setData({
      statusBarHeight: statusBarHeight,
      navBarHeight: navBarHeight,
      navRightPadding: navRightPadding
    });

    this.loadProducts(0);
    this.updateTime();
    this.timeTimer = setInterval(() => { this.updateTime(); }, 60000);
  },

  onShow: function() {
    this._syncLoginState();
    this.updateTime();
    // 未登录且本次会话尚未弹过授权窗 → 自动触发
    if (!app.globalData.hasLogin && !this._loginModalShown) {
      setTimeout(() => {
        this.setData({ showLoginModal: true });
        setTimeout(() => { this.setData({ loginPanelAnim: true }); }, 30);
      }, 400);
    }
  },

  onUnload: function() {
    if (this.timeTimer) clearInterval(this.timeTimer);
  },

  onPullDownRefresh: function() {
    this.loadProducts(this.data.currentTab);
    xhs.stopPullDownRefresh();
  },

  onReachBottom: function() {},

  // ─── 登录相关 ────────────────────────────────────────────────

  _syncLoginState: function() {
    this.setData({
      hasLogin: app.globalData.hasLogin,
      userInfo: app.globalData.userInfo
    });
  },

  /**
   * getUserInfo 授权回调
   * e.detail.userInfo = { nickName, avatarUrl, gender, ... }
   */
  onGetUserInfo: function(e) {
    this._loginModalShown = true; // 无论成功失败，本次会话不再自动弹出
    if (!e.detail || !e.detail.userInfo) {
      xhs.showToast({ title: '已取消授权', icon: 'none' });
      this._closeLoginModal();
      return;
    }
    var userInfo = e.detail.userInfo;
    app.saveUserInfo(userInfo);
    this.setData({ hasLogin: true, userInfo: userInfo });
    this._closeLoginModal();
    xhs.showToast({ title: '登录成功', icon: 'success' });
  },

  /** 暂时跳过登录（本次会话不再弹） */
  skipLogin: function() {
    this._loginModalShown = true;
    this._closeLoginModal();
  },

  _closeLoginModal: function() {
    this.setData({ loginPanelAnim: false });
    setTimeout(() => { this.setData({ showLoginModal: false }); }, 220);
  },

  /** 点击问候条 → 弹出用户菜单 */
  onGreetingTap: function() {
    this.setData({ showUserMenu: true });
    setTimeout(() => { this.setData({ userMenuAnim: true }); }, 30);
  },

  hideUserMenu: function() {
    this.setData({ userMenuAnim: false });
    setTimeout(() => { this.setData({ showUserMenu: false }); }, 220);
  },

  /** 退出登录 */
  onLogout: function() {
    xhs.showModal({
      title: '退出登录',
      content: '确认退出当前账号？',
      confirmText: '退出',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          app.logout();
          this._loginModalShown = false; // 退出后下次进入重新提示
          this.setData({ hasLogin: false, userInfo: null });
          this.hideUserMenu();
          xhs.showToast({ title: '已退出登录', icon: 'none' });
        }
      }
    });
  },

  goOrderList: function() {
    this.hideUserMenu();
    xhs.switchTab({ url: '/pages/order/list' });
  },

  noop: function() {},

  // ─── 商品 / 页面逻辑 ────────────────────────────────────────

  updateTime: function() {
    var now = new Date();
    var m = now.getMinutes();
    this.setData({ currentTime: now.getHours() + ':' + (m < 10 ? '0' + m : m) });
  },

  loadProducts: function(tabIndex) {
    var tabType = tabIndex === 0 ? '到店团购' : '团购到家';
    var all = mockData.products
      .filter(function(p) { return p.type === tabType; })
      .map(function(p, i) {
        return Object.assign({}, p, { coverColor: coverColors[i % coverColors.length] });
      });
    var left = [], right = [];
    all.forEach(function(item, i) { (i % 2 === 0 ? left : right).push(item); });
    this.setData({ productList: all, leftProducts: left, rightProducts: right, noMore: true });
  },

  switchTab: function(e) {
    var index = e.currentTarget.dataset.index;
    if (index === this.data.currentTab) return;
    this.setData({ currentTab: index });
    this.loadProducts(index);
  },

  goToDetail: function(e) {
    xhs.navigateTo({ url: '/pages/product/detail?id=' + e.currentTarget.dataset.id });
  },

  goToOrder: function(e) {
    xhs.navigateTo({ url: '/pages/product/detail?id=' + e.currentTarget.dataset.id });
  },

  callPhone: function() {
    xhs.makePhoneCall({ phoneNumber: '021-00000000' });
  },

  onVoice: function() {
    xhs.showToast({ title: '语音客服即将上线', icon: 'none' });
  }
});
