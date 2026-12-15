package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.Performance;
import com.curtaincall.backend.domain.ShowtimePattern;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ShowtimePatternRepository extends JpaRepository<ShowtimePattern, Long> {
    List<ShowtimePattern> findByPerformanceOrderByDayOfWeekAsc(Performance performance);
    void deleteByPerformance(Performance performance);
}