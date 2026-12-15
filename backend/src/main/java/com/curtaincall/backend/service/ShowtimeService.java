package com.curtaincall.backend.service;

import com.curtaincall.backend.dto.*;

import java.util.List;

public interface ShowtimeService {

    List<ShowtimeDTO> getBySlug(String slug);

    ShowtimeDTO create(String slug, ShowtimeDTO dto);

    void delete(Long id);

    void updateStatus(Long id, String status);

    List<CastRoleDTO> getRoles(String slug);

    void saveRoles(String slug, List<CastRoleDTO> dtos);

    List<CastActorDTO> getActors(Long roleId);

    void saveActors(Long roleId, List<CastActorDTO> dtos);

    List<ShowtimeCastDTO> getCasts(Long showtimeId);

    void saveCasts(Long showtimeId, List<ShowtimeCastDTO> dtos);

    void deleteRole(Long roleId);

    CastRoleDTO createRole(String slug, CastRoleDTO dto);

    List<ShowtimePatternDTO> getPattern(String slug);

    void savePattern(String slug, List<ShowtimePatternDTO> dtos);

    void deleteAll(String slug);

}