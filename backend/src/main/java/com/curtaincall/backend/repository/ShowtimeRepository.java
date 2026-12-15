package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.Performance;
import com.curtaincall.backend.domain.Showtime;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ShowtimeRepository extends JpaRepository<Showtime, Long> {
    List<Showtime> findByPerformanceOrderByShowDateAscShowTimeAsc(Performance performance);
}