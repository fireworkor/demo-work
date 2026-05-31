package com.hongtuan.service;

import com.hongtuan.common.BusinessException;
import com.hongtuan.entity.Store;
import com.hongtuan.repository.StoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StoreService {

    private final StoreRepository storeRepository;

    /**
     * 查询门店列表，支持按分类过滤
     */
    public List<Store> list(String categoryId) {
        List<Store> stores = storeRepository.findAllActive();
        if (StringUtils.hasText(categoryId)) {
            stores = stores.stream()
                    .filter(s -> categoryId.equals(s.getCategoryId()))
                    .collect(Collectors.toList());
        }
        return stores;
    }

    /**
     * 门店详情
     */
    public Store detail(Long storeId) {
        return storeRepository.findById(storeId)
                .orElseThrow(() -> BusinessException.notFound("门店不存在"));
    }
}
