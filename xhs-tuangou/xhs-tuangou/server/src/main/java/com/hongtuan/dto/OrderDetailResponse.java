package com.hongtuan.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class OrderDetailResponse {

    // 订单基本信息
    private String orderId;
    private Integer quantity;
    private BigDecimal totalAmount;
    private String status;
    private String verificationCode;
    private String qrCodeToken;
    private LocalDateTime expireTime;
    private LocalDateTime createTime;
    private String phone;
    private String refundReason;

    // 商品信息
    private Long productId;
    private String productName;
    private String productImage;
    private BigDecimal groupPrice;
    private BigDecimal originalPrice;
    private String usageTimeRange;
    private String usageRules;

    // 门店信息（扁平字段，api.js 侧会组装成 store 对象）
    private Long storeId;
    private String storeName;
    private String storeAddress;
    private String storePhone;
    private BigDecimal storeLatitude;
    private BigDecimal storeLongitude;
}
