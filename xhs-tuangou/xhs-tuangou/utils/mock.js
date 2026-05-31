/**
 * Mock 数据层
 * 后端未就绪时使用，接口对齐真实数据结构
 */

const BANNERS = [
  {
    id: '1',
    imageUrl: 'https://picsum.photos/seed/banner1/750/328',
    linkType: 'product',
    linkId: 'p001',
  },
  {
    id: '2',
    imageUrl: 'https://picsum.photos/seed/banner2/750/328',
    linkType: 'store',
    linkId: 's001',
  },
  {
    id: '3',
    imageUrl: 'https://picsum.photos/seed/banner3/750/328',
    linkType: 'none',
    linkId: '',
  },
];

const CATEGORIES = [
  { id: 'cat1', name: '美发', icon: '💇', color: '#FFF0F2' },
  { id: 'cat2', name: '美甲', icon: '💅', color: '#F0F5FF' },
  { id: 'cat3', name: '美容', icon: '🌸', color: '#FFF7E6' },
  { id: 'cat4', name: '餐饮', icon: '🍜', color: '#F6FFED' },
  { id: 'cat5', name: '休闲', icon: '☕', color: '#F9F0FF' },
  { id: 'cat6', name: '更多', icon: '🔍', color: '#F5F5F5' },
];

const STORES = [
  {
    storeId: 's001',
    merchantId: 'm001',
    name: '薇娅美发沙龙',
    logo: 'https://picsum.photos/seed/store1/100/100',
    coverImage: 'https://picsum.photos/seed/storecover1/750/420',
    images: [
      'https://picsum.photos/seed/storeimg1/750/420',
      'https://picsum.photos/seed/storeimg2/750/420',
    ],
    address: '上海市静安区南京西路1288号',
    city: '上海',
    latitude: 31.2304,
    longitude: 121.4737,
    phone: '021-62888888',
    distance: 320,
    minPrice: 9.9,
    salesCount: 361,
    description: '专业美发 · 高级感造型 · 10年品牌',
    tags: ['到店团购', '免预约'],
    categoryId: 'cat1',
  },
  {
    storeId: 's002',
    merchantId: 'm002',
    name: '莫奈法式美甲',
    logo: 'https://picsum.photos/seed/store2/100/100',
    coverImage: 'https://picsum.photos/seed/storecover2/750/420',
    images: [
      'https://picsum.photos/seed/storeimg3/750/420',
    ],
    address: '上海市黄浦区淮海中路688号',
    city: '上海',
    latitude: 31.2200,
    longitude: 121.4700,
    phone: '021-53888888',
    distance: 1200,
    minPrice: 29.9,
    salesCount: 128,
    description: '法式美甲 · 精致手部护理',
    tags: ['到店团购', '随时退'],
    categoryId: 'cat2',
  },
  {
    storeId: 's003',
    merchantId: 'm003',
    name: '星野咖啡 · 精品手冲',
    logo: 'https://picsum.photos/seed/store3/100/100',
    coverImage: 'https://picsum.photos/seed/storecover3/750/420',
    images: [],
    address: '上海市长宁区古北路888号',
    city: '上海',
    latitude: 31.2050,
    longitude: 121.4100,
    phone: '021-22888888',
    distance: 2500,
    minPrice: 19.9,
    salesCount: 892,
    description: '精品单品咖啡 · 手冲 · 拉花',
    tags: ['到店团购'],
    categoryId: 'cat5',
  },
  {
    storeId: 's004',
    merchantId: 'm004',
    name: '桃花朵朵美容SPA',
    logo: 'https://picsum.photos/seed/store4/100/100',
    coverImage: 'https://picsum.photos/seed/storecover4/750/420',
    images: [],
    address: '上海市浦东新区世纪大道100号',
    city: '上海',
    latitude: 31.2360,
    longitude: 121.5000,
    phone: '021-38888888',
    distance: 3800,
    minPrice: 59.9,
    salesCount: 56,
    description: '深层护肤 · 韩式水光 · 精致肌肤',
    tags: ['到店团购', '过期自动退'],
    categoryId: 'cat3',
  },
];

