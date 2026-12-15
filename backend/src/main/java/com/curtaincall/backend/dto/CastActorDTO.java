package com.curtaincall.backend.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CastActorDTO {
    private Long id;
    private Long castRoleId;
    private String actorName;
}