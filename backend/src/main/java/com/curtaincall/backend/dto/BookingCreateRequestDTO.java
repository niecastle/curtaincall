package com.curtaincall.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class BookingCreateRequestDTO {

    @NotNull
    private Long userId;

    @NotBlank
    private String performanceSlug;

    @NotBlank
    private String performanceTitle;

    @NotBlank
    private String date;

    @NotBlank
    private String time;

    @NotBlank
    private String seats;

    private int totalAmount;

    private int discountAmount;

    private int finalAmount;
}