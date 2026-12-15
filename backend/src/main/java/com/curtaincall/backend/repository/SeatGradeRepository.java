package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.Performance;
import com.curtaincall.backend.domain.SeatGrade;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SeatGradeRepository extends JpaRepository<SeatGrade, Long> {

    List<SeatGrade> findByPerformance(Performance performance);

    void deleteByPerformance(Performance performance);
}