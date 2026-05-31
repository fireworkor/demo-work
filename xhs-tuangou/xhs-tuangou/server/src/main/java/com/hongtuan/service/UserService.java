package com.hongtuan.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hongtuan.common.BusinessException;
import com.hongtuan.config.JwtUtil;
import com.hongtuan.dto.LoginResponse;
import com.hongtuan.entity.User;
import com.hongtuan.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final SmsService smsService;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${xhs.app-id}")
    private String appId;

    @Value("${xhs.app-secret}")
    private String appSecret;

    @Value("${xhs.login-url}")
    private String loginUrl;

    /**
     * 小红书小程序登录
     */
    @Transactional
    public LoginResponse login(String code) {
        // 调用小红书 OAuth 换取 openId 和用户信息
        XhsUserInfo xhsInfo = getXhsUserInfo(code);

        // 查询或创建用户
        User user = userRepository.findByRedNoteOpenId(xhsInfo.openId)
                .orElseGet(() -> createUser(xhsInfo));

        // 更新昵称和头像
        if (xhsInfo.nickname != null && !xhsInfo.nickname.isBlank()) {
            user.setNickname(xhsInfo.nickname);
        }
        if (xhsInfo.avatarUrl != null && !xhsInfo.avatarUrl.isBlank()) {
            user.setAvatarUrl(xhsInfo.avatarUrl);
        }
        user = userRepository.save(user);

        if (user.getStatus() == 0) {
            throw new BusinessException("账号已被禁用");
        }

        String token = jwtUtil.generateUserToken(user.getId());

        return LoginResponse.builder()
                .token(token)
                .userInfo(LoginResponse.UserInfo.builder()
                        .userId(user.getId())
                        .nickname(user.getNickname())
                        .avatarUrl(user.getAvatarUrl())
                        .redNoteOpenId(user.getRedNoteOpenId())
                        .phone(user.getPhone())
                        .build())
                .build();
    }

    /**
     * 绑定手机号
     */
    @Transactional
    public void bindPhone(Long userId, String phone, String smsCode) {
        // 校验验证码
        smsService.verifyCode(phone, smsCode);

        // 检查手机号是否已被其他账号绑定
        userRepository.findByPhone(phone).ifPresent(existing -> {
            if (!existing.getId().equals(userId)) {
                throw new BusinessException("该手机号已被其他账号绑定");
            }
        });

        User user = userRepository.findById(userId)
                .orElseThrow(() -> BusinessException.notFound("用户不存在"));
        user.setPhone(phone);
        userRepository.save(user);
    }

    /**
     * 获取用户信息
     */
    public LoginResponse.UserInfo getInfo(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> BusinessException.notFound("用户不存在"));
        return LoginResponse.UserInfo.builder()
                .userId(user.getId())
                .nickname(user.getNickname())
                .avatarUrl(user.getAvatarUrl())
                .redNoteOpenId(user.getRedNoteOpenId())
                .phone(user.getPhone())
                .build();
    }

    // ---------------------------------------------------------------
    // 私有方法
    // ---------------------------------------------------------------

    private User createUser(XhsUserInfo info) {
        User user = new User();
        user.setRedNoteOpenId(info.openId);
        user.setNickname(info.nickname != null ? info.nickname : "小红书用户");
        user.setAvatarUrl(info.avatarUrl != null ? info.avatarUrl : "");
        user.setStatus(1);
        return user;
    }

    /**
     * 调用小红书 OAuth 接口，获取用户 openId 和基础信息
     * 文档参考：https://miniapp.xiaohongshu.com/doc/DC026595
     */
    private XhsUserInfo getXhsUserInfo(String code) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            MultiValueMap<String, String> params = new LinkedMultiValueMap<>();
            params.add("app_id", appId);
            params.add("secret", appSecret);
            params.add("code", code);
            params.add("grant_type", "authorization_code");

            HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(params, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(loginUrl, request, String.class);

            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                throw new BusinessException("小红书授权失败");
            }

            JsonNode root = objectMapper.readTree(response.getBody());

            // 解析 open_id（不同版本接口字段名可能不同）
            String openId = root.path("open_id").asText(null);
            if (openId == null) {
                openId = root.path("openid").asText(null);
            }
            if (openId == null || openId.isBlank()) {
                log.error("XHS OAuth 响应: {}", response.getBody());
                throw new BusinessException("获取用户信息失败，请重试");
            }

            XhsUserInfo info = new XhsUserInfo();
            info.openId = openId;
            info.nickname = root.path("nickname").asText(null);
            info.avatarUrl = root.path("avatar_url").asText(null);
            return info;

        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("调用小红书 OAuth 接口异常", e);
            throw new BusinessException("小红书登录失败，请重试");
        }
    }

    private static class XhsUserInfo {
        String openId;
        String nickname;
        String avatarUrl;
    }
}
