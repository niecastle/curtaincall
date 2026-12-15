package com.curtaincall.backend.dto;

import com.curtaincall.backend.domain.User;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class UserResponseDTO {
    private Long id;
    private String username;
    private String name;
    private String phone;
    private String email;
    private LocalDateTime regDate;
    private String birthDate;
    private String gender;
    private String role;

    public static UserResponseDTO from(User user) {
        return new UserResponseDTO(
                user.getId(),
                user.getUsername(),
                user.getName(),
                user.getPhone(),
                user.getEmail(),
                user.getRegDate(),
                user.getBirthDate(),
                user.getGender(),
                user.getRole()
        );
    }
}