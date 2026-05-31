package com.hongtuan.controller;

import com.hongtuan.common.ApiResponse;
import com.hongtuan.common.BusinessException;
import com.hongtuan.dto.BindPhoneRequest;
import com.hongtuan.dto.LoginResponse;
import com.hongtuan.dto.SmsCodeRequest;
import com.hongtuan.dto.UserLoginRequest;
import com.hongtuan.service.SmsService;
import com.hongtuan.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final SmsService smsService;

    /**
     * 小红书登录
     * POST /api/user/login
     */
    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody UserLoginRequest req) {
        return ApiResponse.ok(userService.login(req.getCode()));
    }

    /**
     * 获取用户信息（需登录）
     * GET /api/user/info
     */
    @GetMapping("/info")
    public ApiResponse<LoginResponse.UserInfo> info(HttpServletRequest request) {
        Long userId = requireUserId(request);
        return ApiResponse.ok(userService.getInfo(userId));
    }

    /**
     * 绑定手机号（需登录）
     * POST /api/user/phone
     */
    @PostMapping("/phone")
    public ApiResponse<Void> bindPhone(@Valid @RequestBody BindPhoneRequest req,
                                       HttpServletRequest request) {
        Long userId = requireUserId(request);
        userService.bindPhone(userId, req.getPhone(), req.getCode());
        return ApiResponse.ok();
    }

    /**
     * 发送短信验证码（无需登录）
     * POST /api/sms/send
     */
    @PostMapping("/sms/send")
    public ApiResponse<Void> sendSms(@Valid @RequestBody SmsCodeRequest req) {
        smsService.sendCode(req.getPhone());
        return ApiResponse.ok();
    }

    // ---------------------------------------------------------------

    private Long requireUserId(HttpServletRequest request) {
        Object userId = request.getAttribute("userId");
        if (userId == null) {
            throw BusinessException.unauthorized();
        }
        return (Long) userId;
    }
}
