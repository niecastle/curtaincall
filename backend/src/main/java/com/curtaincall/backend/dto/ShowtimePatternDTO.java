package com.curtaincall.backend.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShowtimePatternDTO {
    private Integer dayOfWeek;
    private Boolean closed;
    private String times;
}