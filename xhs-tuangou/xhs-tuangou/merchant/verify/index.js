const api = require('../../utils/api');

Page({
  data: {
    mode: 'scan',
    manualCode: '',
  },

  switchMode(e) {
    this.setData({ mode: e.currentTarget.dataset.mode, manualCode: '' });
  },

  onCodeInput(e) {
    this.setData({ manualCode: e.detail.value });
  },

  startScan() {
    xhs.scanCode({
      onlyFromCamera: true,
      success: (res) => {
        const code = res.result;
        this._doVerify(code, 'scan');
      },
      fail: () => {
        xhs.showToast({ title: '扫码失败，请重试', icon: 'none' });
      },
    });
  },

  confirmVerify() {
    const { manualCode } = this.data;
    if (manualCode.length < 8) {
      xhs.showToast({ title: '请输入完整的核销码', icon: 'none' });
      return;
    }
    this._doVerify(manualCode, 'manual');
  },

  _doVerify(code, method) {
    xhs.showLoading({ title: '核销中...' });
    api.verifyCode(code, method)
      .then((result) => {
        xhs.hideLoading();
        // 跳转到核销结果页
        const params = encodeURIComponent(JSON.stringify(result));
        xhs.navigateTo({ url: '/merchant/verify/result?data=' + params });
      })
      .catch(() => {
        xhs.hideLoading();
        xhs.showToast({ title: '核销请求失败', icon: 'none' });
      });
  },
});
