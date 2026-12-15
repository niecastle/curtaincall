package com.curtaincall.backend.service;

import com.curtaincall.backend.dto.SeatGradeDTO;

import java.util.List;

public interface SeatGradeService {

    List<SeatGradeDTO> getBySlug(String slug);

    void saveAll(String slug, List<SeatGradeDTO> dtos);
}