package com.hongtuan.controller;

import com.hongtuan.common.ApiResponse;
import com.hongtuan.common.BusinessException;
import com.hongtuan.dto.MerchantLoginRequest;
import com.hongtuan.dto.MerchantLoginResponse;
import com.hongtuan.dto.OrderDetailResponse;
import com.hongtuan.dto.SmsCodeRequest;
import com.hongtuan.entity.Product;
import com.hongtuan.service.MerchantService;
import com.hongtuan.service.OrderService;
import com.hongtuan.service.ProductService;
import com.hongtuan.service.SmsService;
import com.hongtuan.service.VerificationService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/merchant")
@RequiredArgsConstructor
public class MerchantController {

    private final MerchantService merchantService;
    private final SmsService smsService;
    private final VerificationService verificationService;
    private final ProductService productService;
    private final OrderService orderService;

    /** POST /api/merchant/sms/send — 发送短信验证码 */
    @PostMapping("/sms/send")
    public ApiResponse<Void> sendSms(@Valid @RequestBody SmsCodeRequest req) {
        smsService.sendCode(req.getPhone());
        return ApiResponse.ok();
    }

    /** POST /api/merchant/login — 商家登录 */
    @PostMapping("/login")
    public ApiResponse<MerchantLoginResponse> login(@Valid @RequestBody MerchantLoginRequest req) {
        return ApiResponse.ok(merchantService.login(req.getPhone(), req.getCode()));
    }

    /** GET /api/merchant/info — 商家信息 */
    @GetMapping("/info")
    public ApiResponse<MerchantLoginResponse.MerchantInfo> info(HttpServletRequest request) {
        return ApiResponse.ok(merchantService.getInfo(requireMerchantId(request)));
    }

    /** GET /api/merchant/stats — 今日统计 */
    @GetMapping("/stats")
    public ApiResponse<MerchantService.MerchantStats> stats(HttpServletRequest request) {
        return ApiResponse.ok(merchantService.getStats(requireMerchantId(request)));
    }

    /**
     * GET /api/merchant/orders?status= — 商家订单列表，返回 {list, total}
     */
    @GetMapping("/orders")
    public ApiResponse<Map<String, Object>> orders(
            @RequestParam(required = false) String status,
            HttpServletRequest request) {
        Long merchantId = requireMerchantId(request);
        List<OrderDetailResponse> list = verificationService.merchantOrders(merchantId, status);
        return ApiResponse.ok(Map.of("list", list, "total", list.size()));
    }

    /**
     * GET /api/merchant/products — 商家商品列表，返回 {list, total}
     */
    @GetMapping("/products")
    public ApiResponse<Map<String, Object>> products(HttpServletRequest request) {
        Long merchantId = requireMerchantId(request);
        List<Product> list = productService.listByMerchant(merchantId);
        return ApiResponse.ok(Map.of("list", list, "total", list.size()));
    }

    /**
     * PUT /api/merchant/products/{id}/status — 更新商品上架/下架
     */
    @PutMapping("/products/{id}/status")
    public ApiResponse<Void> updateProductStatus(
            @PathVariable Long id,
            @RequestBody StatusRequest req,
            HttpServletRequest request) {
        Long merchantId = requireMerchantId(request);
        productService.updateStatus(merchantId, id, req.getStatus());
        return ApiResponse.ok();
    }

    /**
     * POST /api/merchant/refund/{orderId} — 商家处理退款
     * body: { action: "accept"|"reject", reason: "" }
     */
    @PostMapping("/refund/{orderId}")
    public ApiResponse<Void> handleRefund(
            @PathVariable String orderId,
            @RequestBody RefundActionRequest req,
            HttpServletRequest request) {
        Long merchantId = requireMerchantId(request);
        orderService.handleMerchantRefund(merchantId, orderId, req.getAction(), req.getReason());
        return ApiResponse.ok();
    }

    // ---------------------------------------------------------------

    @Data
    static class StatusRequest {
        private String status;
    }

    @Data
    static class RefundActionRequest {
        private String action;
        private String reason;
    }

    private Long requireMerchantId(HttpServletRequest request) {
        Object merchantId = request.getAttribute("merchantId");
        if (merchantId == null) throw BusinessException.unauthorized();
        return (Long) merchantId;
    }
}
