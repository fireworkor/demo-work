/**
 * 格式化工具函数
 */

/**
 * 格式化价格，保留两位小数，去掉末尾 .00
 */
function formatPrice(price) {
  if (price === undefined || price === null) return '0';
  const num = parseFloat(price);
  if (isNaN(num)) return '0';
  const str = num.toFixed(2);
  return str.replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
}

/**
 * 格式化距离
 */
function formatDistance(meters) {
  if (!meters && meters !== 0) return '';
  if (meters < 1000) {
    return Math.round(meters) + 'm';
  }
  return (meters / 1000).toFixed(1) + 'km';
}

/**
 * 格式化日期时间
 * @param {string|number} time - 时间戳或日期字符串
 * @param {string} fmt - 格式，默认 'YYYY-MM-DD HH:mm'
 */
function formatDate(time, fmt) {
  if (!time) return '';
  fmt = fmt || 'YYYY-MM-DD HH:mm';
  const date = typeof time === 'number' ? new Date(time) : new Date(time);
  const map = {
    YYYY: date.getFullYear(),
    MM: String(date.getMonth() + 1).padStart(2, '0'),
    DD: String(date.getDate()).padStart(2, '0'),
    HH: String(date.getHours()).padStart(2, '0'),
    mm: String(date.getMinutes()).padStart(2, '0'),
    ss: String(date.getSeconds()).padStart(2, '0'),
  };
  return fmt.replace(/YYYY|MM|DD|HH|mm|ss/g, function(key) {
    return map[key];
  });
}

/**
 * 手机号脱敏：138****8888
 */
function maskPhone(phone) {
  if (!phone || phone.length < 7) return phone || '';
  return phone.substring(0, 3) + '****' + phone.substring(phone.length - 4);
}

/**
 * 订单状态文字
 */
function getOrderStatusText(status) {
  const map = {
    pending_use: '待使用',
    used: '已使用',
    refunding: '退款中',
    refunded: '已退款',
    expired: '已过期',
  };
  return map[status] || status;
}

/**
 * 订单状态颜色 CSS class
 */
function getOrderStatusClass(status) {
  const map = {
    pending_use: 'status-pending',
    used: 'status-used',
    refunding: 'status-refunding',
    refunded: 'status-refunded',
    expired: 'status-expired',
  };
  return map[status] || '';
}

/**
 * 计算有效期展示文本
 */
function formatExpiry(validityType, validityDays, validityStart, validityEnd) {
  if (validityType === 'days') {
    return '购买后 ' + validityDays + ' 天内有效';
  }
  if (validityStart && validityEnd) {
    return formatDate(validityStart, 'YYYY.MM.DD') + ' - ' + formatDate(validityEnd, 'YYYY.MM.DD');
  }
  return '';
}

/**
 * 生成随机12位核销码（仅mock使用）
 */
function generateVerifyCode() {
  let code = '';
  for (let i = 0; i < 12; i++) {
    code += Math.floor(Math.random() * 10);
  }
  return code;
}

module.exports = {
  formatPrice,
  formatDistance,
  formatDate,
  maskPhone,
  getOrderStatusText,
  getOrderStatusClass,
  formatExpiry,
  generateVerifyCode,
};
