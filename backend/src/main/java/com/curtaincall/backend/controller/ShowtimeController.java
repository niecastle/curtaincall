package com.curtaincall.backend.controller;

import com.curtaincall.backend.dto.*;
import com.curtaincall.backend.service.ShowtimeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/performances/{slug}/showtimes")
@RequiredArgsConstructor
public class ShowtimeController {

    private final ShowtimeService showtimeService;

    @GetMapping
    public List<ShowtimeDTO> getBySlug(@PathVariable String slug) {
        return showtimeService.getBySlug(slug);
    }

    @PostMapping
    public ShowtimeDTO create(@PathVariable String slug, @RequestBody ShowtimeDTO dto) {
        return showtimeService.create(slug, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        showtimeService.delete(id);
    }

    @PutMapping("/{id}/status")
    public void updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        showtimeService.updateStatus(id, body.get("status"));
    }

    @GetMapping("/roles")
    public List<CastRoleDTO> getRoles(@PathVariable String slug) {
        return showtimeService.getRoles(slug);
    }

    @PutMapping("/roles")
    public void saveRoles(@PathVariable String slug, @RequestBody List<CastRoleDTO> dtos) {
        showtimeService.saveRoles(slug, dtos);
    }

    @GetMapping("/roles/{roleId}/actors")
    public List<CastActorDTO> getActors(@PathVariable Long roleId) {
        return showtimeService.getActors(roleId);
    }

    @PutMapping("/roles/{roleId}/actors")
    public void saveActors(@PathVariable Long roleId, @RequestBody List<CastActorDTO> dtos) {
        showtimeService.saveActors(roleId, dtos);
    }

    @GetMapping("/{id}/casts")
    public List<ShowtimeCastDTO> getCasts(@PathVariable Long id) {
        return showtimeService.getCasts(id);
    }

    @PutMapping("/{id}/casts")
    public void saveCasts(@PathVariable Long id, @RequestBody List<ShowtimeCastDTO> dtos) {
        showtimeService.saveCasts(id, dtos);
    }

    @DeleteMapping("/roles/{roleId}")
    public void deleteRole(@PathVariable Long roleId) {
        showtimeService.deleteRole(roleId);
    }

    @DeleteMapping
    public void deleteAll(@PathVariable String slug) {
        showtimeService.deleteAll(slug);
    }

    @PostMapping("/roles")
    public CastRoleDTO createRole(@PathVariable String slug, @RequestBody CastRoleDTO dto) {
        return showtimeService.createRole(slug, dto);
    }

    @GetMapping("/pattern")
    public List<ShowtimePatternDTO> getPattern(@PathVariable String slug) {
        return showtimeService.getPattern(slug);
    }

    @PutMapping("/pattern")
    public void savePattern(@PathVariable String slug, @RequestBody List<ShowtimePatternDTO> dtos) {
        showtimeService.savePattern(slug, dtos);
    }
}