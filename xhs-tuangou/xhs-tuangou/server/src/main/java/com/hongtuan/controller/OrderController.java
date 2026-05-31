package com.hongtuan.controller;

import com.hongtuan.common.ApiResponse;
import com.hongtuan.common.BusinessException;
import com.hongtuan.dto.CreateOrderRequest;
import com.hongtuan.dto.OrderDetailResponse;
import com.hongtuan.dto.RefundRequest;
import com.hongtuan.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    /**
     * POST /api/orders — 创建订单（需登录）
     */
    @PostMapping
    public ApiResponse<OrderDetailResponse> create(@Valid @RequestBody CreateOrderRequest req,
                                                    HttpServletRequest request) {
        Long userId = requireUserId(request);
        return ApiResponse.ok(orderService.createOrder(userId, req.getProductId(),
                req.getQuantity(), req.getPhone()));
    }

    /**
     * GET /api/orders?status= — 用户订单列表（需登录），返回 {list, total}
     */
    @GetMapping
    public ApiResponse<Map<String, Object>> list(
            @RequestParam(required = false) String status,
            HttpServletRequest request) {
        Long userId = requireUserId(request);
        List<OrderDetailResponse> orders = orderService.listByUser(userId, status);
        return ApiResponse.ok(Map.of("list", orders, "total", orders.size()));
    }

    /**
     * GET /api/orders/{orderId} — 订单详情（需登录）
     */
    @GetMapping("/{orderId}")
    public ApiResponse<OrderDetailResponse> detail(@PathVariable String orderId,
                                                    HttpServletRequest request) {
        Long userId = requireUserId(request);
        return ApiResponse.ok(orderService.getDetail(userId, orderId));
    }

    /**
     * POST /api/orders/{orderId}/qrcode — 刷新二维码 Token（需登录）
     */
    @PostMapping("/{orderId}/qrcode")
    public ApiResponse<Map<String, String>> refreshQrCode(@PathVariable String orderId,
                                                           HttpServletRequest request) {
        Long userId = requireUserId(request);
        String token = orderService.refreshQrToken(userId, orderId);
        return ApiResponse.ok(Map.of("qrCodeToken", token));
    }

    /**
     * POST /api/orders/{orderId}/refund — 申请退款（需登录）
     */
    @PostMapping("/{orderId}/refund")
    public ApiResponse<Void> refund(@PathVariable String orderId,
                                     @RequestBody(required = false) RefundRequest req,
                                     HttpServletRequest request) {
        Long userId = requireUserId(request);
        String reason = req != null ? req.getReason() : null;
        orderService.applyRefund(userId, orderId, reason);
        return ApiResponse.ok();
    }

    // ---------------------------------------------------------------

    private Long requireUserId(HttpServletRequest request) {
        Object userId = request.getAttribute("userId");
        if (userId == null) {
            throw BusinessException.unauthorized();
        }
        return (Long) userId;
    }
}
