package com.hongtuan.dto;

import com.hongtuan.entity.Banner;
import com.hongtuan.entity.Category;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class HomeResponse {

    private List<Banner> banners;
    private List<Category> categories;
    private List<FeaturedStore> featuredStores;

    @Data
    @Builder
    public static class FeaturedStore {
        private Long id;
        private String name;
        private String coverImage;
        private String address;
        private String city;
        private String tags;
        private String categoryId;
        private BigDecimal minPrice;   // 最低团购价
        private Integer salesCount;    // 总销量
    }
}
