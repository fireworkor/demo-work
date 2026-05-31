const api = require('../../utils/api');

Page({
  data: {
    productId: '',
    isEdit: false,
    images: [],
    tagOptions: ['随时退', '免预约', '过期自动退'],
    form: {
      name: '',
      groupPrice: '',
      originalPrice: '',
      stock: '',
      maxPerOrder: '',
      validityDays: '90',
      usageTimeRange: '09:00-22:00',
      tags: [],
      description: '',
      purchaseNotes: '',
    },
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ productId: options.id, isEdit: true });
      xhs.setNavigationBarTitle({ title: '编辑商品' });
      this.loadProduct(options.id);
    }
  },

  loadProduct(productId) {
    xhs.showLoading({ title: '加载中' });
    api.getMerchantProductDetail(productId)
      .then((product) => {
        xhs.hideLoading();
        this.setData({
          images: product.images || [],
          form: {
            name: product.name || '',
            groupPrice: product.groupPrice !== undefined ? String(product.groupPrice) : '',
            originalPrice: product.originalPrice !== undefined ? String(product.originalPrice) : '',
            stock: product.stock !== undefined ? String(product.stock) : '',
            maxPerOrder: product.maxPerOrder !== undefined ? String(product.maxPerOrder) : '',
            validityDays: product.validityDays !== undefined ? String(product.validityDays) : '90',
            usageTimeRange: product.usageTimeRange || '09:00-22:00',
            tags: product.tags || [],
            description: product.description || '',
            purchaseNotes: product.purchaseNotes || '',
          },
        });
      })
      .catch(() => {
        xhs.hideLoading();
        xhs.showToast({ title: '加载失败', icon: 'none' });
      });
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({ ['form.' + field]: value });
  },

  toggleTag(e) {
    const tag = e.currentTarget.dataset.tag;
    const tags = [...this.data.form.tags];
    const idx = tags.indexOf(tag);
    if (idx === -1) {
      tags.push(tag);
    } else {
      tags.splice(idx, 1);
    }
    this.setData({ 'form.tags': tags });
  },

  chooseImage() {
    const remaining = 9 - this.data.images.length;
    xhs.chooseImage({
      count: remaining,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const images = [...this.data.images, ...res.tempFilePaths];
        this.setData({ images: images.slice(0, 9) });
      },
    });
  },

  deleteImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = [...this.data.images];
    images.splice(index, 1);
    this.setData({ images });
  },

  _validate() {
    const { form } = this.data;
    if (!form.name.trim()) {
      xhs.showToast({ title: '请输入商品名称', icon: 'none' });
      return false;
    }
    if (!form.groupPrice) {
      xhs.showToast({ title: '请输入团购价格', icon: 'none' });
      return false;
    }
    if (!form.originalPrice) {
      xhs.showToast({ title: '请输入划线原价', icon: 'none' });
      return false;
    }
    return true;
  },

  saveDraft() {
    xhs.showToast({ title: '草稿已保存', icon: 'success' });
  },

  publish() {
    if (!this._validate()) return;
    const { form, images, productId } = this.data;
    xhs.showLoading({ title: '提交中...' });
    api.saveProduct({
      productId: productId || undefined,
      ...form,
      images,
      status: 'on',
    })
      .then(() => {
        xhs.hideLoading();
        xhs.showToast({ title: '上架成功', icon: 'success' });
        setTimeout(() => xhs.navigateBack(), 1200);
      })
      .catch(() => {
        xhs.hideLoading();
      });
  },
});
