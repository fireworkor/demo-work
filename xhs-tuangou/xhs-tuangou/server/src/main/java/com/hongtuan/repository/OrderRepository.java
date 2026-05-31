package com.hongtuan.repository;

import com.hongtuan.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByOrderId(String orderId);

    Optional<Order> findByVerificationCode(String verificationCode);

    Optional<Order> findByQrCodeToken(String qrCodeToken);

    List<Order> findByUserIdOrderByCreateTimeDesc(Long userId);

    List<Order> findByUserIdAndStatusOrderByCreateTimeDesc(Long userId, String status);

    List<Order> findByMerchantIdOrderByCreateTimeDesc(Long merchantId);

    List<Order> findByMerchantIdAndStatusOrderByCreateTimeDesc(Long merchantId, String status);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.merchantId = :merchantId AND DATE(o.createTime) = CURRENT_DATE")
    long countTodayOrdersByMerchant(@Param("merchantId") Long merchantId);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.merchantId = :merchantId AND o.status = 'used' AND DATE(o.updateTime) = CURRENT_DATE")
    long countTodayVerifyByMerchant(@Param("merchantId") Long merchantId);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.merchantId = :merchantId AND DATE(o.createTime) = CURRENT_DATE AND o.status != 'refunded'")
    java.math.BigDecimal sumTodayRevenueByMerchant(@Param("merchantId") Long merchantId);
}
