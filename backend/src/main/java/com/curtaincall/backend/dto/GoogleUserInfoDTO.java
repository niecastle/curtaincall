package com.curtaincall.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class GoogleUserInfoDTO {
    private String googleId;
    private String name;
    private String email;
    private boolean registered;
}