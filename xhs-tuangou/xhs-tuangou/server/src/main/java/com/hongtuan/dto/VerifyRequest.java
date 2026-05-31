package com.hongtuan.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VerifyRequest {

    /**
     * 核销方式: scan（扫码）或 manual（手动输入核销码）
     */
    @NotBlank(message = "核销方式不能为空")
    private String method;

    /**
     * 扫码时传入 QR Token，手动时传入核销码
     */
    @NotBlank(message = "核销凭证不能为空")
    private String code;
}
