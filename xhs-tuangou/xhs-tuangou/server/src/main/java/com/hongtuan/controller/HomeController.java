package com.hongtuan.controller;

import com.hongtuan.common.ApiResponse;
import com.hongtuan.dto.HomeResponse;
import com.hongtuan.service.HomeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/home")
@RequiredArgsConstructor
public class HomeController {

    private final HomeService homeService;

    /**
     * 首页数据（Banner + 分类 + 推荐门店）
     * GET /api/home
     */
    @GetMapping
    public ApiResponse<HomeResponse> home() {
        return ApiResponse.ok(homeService.getHomeData());
    }
}
