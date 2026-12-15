package com.curtaincall.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateMeRequestDTO {

    @NotBlank
    private String username;

    @NotBlank
    private String phone;

    @NotBlank
    private String email;
}