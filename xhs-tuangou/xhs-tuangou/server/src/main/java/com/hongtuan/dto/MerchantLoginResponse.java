package com.hongtuan.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MerchantLoginResponse {

    private String token;
    private MerchantInfo merchantInfo;

    @Data
    @Builder
    public static class MerchantInfo {
        private Long merchantId;
        private String name;
        private String logo;
        private String phone;
    }
}