const PRODUCTS = [
  {
    productId: 'p001',
    merchantId: 'm001',
    storeId: 's001',
    name: '薇娅沙龙 · 女士精剪造型套餐',
    images: [
      'https://picsum.photos/seed/prod1a/750/750',
      'https://picsum.photos/seed/prod1b/750/750',
    ],
    groupPrice: 9.9,
    originalPrice: 188,
    stock: 200,
    salesCount: 361,
    tags: ['随时退', '免预约', '过期自动退'],
    validityType: 'days',
    validityDays: 90,
    usageTimeRange: '09:00-22:00',
    applicableStores: ['s001'],
    maxPerOrder: 5,
    description: '专业发型师一对一服务，包含洗发、精剪、造型吹发，让你每天都有好发型！',
    serviceItems: [
      { name: '普通发型师剪发', price: 9.9 },
      { name: '高级发型师剪发', price: 29.9 },
      { name: '首席发型师剪发', price: 59.9 },
    ],
    usageRules: '每次消费限用1份，不可叠加其他优惠，不含染烫',
    purchaseNotes: '请提前预约，节假日可能需要排队；本券不可与其他优惠同时使用',
    status: 'on',
  },
  {
    productId: 'p002',
    merchantId: 'm002',
    storeId: 's002',
    name: '莫奈法式美甲 · 精致美甲套餐',
    images: [
      'https://picsum.photos/seed/prod2a/750/750',
    ],
    groupPrice: 29.9,
    originalPrice: 299,
    stock: 50,
    salesCount: 128,
    tags: ['随时退', '过期自动退'],
    validityType: 'days',
    validityDays: 60,
    usageTimeRange: '10:00-21:00',
    applicableStores: ['s002'],
    maxPerOrder: 2,
    description: '法式美甲套餐，包含手部护理、美甲设计，专业美甲师服务',
    serviceItems: [
      { name: '素甲修护', price: 29.9 },
      { name: '法式光疗甲', price: 49.9 },
    ],
    usageRules: '每次消费限用1份',
    purchaseNotes: '请提前预约，不接受拒绝理由退款',
    status: 'on',
  },
  {
    productId: 'p003',
    merchantId: 'm003',
    storeId: 's003',
    name: '星野咖啡 · 双人下午茶套餐',
    images: [
      'https://picsum.photos/seed/prod3a/750/750',
    ],
    groupPrice: 19.9,
    originalPrice: 68,
    stock: 500,
    salesCount: 892,
    tags: ['随时退'],
    validityType: 'days',
    validityDays: 30,
    usageTimeRange: '08:00-22:00',
    applicableStores: ['s003'],
    maxPerOrder: 10,
    description: '精品手冲咖啡双人套餐，含招牌单品咖啡2杯+小食1份',
    serviceItems: [
      { name: '单人美式/拿铁', price: 9.9 },
      { name: '双人下午茶套餐', price: 19.9 },
    ],
    usageRules: '每次消费限用1份，周末节假日同样适用',
    purchaseNotes: '无需预约，到店出示核销码即可消费',
    status: 'on',
  },
  {
    productId: 'p004',
    merchantId: 'm004',
    storeId: 's004',
    name: '桃花朵朵 · 韩式水光针体验',
    images: [
      'https://picsum.photos/seed/prod4a/750/750',
    ],
    groupPrice: 59.9,
    originalPrice: 580,
    stock: 30,
    salesCount: 56,
    tags: ['过期自动退'],
    validityType: 'days',
    validityDays: 45,
    usageTimeRange: '10:00-20:00',
    applicableStores: ['s004'],
    maxPerOrder: 1,
    description: '韩式水光补水护理体验，深层保湿，改善肤质',
    serviceItems: [
      { name: '基础水光护理', price: 59.9 },
    ],
    usageRules: '每次消费限用1份，需提前预约',
    purchaseNotes: '请提前1天预约，肌肤敏感者请告知美容师',
    status: 'on',
  },
];

