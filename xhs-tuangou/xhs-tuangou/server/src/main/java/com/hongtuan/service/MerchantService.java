package com.hongtuan.service;

import com.hongtuan.common.BusinessException;
import com.hongtuan.config.JwtUtil;
import com.hongtuan.dto.MerchantLoginResponse;
import com.hongtuan.entity.Merchant;
import com.hongtuan.repository.MerchantRepository;
import com.hongtuan.repository.OrderRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class MerchantService {

    private final MerchantRepository merchantRepository;
    private final OrderRepository orderRepository;
    private final JwtUtil jwtUtil;
    private final SmsService smsService;

    /**
     * 商家手机号 + 验证码登录
     */
    public MerchantLoginResponse login(String phone, String smsCode) {
        smsService.verifyCode(phone, smsCode);

        Merchant merchant = merchantRepository.findByPhone(phone)
                .orElseThrow(() -> new BusinessException("该手机号未注册商家账号，请联系平台开通"));

        if (merchant.getStatus() == 0) {
            throw new BusinessException("商家账号已被禁用，请联系平台");
        }

        String token = jwtUtil.generateMerchantToken(merchant.getId());

        return MerchantLoginResponse.builder()
                .token(token)
                .merchantInfo(MerchantLoginResponse.MerchantInfo.builder()
                        .merchantId(merchant.getId())
                        .name(merchant.getName())
                        .logo(merchant.getLogo())
                        .phone(merchant.getPhone())
                        .build())
                .build();
    }

    /**
     * 获取商家信息
     */
    public MerchantLoginResponse.MerchantInfo getInfo(Long merchantId) {
        Merchant merchant = merchantRepository.findById(merchantId)
                .orElseThrow(() -> BusinessException.notFound("商家不存在"));
        return MerchantLoginResponse.MerchantInfo.builder()
                .merchantId(merchant.getId())
                .name(merchant.getName())
                .logo(merchant.getLogo())
                .phone(merchant.getPhone())
                .build();
    }

    /**
     * 今日统计数据
     */
    public MerchantStats getStats(Long merchantId) {
        long todayOrders = orderRepository.countTodayOrdersByMerchant(merchantId);
        long todayVerify = orderRepository.countTodayVerifyByMerchant(merchantId);
        BigDecimal todayRevenue = orderRepository.sumTodayRevenueByMerchant(merchantId);
        if (todayRevenue == null) {
            todayRevenue = BigDecimal.ZERO;
        }

        MerchantStats stats = new MerchantStats();
        stats.setTodayOrders(todayOrders);
        stats.setTodayVerify(todayVerify);
        stats.setTodayRevenue(todayRevenue);
        return stats;
    }

    @Data
    public static class MerchantStats {
        private long todayOrders;
        private long todayVerify;
        private BigDecimal todayRevenue;
    }
}
