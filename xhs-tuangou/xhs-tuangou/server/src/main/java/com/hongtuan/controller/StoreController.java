package com.hongtuan.controller;

import com.hongtuan.common.ApiResponse;
import com.hongtuan.dto.HomeResponse;
import com.hongtuan.entity.Product;
import com.hongtuan.entity.Store;
import com.hongtuan.service.HomeService;
import com.hongtuan.service.ProductService;
import com.hongtuan.service.StoreService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stores")
@RequiredArgsConstructor
public class StoreController {

    private final StoreService storeService;
    private final ProductService productService;
    private final HomeService homeService;

    /**
     * GET /api/stores?categoryId= — 原始门店列表，返回 {list, total}
     */
    @GetMapping
    public ApiResponse<Map<String, Object>> list(
            @RequestParam(required = false) String categoryId) {
        List<Store> stores = storeService.list(categoryId);
        return ApiResponse.ok(Map.of("list", stores, "total", stores.size()));
    }

    /**
     * GET /api/stores/nearby?categoryId= — 富化门店列表（含 minPrice、salesCount）
     * 首页用，返回 {list, total}
     */
    @GetMapping("/nearby")
    public ApiResponse<Map<String, Object>> nearby(
            @RequestParam(required = false) String categoryId) {
        List<HomeResponse.FeaturedStore> stores = homeService.getFeaturedStores(categoryId);
        return ApiResponse.ok(Map.of("list", stores, "total", stores.size()));
    }

    /**
     * GET /api/stores/{id} — 门店详情，返回 {store, products}
     */
    @GetMapping("/{id}")
    public ApiResponse<Map<String, Object>> detail(@PathVariable Long id) {
        Store store = storeService.detail(id);
        List<Product> products = productService.listByStore(id);
        return ApiResponse.ok(Map.of("store", store, "products", products));
    }
}
