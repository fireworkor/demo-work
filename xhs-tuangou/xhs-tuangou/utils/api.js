/**
 * API 统一出口
 * USE_MOCK=true 时使用 mock 数据，false 时调用真实后端
 */

const USE_MOCK = true; // 后端联调时改为 false

const mock = require('./mock');
const { get, post, put, merchantRequest } = require('./request');

// ===================================================================
// 数据适配工具函数（将后端返回格式适配为前端期望格式）
// ===================================================================

/**
 * 解析 JSON 字符串字段为数组（后端 DB 存的是 JSON 字符串）
 */
function parseJsonArr(str) {
  if (!str) return [];
  if (Array.isArray(str)) return str;
  try { return JSON.parse(str); } catch (e) { return []; }
}

/**
 * 适配门店对象：解析 JSON 字符串字段，补充 storeId 别名
 */
function adaptStore(s) {
  if (!s) return s;
  return {
    ...s,
    storeId: String(s.id || s.storeId || ''),  // 兼容 id / storeId
    images: parseJsonArr(s.images),
    tags: parseJsonArr(s.tags),
  };
}

/**
 * 适配商品对象：解析 JSON 字符串字段，补充 productId 别名
 */
function adaptProduct(p) {
  if (!p) return p;
  return {
    ...p,
    productId: String(p.id || p.productId || ''),  // 兼容 id / productId
    images: parseJsonArr(p.images),
    tags: parseJsonArr(p.tags),
    serviceItems: parseJsonArr(p.serviceItems),
    applicableStores: parseJsonArr(p.applicableStores),
  };
}

/**
 * 适配订单对象：将扁平 store 字段组装为嵌套 store 对象
 * （order/detail.js 使用 order.store.latitude 等）
 */
function adaptOrder(o) {
  if (!o) return o;
  // product 子对象：优先使用后端返回的嵌套对象，降级到扁平字段
  var product = o.product || {
    id: o.productId,
    name: o.productName || '',
    images: parseJsonArr(o.productImages || (o.productImage ? '["' + o.productImage + '"]' : '[]')),
  };
  return {
    ...o,
    orderId: String(o.id || o.orderId || ''),  // 兼容后端用 id 作主键
    product: product,
    store: {
      id: o.storeId,
      name: o.storeName || '',
      address: o.storeAddress || '',
      city: o.storeCity || '',
      phone: o.storePhone || '',
      latitude: o.storeLatitude || 0,
      longitude: o.storeLongitude || 0,
    },
  };
}

// ===================================================================
// 用户端 API
// ===================================================================

function getBanners() {
  if (USE_MOCK) return mock.getBanners();
  return get('/api/banners');
}

function getCategories() {
  if (USE_MOCK) return mock.getCategories();
  return get('/api/categories');
}

/**
 * 附近门店列表，返回 { list, total }
 * 后端返回 { list: Store[], total }，store 字段需适配
 */
function getNearbyStores(params) {
  if (USE_MOCK) return mock.getNearbyStores(params);
  return get('/api/stores/nearby', params).then(function(res) {
    return {
      list: (res.list || []).map(adaptStore),
      total: res.total || 0,
    };
  });
}

/**
 * 门店详情，返回 { store, products }
 */
function getStoreDetail(storeId) {
  if (USE_MOCK) return mock.getStoreDetail(storeId);
  return get('/api/stores/' + storeId).then(function(res) {
    return {
      store: adaptStore(res.store),
      products: (res.products || []).map(adaptProduct),
    };
  });
}

/**
 * 热门推荐商品列表
 */
function getFeaturedProducts() {
  if (USE_MOCK) return mock.getFeaturedProducts();
  return get('/api/products/featured').then(function(list) {
    return (list || []).map(adaptProduct);
  });
}

/**
 * 商品详情，返回 { product, store }
 */
function getProductDetail(productId) {
  if (USE_MOCK) return mock.getProductDetail(productId);
  return get('/api/products/' + productId).then(function(res) {
    return {
      product: adaptProduct(res.product),
      store: adaptStore(res.store),
    };
  });
}

/**
 * 用户订单列表，返回 { list, total }
 */
function getOrderList(params) {
  if (USE_MOCK) return mock.getOrderList(params);
  return get('/api/orders', params).then(function(res) {
    return {
      list: (res.list || []).map(adaptOrder),
      total: res.total || 0,
    };
  });
}

/**
 * 用户订单详情
 */
function getOrderDetail(orderId) {
  if (USE_MOCK) return mock.getOrderDetail(orderId);
  return get('/api/orders/' + orderId).then(function(o) {
    return adaptOrder(o);
  });
}

/**
 * 创建订单，返回 { orderId, ... }
 */
function createOrder(params) {
  if (USE_MOCK) return mock.createOrder(params);
  return post('/api/orders', {
    productId: params.productId,
    quantity: params.quantity,
    phone: params.phone,
  });
}

/**
 * 申请退款
 */
function requestRefund(orderId, reason) {
  if (USE_MOCK) return Promise.resolve({ success: true });
  return post('/api/orders/' + orderId + '/refund', { reason: reason });
}

