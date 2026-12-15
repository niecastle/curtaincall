package com.curtaincall.backend.service;

import com.curtaincall.backend.dto.PerformanceDTO;

import java.util.List;

public interface PerformanceService {

    List<PerformanceDTO> getList();

    PerformanceDTO getBySlug(String slug);

    Long create(PerformanceDTO dto);

    void update(Long id, PerformanceDTO dto);

    void updateBySlug(String slug, PerformanceDTO dto);

}