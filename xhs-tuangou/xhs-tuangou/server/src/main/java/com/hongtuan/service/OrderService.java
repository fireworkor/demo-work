package com.hongtuan.service;

import com.hongtuan.common.BusinessException;
import com.hongtuan.dto.OrderDetailResponse;
import com.hongtuan.entity.Order;
import com.hongtuan.entity.Product;
import com.hongtuan.entity.Store;
import com.hongtuan.repository.OrderRepository;
import com.hongtuan.repository.ProductRepository;
import com.hongtuan.repository.StoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final StoreRepository storeRepository;

    /**
     * 创建订单（模拟支付已完成）
     */
    @Transactional
    public OrderDetailResponse createOrder(Long userId, Long productId, Integer quantity, String phone) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> BusinessException.notFound("商品不存在"));

        if (!"on".equals(product.getStatus())) {
            throw new BusinessException("商品已下架");
        }
        if (product.getStock() < quantity) {
            throw new BusinessException("库存不足");
        }
        if (quantity > product.getMaxPerOrder()) {
            throw new BusinessException("超过单次购买上限 " + product.getMaxPerOrder() + " 份");
        }

        // 计算过期时间
        LocalDateTime expireTime = null;
        if ("days".equals(product.getValidityType()) && product.getValidityDays() != null) {
            expireTime = LocalDateTime.now().plusDays(product.getValidityDays());
        } else if ("fixed".equals(product.getValidityType()) && product.getValidityEnd() != null) {
            expireTime = product.getValidityEnd();
        }

        BigDecimal totalAmount = product.getGroupPrice().multiply(BigDecimal.valueOf(quantity));

        Order order = new Order();
        order.setOrderId(generateOrderId());
        order.setUserId(userId);
        order.setMerchantId(product.getMerchantId());
        order.setProductId(productId);
        order.setStoreId(product.getStoreId());
        order.setQuantity(quantity);
        order.setTotalAmount(totalAmount);
        order.setDiscountAmount(BigDecimal.ZERO);
        order.setPhone(phone);
        order.setStatus("pending_use");
        order.setVerificationCode(generateVerificationCode());
        order.setExpireTime(expireTime);
        order.setPayTime(LocalDateTime.now()); // 模拟已支付

        orderRepository.save(order);

        // 扣减库存，增加销量
        product.setStock(product.getStock() - quantity);
        product.setSalesCount(product.getSalesCount() + quantity);
        productRepository.save(product);

        Store store = storeRepository.findById(product.getStoreId()).orElse(null);
        return buildDetailResponse(order, product, store);
    }

    /**
     * 用户订单列表
     */
    public List<OrderDetailResponse> listByUser(Long userId, String status) {
        List<Order> orders;
        if (status != null && !status.isBlank()) {
            orders = orderRepository.findByUserIdAndStatusOrderByCreateTimeDesc(userId, status);
        } else {
            orders = orderRepository.findByUserIdOrderByCreateTimeDesc(userId);
        }
        return orders.stream().map(this::buildDetailResponse).collect(Collectors.toList());
    }

    /**
     * 用户订单详情
     */
    public OrderDetailResponse getDetail(Long userId, String orderId) {
        Order order = orderRepository.findByOrderId(orderId)
                .orElseThrow(() -> BusinessException.notFound("订单不存在"));
        if (!order.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权查看该订单");
        }
        return buildDetailResponse(order);
    }

    /**
     * 生成/刷新二维码 Token（有效期5分钟）
     */
    @Transactional
    public String refreshQrToken(Long userId, String orderId) {
        Order order = orderRepository.findByOrderId(orderId)
                .orElseThrow(() -> BusinessException.notFound("订单不存在"));
        if (!order.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权操作该订单");
        }
        if (!"pending_use".equals(order.getStatus())) {
            throw new BusinessException("订单状态不可生成二维码");
        }

        String token = UUID.randomUUID().toString().replace("-", "");
        order.setQrCodeToken(token);
        order.setQrTokenExpire(LocalDateTime.now().plusMinutes(5));
        orderRepository.save(order);
        return token;
    }

    /**
     * 申请退款
     */
    @Transactional
    public void applyRefund(Long userId, String orderId, String reason) {
        Order order = orderRepository.findByOrderId(orderId)
                .orElseThrow(() -> BusinessException.notFound("订单不存在"));
        if (!order.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权操作该订单");
        }
        if (!"pending_use".equals(order.getStatus())) {
            throw new BusinessException("当前订单状态不支持退款");
        }

        // 模拟自动退款成功
        order.setStatus("refunded");
        order.setRefundReason(reason);
        order.setRefundTime(LocalDateTime.now());
        orderRepository.save(order);

        // 恢复库存
        productRepository.findById(order.getProductId()).ifPresent(p -> {
            p.setStock(p.getStock() + order.getQuantity());
            p.setSalesCount(Math.max(0, p.getSalesCount() - order.getQuantity()));
            productRepository.save(p);
        });
    }

    /**
     * 商家处理退款（accept 确认退款 / reject 拒绝退款）
     */
    @Transactional
    public void handleMerchantRefund(Long merchantId, String orderId, String action, String reason) {
        Order order = orderRepository.findByOrderId(orderId)
                .orElseThrow(() -> BusinessException.notFound("订单不存在"));
        if (!order.getMerchantId().equals(merchantId)) {
            throw new BusinessException(403, "无权操作该订单");
        }
        if ("accept".equals(action)) {
            order.setStatus("refunded");
            order.setRefundReason(reason);
            order.setRefundTime(LocalDateTime.now());
            orderRepository.save(order);
            // 恢复库存
            productRepository.findById(order.getProductId()).ifPresent(p -> {
                p.setStock(p.getStock() + order.getQuantity());
                p.setSalesCount(Math.max(0, p.getSalesCount() - order.getQuantity()));
                productRepository.save(p);
            });
        } else if ("reject".equals(action)) {
            // 拒绝退款，恢复待使用状态
            order.setStatus("pending_use");
            orderRepository.save(order);
        } else {
            throw new BusinessException(400, "操作类型不正确，支持 accept 或 reject");
        }
    }

    // ---------------------------------------------------------------
    // 私有辅助方法
    // ---------------------------------------------------------------

    private OrderDetailResponse buildDetailResponse(Order order) {
        Product product = productRepository.findById(order.getProductId()).orElse(null);
        Store store = order.getStoreId() != null
                ? storeRepository.findById(order.getStoreId()).orElse(null)
                : null;
        return buildDetailResponse(order, product, store);
    }

    private OrderDetailResponse buildDetailResponse(Order order, Product product, Store store) {
        OrderDetailResponse.OrderDetailResponseBuilder builder = OrderDetailResponse.builder()
                .orderId(order.getOrderId())
                .quantity(order.getQuantity())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .verificationCode(order.getVerificationCode())
                .qrCodeToken(order.getQrCodeToken())
                .expireTime(order.getExpireTime())
                .createTime(order.getCreateTime())
                .phone(order.getPhone())
                .refundReason(order.getRefundReason());

        if (product != null) {
            String firstImage = null;
            if (product.getImages() != null && !product.getImages().isBlank()) {
                // 取第一张图：images 格式为 JSON 数组字符串
                String img = product.getImages().trim();
                if (img.startsWith("[")) {
                    img = img.substring(1, img.length() - 1).trim();
                    if (img.startsWith("\"")) {
                        firstImage = img.substring(1, img.indexOf("\"", 1));
                    }
                }
            }
            builder.productId(product.getId())
                    .productName(product.getName())
                    .productImage(firstImage)
                    .groupPrice(product.getGroupPrice())
                    .originalPrice(product.getOriginalPrice())
                    .usageTimeRange(product.getUsageTimeRange())
                    .usageRules(product.getUsageRules());
        }

        if (store != null) {
            builder.storeId(store.getId())
                    .storeName(store.getName())
                    .storeAddress(store.getAddress())
                    .storePhone(store.getPhone())
                    .storeLatitude(store.getLatitude())
                    .storeLongitude(store.getLongitude());
        }

        return builder.build();
    }

    private String generateOrderId() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String random = String.format("%06d", (int) (Math.random() * 1000000));
        return timestamp + random;
    }

    private String generateVerificationCode() {
        return String.format("%08d", (int) (Math.random() * 100000000));
    }
}
