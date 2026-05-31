package com.hongtuan.controller;

import com.hongtuan.common.ApiResponse;
import com.hongtuan.entity.Category;
import com.hongtuan.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;

    /**
     * GET /api/categories — 获取分类列表
     */
    @GetMapping
    public ApiResponse<List<Category>> list() {
        return ApiResponse.ok(categoryRepository.findAllByOrderBySortAsc());
    }
}
