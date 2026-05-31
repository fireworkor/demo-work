package com.hongtuan.service;

import com.hongtuan.common.BusinessException;
import com.hongtuan.dto.OrderDetailResponse;
import com.hongtuan.entity.Order;
import com.hongtuan.entity.Product;
import com.hongtuan.entity.Store;
import com.hongtuan.entity.VerificationRecord;
import com.hongtuan.repository.OrderRepository;
import com.hongtuan.repository.ProductRepository;
import com.hongtuan.repository.StoreRepository;
import com.hongtuan.repository.VerificationRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VerificationService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final StoreRepository storeRepository;
    private final VerificationRecordRepository recordRepository;

    /**
     * 扫码核销（通过 QR Token）
     */
    @Transactional
    public OrderDetailResponse verifyByQrToken(Long merchantId, String qrToken) {
        Order order = orderRepository.findByQrCodeToken(qrToken)
                .orElseThrow(() -> new BusinessException("无效的二维码，请让用户刷新后重试"));

        // 检查 Token 是否过期
        if (order.getQrTokenExpire() == null || order.getQrTokenExpire().isBefore(LocalDateTime.now())) {
            throw new BusinessException("二维码已过期，请让用户刷新后重试");
        }

        return doVerify(order, merchantId, "scan");
    }

    /**
     * 手动输入核销码核销
     */
    @Transactional
    public OrderDetailResponse verifyByCode(Long merchantId, String verificationCode) {
        Order order = orderRepository.findByVerificationCode(verificationCode)
                .orElseThrow(() -> new BusinessException("核销码不存在"));

        return doVerify(order, merchantId, "manual");
    }

    /**
     * 商家订单列表
     */
    public List<OrderDetailResponse> merchantOrders(Long merchantId, String status) {
        List<Order> orders;
        if (status != null && !status.isBlank()) {
            orders = orderRepository.findByMerchantIdAndStatusOrderByCreateTimeDesc(merchantId, status);
        } else {
            orders = orderRepository.findByMerchantIdOrderByCreateTimeDesc(merchantId);
        }
        return orders.stream().map(this::buildDetailResponse).collect(Collectors.toList());
    }

    // ---------------------------------------------------------------
    // 私有辅助方法
    // ---------------------------------------------------------------

    private OrderDetailResponse doVerify(Order order, Long merchantId, String method) {
        // 校验归属商家
        if (!order.getMerchantId().equals(merchantId)) {
            throw new BusinessException("该订单不属于您的商家");
        }
        if (!"pending_use".equals(order.getStatus())) {
            String msg = switch (order.getStatus()) {
                case "used" -> "该订单已核销";
                case "refunded", "refunding" -> "该订单已退款";
                case "expired" -> "该订单已过期";
                default -> "订单状态异常，无法核销";
            };
            throw new BusinessException(msg);
        }

        // 检查核销码是否过期
        if (order.getExpireTime() != null && order.getExpireTime().isBefore(LocalDateTime.now())) {
            order.setStatus("expired");
            orderRepository.save(order);
            throw new BusinessException("该订单核销码已过期");
        }

        order.setStatus("used");
        order.setQrCodeToken(null);
        order.setQrTokenExpire(null);
        orderRepository.save(order);

        // 记录核销记录
        VerificationRecord record = new VerificationRecord();
        record.setOrderId(order.getOrderId());
        record.setMerchantId(merchantId);
        record.setStoreId(order.getStoreId());
        record.setVerifyMethod(method);
        record.setVerifyTime(LocalDateTime.now());
        recordRepository.save(record);

        return buildDetailResponse(order);
    }

    private OrderDetailResponse buildDetailResponse(Order order) {
        Product product = productRepository.findById(order.getProductId()).orElse(null);
        Store store = order.getStoreId() != null
                ? storeRepository.findById(order.getStoreId()).orElse(null)
                : null;

        OrderDetailResponse.OrderDetailResponseBuilder builder = OrderDetailResponse.builder()
                .orderId(order.getOrderId())
                .quantity(order.getQuantity())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .verificationCode(order.getVerificationCode())
                .expireTime(order.getExpireTime())
                .createTime(order.getCreateTime())
                .phone(order.getPhone());

        if (product != null) {
            builder.productId(product.getId())
                    .productName(product.getName())
                    .groupPrice(product.getGroupPrice())
                    .originalPrice(product.getOriginalPrice());
        }

        if (store != null) {
            builder.storeId(store.getId())
                    .storeName(store.getName())
                    .storeAddress(store.getAddress());
        }

        return builder.build();
    }
}