/**
 * 刷新核销二维码 Token
 */
function refreshVerifyCode(orderId) {
  if (USE_MOCK) return Promise.resolve({ qrCodeData: 'mock_qr_' + orderId + '_' + Date.now() });
  return post('/api/orders/' + orderId + '/qrcode');
}

/**
 * 用户登录（小红书 OAuth code 换 token）
 */
function userLogin(code) {
  if (USE_MOCK) {
    return Promise.resolve({
      token: 'mock_token_' + Date.now(),
      userInfo: {
        userId: 'u001',
        nickname: '小红薯用户',
        avatarUrl: 'https://picsum.photos/seed/avatar1/100/100',
        redNoteOpenId: 'mock_openid_001',
      },
    });
  }
  return post('/api/user/login', { code: code });
}

// ===================================================================
// 商家端 API
// ===================================================================

/**
 * 商家登录（手机号 + 短信验证码）
 * 注意：后端字段名为 code，不是 smsCode
 */
function merchantLogin(phone, smsCode) {
  if (USE_MOCK) {
    return Promise.resolve({
      token: 'mock_merchant_token_' + Date.now(),
      merchantInfo: {
        merchantId: 'm001',
        name: '薇娅美发',
        phone: phone,
      },
    });
  }
  return post('/api/merchant/login', { phone: phone, code: smsCode });
}

/**
 * 发送短信验证码（商家端）
 */
function sendSmsCode(phone) {
  if (USE_MOCK) return Promise.resolve({ success: true });
  return post('/api/merchant/sms/send', { phone: phone });
}

/**
 * 获取商家今日统计
 */
function getMerchantStats() {
  if (USE_MOCK) return mock.getMerchantStats('m001');
  return merchantRequest({ url: '/api/merchant/stats' });
}

/**
 * 商家订单列表，返回 { list, total }
 */
function getMerchantOrders(params) {
  if (USE_MOCK) return mock.getMerchantOrders(params);
  return merchantRequest({ url: '/api/merchant/orders', data: params }).then(function(res) {
    return {
      list: (res.list || []).map(adaptOrder),
      total: res.total || 0,
    };
  });
}

/**
 * 商家商品列表，返回 { list, total }
 */
function getMerchantProducts() {
  if (USE_MOCK) return mock.getMerchantProducts('m001');
  return merchantRequest({ url: '/api/merchant/products' }).then(function(res) {
    return {
      list: (res.list || []).map(adaptProduct),
      total: res.total || 0,
    };
  });
}

/**
 * 更新商品上架/下架状态
 */
function updateProductStatus(productId, status) {
  if (USE_MOCK) return Promise.resolve({ success: true });
  return merchantRequest({
    url: '/api/merchant/products/' + productId + '/status',
    method: 'PUT',
    data: { status: status },
  });
}

/**
 * 保存商品（新增或编辑）
 */
function saveProduct(data) {
  if (USE_MOCK) return Promise.resolve({ productId: 'p_' + Date.now() });
  var method = data.productId ? 'PUT' : 'POST';
  var url = data.productId
    ? '/api/merchant/products/' + data.productId
    : '/api/merchant/products';
  return merchantRequest({ url: url, method: method, data: data });
}

/**
 * 核销订单（商家扫码或手动输入核销码）
 * 返回格式：{ success, order?, reason?, message }
 */
function verifyCode(code, method) {
  if (USE_MOCK) return mock.verifyCode(code);
  return merchantRequest({
    url: '/api/merchant/verify',
    method: 'POST',
    data: {
      method: method || 'manual',
      code: code,
    },
  });
}

/**
 * 获取商家单个商品详情（用于编辑页回填表单）
 */
function getMerchantProductDetail(productId) {
  if (USE_MOCK) {
    var found = (mock.PRODUCTS || []).filter(function(p) {
      return p.productId === productId || String(p.id) === String(productId);
    });
    var p = found.length ? found[0] : (mock.PRODUCTS && mock.PRODUCTS[0]);
    return Promise.resolve(adaptProduct(p));
  }
  return merchantRequest({ url: '/api/merchant/products/' + productId }).then(adaptProduct);
}

/**
 * 商家处理退款（accept 同意 / reject 拒绝）
 */
function handleRefund(orderId, action, reason) {
  if (USE_MOCK) return Promise.resolve({ success: true });
  return merchantRequest({
    url: '/api/merchant/refund/' + orderId,
    method: 'POST',
    data: { action: action, reason: reason },
  });
}

module.exports = {
  // 用户端
  getBanners,
  getCategories,
  getNearbyStores,
  getStoreDetail,
  getFeaturedProducts,
  getProductDetail,
  getOrderList,
  getOrderDetail,
  createOrder,
  requestRefund,
  refreshVerifyCode,
  userLogin,
  // 商家端
  merchantLogin,
  sendSmsCode,
  getMerchantStats,
  getMerchantOrders,
  getMerchantProducts,
  updateProductStatus,
  saveProduct,
  getMerchantProductDetail,
  verifyCode,
  handleRefund,
};
