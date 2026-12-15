package com.curtaincall.backend.controller;

import com.curtaincall.backend.dto.SeatGradeDTO;
import com.curtaincall.backend.service.SeatGradeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/performances/{slug}/seats")
@RequiredArgsConstructor
public class SeatGradeController {

    private final SeatGradeService seatGradeService;

    @GetMapping
    public List<SeatGradeDTO> getBySlug(@PathVariable String slug) {
        return seatGradeService.getBySlug(slug);
    }

    @PutMapping
    public void saveAll(@PathVariable String slug, @RequestBody List<SeatGradeDTO> dtos) {
        seatGradeService.saveAll(slug, dtos);
    }
}