// 美容沙龙 mock 数据

var store = {
  id: 's001',
  name: 'XX美容沙龙（示例店）',
  logo: '',
  bannerImage: '',
  address: 'XX市XX区XX路88号悦美大厦B1层',
  distance: '1.2 km',
  phone: '021-00000000'
};

var products = [
  {
    id: 'p001',
    name: '全身塑形·燃筋美骨套餐',
    subtitle: 'Body Sculpting Premium',
    tags: ['体态塑形', '燃筋美骨'],
    coverImages: ['', '', ''],
    originalPrice: 5160,
    discountPrice: 1559,
    type: '到店团购',
    storeId: 's001',
    services: [
      '全身燃筋美骨疗程 × 1次',
      '专属美容顾问一对一服务',
      '疗后护理套装一份',
      '免费停车位一位'
    ],
    notices: [
      '有效期：购买后180天内使用',
      '预约方式：购买后请提前1天电话预约',
      '不可与其他优惠叠加使用',
      '套餐限购2份，超出部分不享受优惠',
      '如需退款请在使用前联系客服'
    ]
  },
  {
    id: 'p002',
    name: '面部精雕·轮廓提升疗程',
    subtitle: 'Facial Contouring Lift',
    tags: ['面部轮廓', '紧致提升'],
    coverImages: ['', '', ''],
    originalPrice: 3980,
    discountPrice: 899,
    type: '到店团购',
    storeId: 's001',
    services: [
      '面部精雕提升疗程 × 1次',
      '定制护肤方案一份',
      '专属美容顾问服务'
    ],
    notices: [
      '有效期：购买后180天内使用',
      '预约方式：购买后请提前1天电话预约',
      '不可与其他优惠叠加使用',
      '敏感肌肤请提前告知顾问',
      '如需退款请在使用前联系客服'
    ]
  },
  {
    id: 'p003',
    name: '磁能愈肤·满盈生机套餐',
    subtitle: 'Magnetic Skin Renewal',
    tags: ['皮肤修复', '水光满溢'],
    coverImages: ['', '', ''],
    originalPrice: 2800,
    discountPrice: 680,
    type: '到店团购',
    storeId: 's001',
    services: [
      '磁能愈肤疗程 × 1次',
      '定制补水面膜一片',
      '专属顾问服务'
    ],
    notices: [
      '有效期：购买后90天内使用',
      '预约方式：购买后请提前1天电话预约',
      '不可与其他优惠叠加使用',
      '如需退款请在使用前联系客服'
    ]
  },
  {
    id: 'p004',
    name: '欧冠同款·塑能跃升疗程',
    subtitle: 'Sculpt Energy Rising',
    tags: ['塑形提升', '全身管理'],
    coverImages: ['', '', ''],
    originalPrice: 3200,
    discountPrice: 760,
    type: '到店团购',
    storeId: 's001',
    services: [
      '全身塑能跃升疗程 × 1次',
      '专属营养建议方案',
      '专属美容顾问服务'
    ],
    notices: [
      '有效期：购买后180天内使用',
      '预约方式：购买后请提前1天电话预约',
      '不可与其他优惠叠加使用',
      '如需退款请在使用前联系客服'
    ]
  },
  {
    id: 'p005',
    name: '深层补水·玻尿酸焕颜套餐',
    subtitle: 'Hyaluronic Glow Treatment',
    tags: ['深层补水', '焕亮肤色'],
    coverImages: ['', '', ''],
    originalPrice: 1980,
    discountPrice: 480,
    type: '团购到家',
    storeId: 's001',
    services: [
      '上门深层补水疗程 × 1次',
      '专业美容师上门服务',
      '玻尿酸护肤套装一份'
    ],
    notices: [
      '有效期：购买后60天内使用',
      '请提前2天预约上门时间',
      '仅限本市配送范围内',
      '如需退款请在使用前联系客服'
    ]
  },
  {
    id: 'p006',
    name: '精油舒压·全身SPA套餐',
    subtitle: 'Aromatherapy Full-body SPA',
    tags: ['舒压放松', '精油护理'],
    coverImages: ['', '', ''],
    originalPrice: 2400,
    discountPrice: 598,
    type: '团购到家',
    storeId: 's001',
    services: [
      '上门全身精油SPA × 1次',
      '精品精油套装一份',
      '专业美容师上门服务'
    ],
    notices: [
      '有效期：购买后90天内使用',
      '请提前2天预约上门时间',
      '仅限本市配送范围内',
      '如需退款请在使用前联系客服'
    ]
  }
];

var orders = [
  {
    id: 'o001',
    productId: 'p001',
    productName: '全身塑形·燃筋美骨套餐',
    productSubtitle: 'Body Sculpting Premium',
    amount: 1559,
    quantity: 1,
    status: 'pending',
    storeName: 'XX美容沙龙（示例店）',
    storeAddress: 'XX市XX区XX路88号悦美大厦B1层',
    contactName: '张三',
    contactPhone: '138****8888',
    appointmentDate: '2024-06-15',
    appointmentSlot: '上午 10:00-12:00',
    remark: '',
    verifyCode: '168523',
    createdAt: '2024-06-10 14:30:00'
  },
  {
    id: 'o002',
    productId: 'p002',
    productName: '面部精雕·轮廓提升疗程',
    productSubtitle: 'Facial Contouring Lift',
    amount: 899,
    quantity: 1,
    status: 'completed',
    storeName: 'XX美容沙龙（示例店）',
    storeAddress: 'XX市XX区XX路88号悦美大厦B1层',
    contactName: '李四',
    contactPhone: '139****6666',
    appointmentDate: '2024-05-20',
    appointmentSlot: '下午 14:00-16:00',
    remark: '请安排资深美容师',
    verifyCode: '279814',
    createdAt: '2024-05-18 10:00:00'
  },
  {
    id: 'o003',
    productId: 'p003',
    productName: '磁能愈肤·满盈生机套餐',
    productSubtitle: 'Magnetic Skin Renewal',
    amount: 680,
    quantity: 1,
    status: 'cancelled',
    storeName: 'XX美容沙龙（示例店）',
    storeAddress: 'XX市XX区XX路88号悦美大厦B1层',
    contactName: '王五',
    contactPhone: '135****5555',
    appointmentDate: '2024-05-10',
    appointmentSlot: '上午 10:00-12:00',
    remark: '',
    verifyCode: '395671',
    createdAt: '2024-05-08 09:00:00'
  }
];

var timeSlots = [
  '上午 09:00-10:00',
  '上午 10:00-11:00',
  '上午 11:00-12:00',
  '下午 14:00-15:00',
  '下午 15:00-16:00',
  '下午 16:00-17:00',
  '傍晚 17:00-18:00'
];

module.exports = {
  store: store,
  products: products,
  orders: orders,
  timeSlots: timeSlots
};
