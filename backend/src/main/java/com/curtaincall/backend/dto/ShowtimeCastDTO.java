package com.curtaincall.backend.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShowtimeCastDTO {
    private Long id;
    private String roleName;
    private String actorName;
}