package com.hongtuan.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "ht_verification_record")
public class VerificationRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_id", nullable = false, length = 32)
    private String orderId;

    @Column(name = "merchant_id", nullable = false)
    private Long merchantId;

    @Column(name = "store_id")
    private Long storeId;

    @Column(name = "verify_method", length = 16)
    private String verifyMethod = "scan";

    @Column(name = "verify_time")
    private LocalDateTime verifyTime;
}
