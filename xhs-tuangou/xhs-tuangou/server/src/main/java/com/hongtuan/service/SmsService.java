package com.hongtuan.service;

import com.hongtuan.common.BusinessException;
import com.hongtuan.entity.SmsCode;
import com.hongtuan.repository.SmsCodeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Slf4j
@Service
@RequiredArgsConstructor
public class SmsService {

    private final SmsCodeRepository smsCodeRepository;

    @Value("${sms.enabled:false}")
    private boolean smsEnabled;

    @Value("${sms.fixed-code:123456}")
    private String fixedCode;

    /**
     * 发送短信验证码
     */
    @Transactional
    public void sendCode(String phone) {
        String code = smsEnabled ? generateCode() : fixedCode;

        SmsCode smsCode = new SmsCode();
        smsCode.setPhone(phone);
        smsCode.setCode(code);
        smsCode.setExpireTime(LocalDateTime.now().plusMinutes(10));
        smsCode.setUsed(0);
        smsCodeRepository.save(smsCode);

        if (smsEnabled) {
            // TODO: 接入真实短信服务商 (如阿里云短信、腾讯云短信)
            log.info("发送短信验证码 {} 到 {}", code, phone);
        } else {
            log.info("[开发模式] 短信验证码: {} -> {}", phone, code);
        }
    }

    /**
     * 校验验证码，校验成功后标记为已使用
     */
    @Transactional
    public void verifyCode(String phone, String code) {
        List<SmsCode> codes = smsCodeRepository.findValidCodes(phone, code, LocalDateTime.now());
        if (codes.isEmpty()) {
            throw new BusinessException("验证码错误或已过期");
        }
        SmsCode smsCode = codes.get(0);
        smsCode.setUsed(1);
        smsCodeRepository.save(smsCode);
    }

    private String generateCode() {
        return String.format("%06d", new Random().nextInt(1000000));
    }
}
