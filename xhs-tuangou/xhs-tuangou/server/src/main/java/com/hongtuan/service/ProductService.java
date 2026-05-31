package com.hongtuan.service;

import com.hongtuan.common.BusinessException;
import com.hongtuan.entity.Product;
import com.hongtuan.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    /**
     * 按门店查询上架商品
     */
    public List<Product> listByStore(Long storeId) {
        return productRepository.findByStoreIdAndStatus(storeId, "on");
    }

    /**
     * 热门推荐商品（按销量排序）
     */
    public List<Product> getFeatured() {
        return productRepository.findFeatured();
    }

    /**
     * 商品详情
     */
    public Product detail(Long productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> BusinessException.notFound("商品不存在"));
    }

    /**
     * 商家的全部商品列表
     */
    public List<Product> listByMerchant(Long merchantId) {
        return productRepository.findByMerchantId(merchantId);
    }

    /**
     * 更新商品上架/下架状态（仅限归属商家操作）
     */
    @Transactional
    public void updateStatus(Long merchantId, Long productId, String status) {
        if (!"on".equals(status) && !"off".equals(status)) {
            throw new BusinessException(400, "状态值不合法，仅支持 on 或 off");
        }
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> BusinessException.notFound("商品不存在"));
        if (!product.getMerchantId().equals(merchantId)) {
            throw new BusinessException(403, "无权操作该商品");
        }
        product.setStatus(status);
        productRepository.save(product);
    }
}
