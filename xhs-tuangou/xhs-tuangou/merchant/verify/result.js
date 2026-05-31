const { formatDate } = require('../../utils/format');

const FAIL_REASON_MAP = {
  CODE_INVALID: '核销码无效或已被使用',
  CODE_EXPIRED: '核销码已过期',
  STORE_NOT_MATCH: '该订单不适用于本门店',
  ORDER_NOT_FOUND: '未找到对应订单',
};

Page({
  data: {
    result: { success: false },
    verifyTime: '',
    failReason: '',
  },

  onLoad(options) {
    try {
      const result = JSON.parse(decodeURIComponent(options.data || '{}'));
      const verifyTime = formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss');
      const failReason = FAIL_REASON_MAP[result.reason] || result.message || '核销失败，请重试';
      this.setData({ result, verifyTime, failReason });
    } catch (e) {
      this.setData({ result: { success: false }, failReason: '数据解析失败' });
    }
  },

  continueVerify() {
    xhs.navigateBack();
  },

  goHome() {
    xhs.navigateTo({ url: '/merchant/home/index' });
  },
});
