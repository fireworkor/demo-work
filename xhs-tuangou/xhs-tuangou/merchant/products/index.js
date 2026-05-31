const api = require('../../utils/api');
const { formatPrice } = require('../../utils/format');

Page({
  data: {
    activeTab: 'on',
    products: [],
    loading: false,
  },

  onLoad() {
    this.loadProducts();
  },

  onShow() {
    this.loadProducts();
  },

  switchTab(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ activeTab: key, products: [] });
    this.loadProducts();
  },

  loadProducts() {
    this.setData({ loading: true });
    api.getMerchantProducts()
      .then((res) => {
        const status = this.data.activeTab;
        const products = res.list
          .filter(p => p.status === status)
          .map(p => ({
            ...p,
            groupPrice: formatPrice(p.groupPrice),
            originalPrice: formatPrice(p.originalPrice),
          }));
        this.setData({ products, loading: false });
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  toggleStatus(e) {
    const { id, status } = e.currentTarget.dataset;
    const newStatus = status === 'on' ? 'off' : 'on';
    const label = newStatus === 'on' ? '上架' : '下架';
    xhs.showModal({
      title: '确认操作',
      content: '确认' + label + '该商品？',
      success: (res) => {
        if (res.confirm) {
          api.updateProductStatus(id, newStatus)
            .then(() => {
              xhs.showToast({ title: label + '成功', icon: 'success' });
              this.loadProducts();
            });
        } else {
          // 恢复 switch 状态
          this.loadProducts();
        }
      },
    });
  },

  editProduct(e) {
    const id = e.currentTarget.dataset.id;
    xhs.navigateTo({ url: '/merchant/products/edit?id=' + id });
  },

  addProduct() {
    xhs.navigateTo({ url: '/merchant/products/edit' });
  },
});
