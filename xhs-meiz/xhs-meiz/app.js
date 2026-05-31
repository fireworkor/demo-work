const systemInfo = xhs.getSystemInfoSync();

App({
  globalData: {
    hasLogin: false,
    userInfo: null,   // { nickName, avatarUrl }
    openid: null,
    systemInfo,
    platform: systemInfo.platform.toLocaleLowerCase().includes('ios') ? 'ios' : 'android',
    errorDetail: null,
    // 登录状态变化回调队列，供各页面监听
    _loginCallbacks: []
  },

  onLaunch(opts, data) {
    // 版本更新
    this.updateManager = xhs.getUpdateManager();
    this.updateManager.onUpdateReady(() => {
      xhs.showModal({
        title: '更新提示',
        content: '新版本已经准备好，是否重启小程序？',
        confirmText: '重启',
        success: res => {
          if (res.confirm) {
            this.updateManager.applyUpdate();
          }
        }
      });
    });

    // 从本地缓存恢复登录态
    this._restoreLoginState();

    if (data && data.path) {
      xhs.navigateTo({ url: data.path });
    }
  },

  onShow(opts) {},
  onHide(opts) {},
  onError(e) { console.error('App:onError', e); },
  onUnhandledRejection({ reason }) { console.error('App:unhandledRejection', reason); },
  onPageNotFound(opts) { console.warn('App:pageNotFound', opts); },

  // ─── 登录相关 ────────────────────────────────────────────────

  /**
   * 从本地缓存恢复登录态（不弹授权）
   * 同时静默调用 xhs.login 刷新 session
   */
  _restoreLoginState() {
    try {
      const cached = xhs.getStorageSync('meiz_userInfo');
      if (cached && cached.nickName) {
        this.globalData.userInfo = cached;
        this.globalData.hasLogin = true;
      }
    } catch (e) {}

    // 静默登录，刷新 session_key（无需用户感知）
    xhs.login({
      success: res => {
        // res.code 可发往服务端换取 openid；此处仅做前端演示
        this.globalData.openid = res.code || null;
      },
      fail: err => {
        console.warn('xhs.login 静默登录失败', err);
      }
    });
  },

  /**
   * 保存用户信息（从 getUserInfo 回调中调用）
   * @param {object} userInfo  { nickName, avatarUrl, ... }
   */
  saveUserInfo(userInfo) {
    this.globalData.userInfo = userInfo;
    this.globalData.hasLogin = true;
    try {
      xhs.setStorageSync('meiz_userInfo', userInfo);
    } catch (e) {}
    // 通知所有等待回调
    this.globalData._loginCallbacks.forEach(fn => fn(userInfo));
    this.globalData._loginCallbacks = [];
  },

  /**
   * 退出登录
   */
  logout() {
    this.globalData.userInfo = null;
    this.globalData.hasLogin = false;
    this.globalData.openid = null;
    try {
      xhs.removeStorageSync('meiz_userInfo');
    } catch (e) {}
  },

  /**
   * 等待登录完成后执行回调（已登录则立即执行）
   * 用于各页面需要用户信息时按需调用
   */
  onLogin(callback) {
    if (this.globalData.hasLogin && this.globalData.userInfo) {
      callback(this.globalData.userInfo);
    } else {
      this.globalData._loginCallbacks.push(callback);
    }
  }
});
