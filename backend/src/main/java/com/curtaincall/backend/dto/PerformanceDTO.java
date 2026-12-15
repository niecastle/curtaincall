package com.curtaincall.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PerformanceDTO {

    @NotBlank
    private String posterUrl;

    private Long id;

    @NotBlank
    private String slug;

    @NotBlank
    private String title;

    @NotBlank
    private String kind;

    @NotBlank
    private String startDate;

    @NotBlank
    private String endDate;

    private int runtimeMinutes;
    private int intermissionMinutes;

    @NotBlank
    private String hall;

    @NotBlank
    private String status;

    private String detailImageUrl;

    private List<DiscountDTO> discounts;
}