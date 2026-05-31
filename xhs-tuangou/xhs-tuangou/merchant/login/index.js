const api = require('../../utils/api');

Page({
  data: {
    phone: '',
    smsCode: '',
    smsSent: false,
    countdown: 60,
  },

  _countdownTimer: null,

  onUnload() {
    if (this._countdownTimer) {
      clearInterval(this._countdownTimer);
    }
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },

  onSmsInput(e) {
    this.setData({ smsCode: e.detail.value });
  },

  sendSms() {
    if (this.data.smsSent) return;
    const { phone } = this.data;
    if (!phone || phone.length !== 11) {
      xhs.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }

    api.sendSmsCode(phone)
      .then(() => {
        xhs.showToast({ title: '验证码已发送', icon: 'success' });
        this.setData({ smsSent: true, countdown: 60 });
        this._countdownTimer = setInterval(() => {
          const count = this.data.countdown - 1;
          if (count <= 0) {
            clearInterval(this._countdownTimer);
            this.setData({ smsSent: false, countdown: 60 });
          } else {
            this.setData({ countdown: count });
          }
        }, 1000);
      })
      .catch(() => {});
  },

  handleLogin() {
    const { phone, smsCode } = this.data;
    if (!phone || phone.length !== 11) {
      xhs.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }
    if (!smsCode || smsCode.length < 4) {
      xhs.showToast({ title: '请输入验证码', icon: 'none' });
      return;
    }

    xhs.showLoading({ title: '登录中...' });
    api.merchantLogin(phone, smsCode)
      .then((res) => {
        xhs.hideLoading();
        const app = getApp();
        app.setMerchantLoginState(res.merchantInfo, res.token);
        xhs.redirectTo({ url: '/merchant/home/index' });
      })
      .catch(() => {
        xhs.hideLoading();
      });
  },
});
