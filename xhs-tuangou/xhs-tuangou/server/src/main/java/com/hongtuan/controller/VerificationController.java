package com.hongtuan.controller;

import com.hongtuan.common.ApiResponse;
import com.hongtuan.common.BusinessException;
import com.hongtuan.dto.OrderDetailResponse;
import com.hongtuan.service.VerificationService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/merchant/verify")
@RequiredArgsConstructor
public class VerificationController {

    private final VerificationService verificationService;

    /**
     * POST /api/merchant/verify — 核销订单（需商家登录）
     *
     * 请求体：{ method?: "scan"|"manual", code: string }
     * 响应：{ success: true, order: {...}, message: "核销成功" }
     *       或 { success: false, reason: "...", message: "..." }
     */
    @PostMapping
    public ApiResponse<Map<String, Object>> verify(
            @RequestBody VerifyCodeRequest req,
            HttpServletRequest request) {

        Long merchantId = requireMerchantId(request);
        String method = req.getMethod() != null ? req.getMethod() : "manual";
        String code = req.getCode();

        if (code == null || code.isBlank()) {
            return ApiResponse.ok(failResult("CODE_INVALID", "核销码不能为空"));
        }

        try {
            OrderDetailResponse order;
            if ("scan".equals(method)) {
                order = verificationService.verifyByQrToken(merchantId, code);
            } else {
                order = verificationService.verifyByCode(merchantId, code);
            }
            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("order", order);
            result.put("message", "核销成功");
            return ApiResponse.ok(result);
        } catch (BusinessException e) {
            return ApiResponse.ok(failResult("VERIFY_FAILED", e.getMessage()));
        }
    }

    // ---------------------------------------------------------------

    @Data
    static class VerifyCodeRequest {
        private String method;  // "scan" 或 "manual"，默认 "manual"
        private String code;
    }

    private Map<String, Object> failResult(String reason, String message) {
        Map<String, Object> map = new HashMap<>();
        map.put("success", false);
        map.put("reason", reason);
        map.put("message", message);
        return map;
    }

    private Long requireMerchantId(HttpServletRequest request) {
        Object merchantId = request.getAttribute("merchantId");
        if (merchantId == null) throw BusinessException.unauthorized();
        return (Long) merchantId;
    }
}
