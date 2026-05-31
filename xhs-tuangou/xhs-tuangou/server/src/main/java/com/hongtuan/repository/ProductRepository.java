package com.hongtuan.repository;

import com.hongtuan.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByMerchantIdAndStatus(Long merchantId, String status);

    List<Product> findByMerchantId(Long merchantId);

    List<Product> findByStoreIdAndStatus(Long storeId, String status);

    @Query("SELECT p FROM Product p WHERE p.status = 'on' ORDER BY p.salesCount DESC")
    List<Product> findFeatured();
}
