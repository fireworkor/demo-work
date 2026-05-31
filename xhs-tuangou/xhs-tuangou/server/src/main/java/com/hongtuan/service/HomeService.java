package com.hongtuan.service;

import com.hongtuan.dto.HomeResponse;
import com.hongtuan.entity.Banner;
import com.hongtuan.entity.Category;
import com.hongtuan.entity.Product;
import com.hongtuan.entity.Store;
import com.hongtuan.repository.BannerRepository;
import com.hongtuan.repository.CategoryRepository;
import com.hongtuan.repository.ProductRepository;
import com.hongtuan.repository.StoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HomeService {

    private final BannerRepository bannerRepository;
    private final CategoryRepository categoryRepository;
    private final StoreRepository storeRepository;
    private final ProductRepository productRepository;

    public HomeResponse getHomeData() {
        List<Banner> banners = bannerRepository.findByStatusOrderBySortAsc(1);
        List<Category> categories = categoryRepository.findAllByOrderBySortAsc();
        List<Store> stores = storeRepository.findAllActive();
        List<HomeResponse.FeaturedStore> featuredStores = buildFeaturedStores(stores);

        return HomeResponse.builder()
                .banners(banners)
                .categories(categories)
                .featuredStores(featuredStores)
                .build();
    }

    /**
     * 获取富化门店列表（含 minPrice、salesCount），支持分类过滤
     * 供 /api/stores/nearby 使用
     */
    public List<HomeResponse.FeaturedStore> getFeaturedStores(String categoryId) {
        List<Store> stores = storeRepository.findAllActive();
        if (StringUtils.hasText(categoryId)) {
            stores = stores.stream()
                    .filter(s -> categoryId.equals(s.getCategoryId()))
                    .collect(Collectors.toList());
        }
        return buildFeaturedStores(stores);
    }

    private List<HomeResponse.FeaturedStore> buildFeaturedStores(List<Store> stores) {
        List<HomeResponse.FeaturedStore> result = new ArrayList<>();
        for (Store store : stores) {
            List<Product> products = productRepository.findByStoreIdAndStatus(store.getId(), "on");
            BigDecimal minPrice = products.stream()
                    .map(Product::getGroupPrice)
                    .min(BigDecimal::compareTo)
                    .orElse(null);
            int totalSales = products.stream()
                    .mapToInt(Product::getSalesCount)
                    .sum();

            result.add(HomeResponse.FeaturedStore.builder()
                    .id(store.getId())
                    .name(store.getName())
                    .coverImage(store.getCoverImage())
                    .address(store.getAddress())
                    .city(store.getCity())
                    .tags(store.getTags())
                    .categoryId(store.getCategoryId())
                    .minPrice(minPrice)
                    .salesCount(totalSales)
                    .build());
        }
        return result;
    }
}
