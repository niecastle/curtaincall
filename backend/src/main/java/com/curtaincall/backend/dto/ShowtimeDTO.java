package com.curtaincall.backend.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShowtimeDTO {

    private Long id;

    private String showDate;

    private String showTime;

    private String status;
}