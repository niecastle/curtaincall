package com.curtaincall.backend.controller;

import com.curtaincall.backend.dto.PerformanceDTO;
import com.curtaincall.backend.service.PerformanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/performances")
@RequiredArgsConstructor
public class PerformanceController {

    private final PerformanceService performanceService;

    @GetMapping
    public List<PerformanceDTO> getList() {
        return performanceService.getList();
    }

    @GetMapping("/{slug}")
    public PerformanceDTO getBySlug(@PathVariable String slug) {
        return performanceService.getBySlug(slug);
    }

    @PostMapping
    public ResponseEntity<Map<String, Long>> create(@Valid @RequestBody PerformanceDTO dto) {
        return ResponseEntity.status(201).body(Map.of("id", performanceService.create(dto)));
    }

    @PutMapping("/{slug}")
    public void update(@PathVariable String slug, @Valid @RequestBody PerformanceDTO dto) {
        performanceService.updateBySlug(slug, dto);
    }
}