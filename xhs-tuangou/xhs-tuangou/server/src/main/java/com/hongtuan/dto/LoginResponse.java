package com.hongtuan.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LoginResponse {
    private String token;
    private UserInfo userInfo;

    @Data
    @Builder
    public static class UserInfo {
        private Long userId;
        private String nickname;
        private String avatarUrl;
        private String redNoteOpenId;
        private String phone;
    }
}
