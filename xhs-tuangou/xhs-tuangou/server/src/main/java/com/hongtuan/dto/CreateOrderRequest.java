package com.hongtuan.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateOrderRequest {

    @NotNull(message = "商品ID不能为空")
    private Long productId;

    @NotNull(message = "购买数量不能为空")
    @Min(value = 1, message = "购买数量最少1份")
    @Max(value = 10, message = "购买数量最多10份")
    private Integer quantity;

    private String phone;  // 联系手机号（选填）
}
