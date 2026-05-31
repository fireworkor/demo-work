const api = require('../../utils/api');

Page({
  data: {
    agreed: false,
    loading: false,
  },

  toggleAgree() {
    this.setData({ agreed: !this.data.agreed });
  },

  handleLogin() {
    if (!this.data.agreed) {
      xhs.showToast({ title: '请先阅读并同意用户协议', icon: 'none' });
      return;
    }

    this.setData({ loading: true });

    // 调用小红书登录获取 code
    xhs.login({
      success: (loginRes) => {
        const code = loginRes.code;
        // 用 code 换取 token 和用户信息
        api.userLogin(code)
          .then((res) => {
            const app = getApp();
            app.setLoginState(res.userInfo, res.token);
            this.setData({ loading: false });
            // 跳转首页
            xhs.switchTab({ url: '/pages/home/index' });
          })
          .catch(() => {
            this.setData({ loading: false });
          });
      },
      fail: () => {
        this.setData({ loading: false });
        xhs.showToast({ title: '登录失败，请重试', icon: 'none' });
      },
    });
  },

  viewPrivacy() {
    xhs.showModal({
      title: '隐私政策',
      content: '我们将严格保护您的个人信息安全，不会将您的信息用于任何商业目的。',
      showCancel: false,
      confirmText: '我知道了',
    });
  },

  viewTerms() {
    xhs.showModal({
      title: '用户协议',
      content: '使用红团服务，即表示您同意我们的服务条款。请合理使用平台功能，遵守相关法律法规。',
      showCancel: false,
      confirmText: '我知道了',
    });
  },

  goMerchantLogin() {
    xhs.navigateTo({ url: '/merchant/login/index' });
  },
});
