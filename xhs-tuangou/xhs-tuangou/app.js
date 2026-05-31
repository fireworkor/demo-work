const systemInfo = xhs.getSystemInfoSync();

App({
  globalData: {
    systemInfo,
    platform: systemInfo.platform.toLocaleLowerCase().includes('ios') ? 'ios' : 'android',
    isLogin: false,
    userInfo: null,
    token: null,
    // 商家端全局状态
    isMerchantLogin: false,
    merchantInfo: null,
    merchantToken: null,
  },

  onLaunch() {
    this._initUpdateManager();
    this._restoreLoginState();
  },

  onShow() {},
  onHide() {},

  onError(e) {
    console.error('App:onError', e);
  },

  onUnhandledRejection({ reason }) {
    console.error('App:onUnhandledRejection', reason);
  },

  onPageNotFound() {
    xhs.switchTab({ url: '/pages/home/index' });
  },

  // 初始化热更新管理
  _initUpdateManager() {
    const updateManager = xhs.getUpdateManager();
    updateManager.onUpdateReady(() => {
      xhs.showModal({
        title: '更新提示',
        content: '红团新版本已准备好，是否立即重启体验？',
        confirmText: '立即重启',
        cancelText: '稍后',
        success(res) {
          if (res.confirm) {
            updateManager.applyUpdate();
          }
        },
      });
    });
  },

  // 从本地缓存恢复登录态
  _restoreLoginState() {
    try {
      const token = xhs.getStorageSync('user_token');
      const userInfo = xhs.getStorageSync('user_info');
      if (token && userInfo) {
        this.globalData.token = token;
        this.globalData.userInfo = userInfo;
        this.globalData.isLogin = true;
      }

      const merchantToken = xhs.getStorageSync('merchant_token');
      const merchantInfo = xhs.getStorageSync('merchant_info');
      if (merchantToken && merchantInfo) {
        this.globalData.merchantToken = merchantToken;
        this.globalData.merchantInfo = merchantInfo;
        this.globalData.isMerchantLogin = true;
      }
    } catch (e) {
      console.error('恢复登录态失败', e);
    }
  },

  // 用户登录成功后调用，保存登录态
  setLoginState(userInfo, token) {
    this.globalData.userInfo = userInfo;
    this.globalData.token = token;
    this.globalData.isLogin = true;
    xhs.setStorageSync('user_token', token);
    xhs.setStorageSync('user_info', userInfo);
  },

  // 退出登录
  logout() {
    this.globalData.userInfo = null;
    this.globalData.token = null;
    this.globalData.isLogin = false;
    xhs.removeStorageSync('user_token');
    xhs.removeStorageSync('user_info');
  },

  // 商家端登录成功后调用
  setMerchantLoginState(merchantInfo, token) {
    this.globalData.merchantInfo = merchantInfo;
    this.globalData.merchantToken = token;
    this.globalData.isMerchantLogin = true;
    xhs.setStorageSync('merchant_token', token);
    xhs.setStorageSync('merchant_info', merchantInfo);
  },

  // 商家端退出登录
  merchantLogout() {
    this.globalData.merchantInfo = null;
    this.globalData.merchantToken = null;
    this.globalData.isMerchantLogin = false;
    xhs.removeStorageSync('merchant_token');
    xhs.removeStorageSync('merchant_info');
  },

  // 检查用户登录态，未登录跳转登录页
  checkLogin() {
    if (!this.globalData.isLogin) {
      xhs.navigateTo({ url: '/pages/login/index' });
      return false;
    }
    return true;
  },
});
