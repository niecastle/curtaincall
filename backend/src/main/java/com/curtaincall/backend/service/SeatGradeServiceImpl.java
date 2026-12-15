package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.Performance;
import com.curtaincall.backend.domain.SeatGrade;
import com.curtaincall.backend.dto.SeatGradeDTO;
import com.curtaincall.backend.repository.PerformanceRepository;
import com.curtaincall.backend.repository.SeatGradeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class SeatGradeServiceImpl implements SeatGradeService {

    private final PerformanceRepository performanceRepository;
    private final SeatGradeRepository seatGradeRepository;

    @Override
    @Transactional(readOnly = true)
    public List<SeatGradeDTO> getBySlug(String slug) {
        Performance performance = performanceRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "공연이 없어"));
        return seatGradeRepository.findByPerformance(performance).stream()
                .map(s -> SeatGradeDTO.builder()
                        .seatId(s.getSeatId()).gradeName(s.getGradeName())
                        .price(s.getPrice()).color(s.getColor()).build())
                .toList();
    }

    @Override
    @Transactional
    public void saveAll(String slug, List<SeatGradeDTO> dtos) {
        Performance performance = performanceRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "공연이 없어"));
        seatGradeRepository.deleteByPerformance(performance);
        seatGradeRepository.flush();
        dtos.forEach(d -> seatGradeRepository.save(SeatGrade.builder()
                .performance(performance)
                .seatId(d.getSeatId())
                .gradeName(d.getGradeName())
                .price(d.getPrice())
                .color(d.getColor())
                .build()));
    }
}
