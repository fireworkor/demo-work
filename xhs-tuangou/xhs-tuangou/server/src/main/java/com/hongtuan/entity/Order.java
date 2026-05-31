package com.hongtuan.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "ht_order")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_id", nullable = false, unique = true, length = 32)
    private String orderId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "merchant_id", nullable = false)
    private Long merchantId;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(name = "store_id", nullable = false)
    private Long storeId;

    @Column(nullable = false)
    private Integer quantity = 1;

    @Column(name = "total_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "discount_amount", precision = 10, scale = 2)
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(length = 20)
    private String phone;

    /**
     * 订单状态：pending_use / used / refunding / refunded / expired
     */
    @Column(nullable = false, length = 16)
    private String status = "pending_use";

    @Column(name = "verification_code", nullable = false, length = 32)
    private String verificationCode;

    @Column(name = "qr_code_token", length = 128)
    private String qrCodeToken;

    @Column(name = "qr_token_expire")
    private LocalDateTime qrTokenExpire;

    @Column(name = "expire_time")
    private LocalDateTime expireTime;

    @Column(name = "pay_time")
    private LocalDateTime payTime;

    @Column(name = "wx_transaction_id", length = 64)
    private String wxTransactionId;

    @Column(name = "refund_reason", length = 256)
    private String refundReason;

    @Column(name = "refund_time")
    private LocalDateTime refundTime;

    @CreationTimestamp
    @Column(name = "create_time", updatable = false)
    private LocalDateTime createTime;

    @UpdateTimestamp
    @Column(name = "update_time")
    private LocalDateTime updateTime;
}
