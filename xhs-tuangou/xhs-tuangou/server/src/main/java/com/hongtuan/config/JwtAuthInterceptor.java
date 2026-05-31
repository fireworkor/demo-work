package com.hongtuan.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
@RequiredArgsConstructor
public class JwtAuthInterceptor implements HandlerInterceptor {

    private final JwtUtil jwtUtil;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                Claims claims = jwtUtil.parseToken(token);
                String type = claims.get("type", String.class);
                if ("user".equals(type)) {
                    Long userId = jwtUtil.extractUserId(claims);
                    if (userId != null) {
                        request.setAttribute("userId", userId);
                    }
                } else if ("merchant".equals(type)) {
                    Long merchantId = jwtUtil.extractMerchantId(claims);
                    if (merchantId != null) {
                        request.setAttribute("merchantId", merchantId);
                    }
                }
            } catch (JwtException ignored) {
                // token 无效，不设置属性，由具体接口判断是否需要认证
            }
        }
        return true;
    }
}
