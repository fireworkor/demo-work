package com.hongtuan.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "ht_product")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "merchant_id", nullable = false)
    private Long merchantId;

    @Column(name = "store_id", nullable = false)
    private Long storeId;

    @Column(nullable = false, length = 256)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String images;

    @Column(name = "group_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal groupPrice;

    @Column(name = "original_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal originalPrice;

    @Column(nullable = false)
    private Integer stock = 999;

    @Column(name = "sales_count", nullable = false)
    private Integer salesCount = 0;

    @Column(length = 256)
    private String tags;

    @Column(name = "validity_type", length = 16)
    private String validityType = "days";

    @Column(name = "validity_days")
    private Integer validityDays = 90;

    @Column(name = "validity_start")
    private LocalDateTime validityStart;

    @Column(name = "validity_end")
    private LocalDateTime validityEnd;

    @Column(name = "usage_time_range", length = 64)
    private String usageTimeRange = "09:00-22:00";

    @Column(name = "applicable_stores", columnDefinition = "TEXT")
    private String applicableStores;

    @Column(name = "max_per_order")
    private Integer maxPerOrder = 5;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "service_items", columnDefinition = "TEXT")
    private String serviceItems;

    @Column(name = "usage_rules", columnDefinition = "TEXT")
    private String usageRules;

    @Column(name = "purchase_notes", columnDefinition = "TEXT")
    private String purchaseNotes;

    @Column(nullable = false, length = 8)
    private String status = "on";

    @CreationTimestamp
    @Column(name = "create_time", updatable = false)
    private LocalDateTime createTime;

    @UpdateTimestamp
    @Column(name = "update_time")
    private LocalDateTime updateTime;
}
