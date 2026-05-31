package com.hongtuan.repository;

import com.hongtuan.entity.Store;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface StoreRepository extends JpaRepository<Store, Long> {

    List<Store> findByMerchantIdAndStatus(Long merchantId, Integer status);

    List<Store> findByStatus(Integer status);

    @Query("SELECT s FROM Store s WHERE s.status = 1 ORDER BY s.id ASC")
    List<Store> findAllActive();
}
