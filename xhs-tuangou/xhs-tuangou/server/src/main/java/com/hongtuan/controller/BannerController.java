package com.hongtuan.controller;

import com.hongtuan.common.ApiResponse;
import com.hongtuan.entity.Banner;
import com.hongtuan.repository.BannerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/banners")
@RequiredArgsConstructor
public class BannerController {

    private final BannerRepository bannerRepository;

    /**
     * GET /api/banners — 获取 Banner 列表
     */
    @GetMapping
    public ApiResponse<List<Banner>> list() {
        return ApiResponse.ok(bannerRepository.findByStatusOrderBySortAsc(1));
    }
}
