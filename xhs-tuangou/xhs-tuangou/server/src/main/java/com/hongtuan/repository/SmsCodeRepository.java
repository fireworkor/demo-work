package com.hongtuan.repository;

import com.hongtuan.entity.SmsCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface SmsCodeRepository extends JpaRepository<SmsCode, Long> {

    /**
     * 查询有效验证码，按 id 倒序返回（取最新一条）
     */
    @Query("SELECT s FROM SmsCode s WHERE s.phone = :phone AND s.code = :code AND s.used = 0 AND s.expireTime > :now ORDER BY s.id DESC")
    List<SmsCode> findValidCodes(@Param("phone") String phone,
                                 @Param("code") String code,
                                 @Param("now") LocalDateTime now);
}
