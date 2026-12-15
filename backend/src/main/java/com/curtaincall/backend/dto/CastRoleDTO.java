package com.curtaincall.backend.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CastRoleDTO {

    private Long id;

    private String roleName;

    private Integer sortOrder;

    public void changeRoleName(String roleName) {
        this.roleName = roleName;
    }
}