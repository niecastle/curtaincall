package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.Discount;
import com.curtaincall.backend.domain.Performance;
import com.curtaincall.backend.dto.DiscountDTO;
import com.curtaincall.backend.dto.PerformanceDTO;
import com.curtaincall.backend.repository.PerformanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PerformanceServiceImpl implements PerformanceService {

    private final PerformanceRepository performanceRepository;

    @Override
    @Transactional(readOnly = true)
    public List<PerformanceDTO> getList() {
        return performanceRepository.findAll().stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PerformanceDTO getBySlug(String slug) {
        return toDto(performanceRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "공연이 없어")));
    }

    @Override
    public Long create(PerformanceDTO dto) {
        if (performanceRepository.findBySlug(dto.getSlug()).isPresent()) {
            throw new IllegalArgumentException("이미 있는 공연 코드입니다.");
        }
        Performance performance = toEntity(dto);
        return performanceRepository.save(performance).getId();
    }

    @Override
    public void update(Long id, PerformanceDTO dto) {
        updateBySlug(performanceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "공연이 없어"))
                .getSlug(), dto);
    }

    @Override
    public void updateBySlug(String slug, PerformanceDTO dto) {
        Performance performance = performanceRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "공연이 없어"));
        performance.change(dto.getPosterUrl(), dto.getTitle(), dto.getKind(), dto.getStartDate(), dto.getEndDate(),
                dto.getRuntimeMinutes(), dto.getIntermissionMinutes(), dto.getHall(),
                dto.getStatus(), dto.getDetailImageUrl());
        performance.getDiscounts().clear();
        if (dto.getDiscounts() != null) {
            dto.getDiscounts().forEach(d -> performance.getDiscounts().add(toDiscountEntity(d, performance)));
        }
    }

    private PerformanceDTO toDto(Performance p) {
        return PerformanceDTO.builder()
                .posterUrl(p.getPosterUrl())
                .detailImageUrl(p.getDetailImageUrl())
                .id(p.getId())
                .slug(p.getSlug())
                .title(p.getTitle())
                .kind(p.getKind())
                .startDate(p.getStartDate())
                .endDate(p.getEndDate())
                .runtimeMinutes(p.getRuntimeMinutes())
                .intermissionMinutes(p.getIntermissionMinutes())
                .hall(p.getHall())
                .status(p.getStatus())
                .discounts(p.getDiscounts().stream().map(d -> DiscountDTO.builder()
                        .id(d.getId()).name(d.getName()).rate(d.getRate())
                        .startDate(d.getStartDate()).endDate(d.getEndDate()).build()).toList())
                .build();
    }

    private Performance toEntity(PerformanceDTO dto) {
        Performance performance = Performance.builder()
                .posterUrl(dto.getPosterUrl())
                .detailImageUrl(dto.getDetailImageUrl())
                .slug(dto.getSlug())
                .title(dto.getTitle())
                .kind(dto.getKind())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .runtimeMinutes(dto.getRuntimeMinutes())
                .intermissionMinutes(dto.getIntermissionMinutes())
                .hall(dto.getHall())
                .status(dto.getStatus())
                .build();
        if (dto.getDiscounts() != null) {
            dto.getDiscounts().forEach(d -> performance.getDiscounts().add(toDiscountEntity(d, performance)));
        }
        return performance;
    }

    private Discount toDiscountEntity(DiscountDTO dto, Performance performance) {
        return Discount.builder()
                .performance(performance)
                .name(dto.getName())
                .rate(dto.getRate())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .build();
    }
}