const ORDERS = [
  {
    orderId: 'ORD20240101001',
    userId: 'u001',
    merchantId: 'm001',
    productId: 'p001',
    product: PRODUCTS[0],
    store: STORES[0],
    quantity: 2,
    totalAmount: 19.8,
    discountAmount: 0,
    phone: '13812345678',
    status: 'pending_use',
    verificationCode: '384729103847',
    expireTime: '2024-03-31 23:59:59',
    createTime: '2024-01-01 10:00:00',
    payTime: '2024-01-01 10:00:30',
  },
  {
    orderId: 'ORD20240102002',
    userId: 'u001',
    merchantId: 'm003',
    productId: 'p003',
    product: PRODUCTS[2],
    store: STORES[2],
    quantity: 1,
    totalAmount: 19.9,
    discountAmount: 0,
    phone: '13812345678',
    status: 'used',
    verificationCode: '920384756123',
    expireTime: '2024-01-31 23:59:59',
    createTime: '2024-01-02 14:30:00',
    payTime: '2024-01-02 14:30:20',
  },
];

const MERCHANTS = [
  {
    merchantId: 'm001',
    name: '薇娅美发',
    phone: '13900000001',
    stores: [STORES[0]],
    todayOrders: 12,
    todayVerify: 8,
    todayRevenue: 198.0,
  },
];

// Mock API 函数

function mockDelay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms || 300));
}

async function getBanners() {
  await mockDelay();
  return BANNERS;
}

async function getCategories() {
  await mockDelay();
  return CATEGORIES;
}

async function getNearbyStores(params) {
  await mockDelay();
  return { list: STORES, total: STORES.length };
}

async function getStoreDetail(storeId) {
  await mockDelay();
  const store = STORES.find(s => s.storeId === storeId) || STORES[0];
  const products = PRODUCTS.filter(p => p.storeId === store.storeId);
  return { store, products };
}

async function getFeaturedProducts() {
  await mockDelay();
  return PRODUCTS;
}

async function getProductDetail(productId) {
  await mockDelay();
  const product = PRODUCTS.find(p => p.productId === productId) || PRODUCTS[0];
  const store = STORES.find(s => s.storeId === product.storeId) || STORES[0];
  return { product, store };
}

async function getOrderList(params) {
  await mockDelay();
  const status = params && params.status;
  const list = status && status !== 'all'
    ? ORDERS.filter(o => o.status === status)
    : ORDERS;
  return { list, total: list.length };
}

async function getOrderDetail(orderId) {
  await mockDelay();
  return ORDERS.find(o => o.orderId === orderId) || ORDERS[0];
}

async function createOrder(params) {
  await mockDelay(500);
  return {
    orderId: 'ORD' + Date.now(),
    payParams: { timeStamp: '1234567890', nonceStr: 'mock', package: 'mock', signType: 'RSA', paySign: 'mock' },
  };
}

async function getMerchantStats(merchantId) {
  await mockDelay();
  return MERCHANTS.find(m => m.merchantId === merchantId) || MERCHANTS[0];
}

async function getMerchantOrders(params) {
  await mockDelay();
  return { list: ORDERS, total: ORDERS.length };
}

async function getMerchantProducts(merchantId) {
  await mockDelay();
  return { list: PRODUCTS, total: PRODUCTS.length };
}

async function verifyCode(code) {
  await mockDelay(800);
  // 模拟核销逻辑：固定某个码成功
  const order = ORDERS.find(o => o.verificationCode === code && o.status === 'pending_use');
  if (order) {
    return { success: true, order, message: '核销成功' };
  }
  return { success: false, reason: 'CODE_INVALID', message: '核销码无效或已使用' };
}

module.exports = {
  getBanners,
  getCategories,
  getNearbyStores,
  getStoreDetail,
  getFeaturedProducts,
  getProductDetail,
  getOrderList,
  getOrderDetail,
  createOrder,
  getMerchantStats,
  getMerchantOrders,
  getMerchantProducts,
  verifyCode,
  STORES,
  PRODUCTS,
  ORDERS,
  MERCHANTS,
};
