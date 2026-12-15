package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.CastRole;
import com.curtaincall.backend.domain.Performance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CastRoleRepository extends JpaRepository<CastRole, Long> {
    List<CastRole> findByPerformanceOrderBySortOrderAsc(Performance performance);
    void deleteByPerformance(Performance performance);
}