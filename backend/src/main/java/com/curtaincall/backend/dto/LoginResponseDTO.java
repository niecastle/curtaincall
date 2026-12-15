package com.curtaincall.backend.dto;

import com.curtaincall.backend.domain.User;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LoginResponseDTO {
    private Long id;
    private String username;
    private String name;
    private String phone;
    private String email;
    private String role;

    public static LoginResponseDTO from(User user) {
        return new LoginResponseDTO(
                user.getId(),
                user.getUsername(),
                user.getName(),
                user.getPhone(),
                user.getEmail(),
                user.getRole()
        );
    }
}