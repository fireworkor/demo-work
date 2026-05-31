package com.hongtuan.controller;

import com.hongtuan.common.ApiResponse;
import com.hongtuan.entity.Product;
import com.hongtuan.entity.Store;
import com.hongtuan.service.ProductService;
import com.hongtuan.service.StoreService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final StoreService storeService;

    /**
     * GET /api/products?storeId= — 按门店查询商品列表
     */
    @GetMapping
    public ApiResponse<List<Product>> list(@RequestParam Long storeId) {
        return ApiResponse.ok(productService.listByStore(storeId));
    }

    /**
     * GET /api/products/featured — 热门推荐商品列表
     */
    @GetMapping("/featured")
    public ApiResponse<List<Product>> featured() {
        return ApiResponse.ok(productService.getFeatured());
    }

    /**
     * GET /api/products/{id} — 商品详情，返回 {product, store}
     */
    @GetMapping("/{id}")
    public ApiResponse<Map<String, Object>> detail(@PathVariable Long id) {
        Product product = productService.detail(id);
        Store store = storeService.detail(product.getStoreId());
        return ApiResponse.ok(Map.of("product", product, "store", store));
    }
}
