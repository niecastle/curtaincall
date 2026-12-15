package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.TicketAssignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketAssignmentRepository extends JpaRepository<TicketAssignment, Long> {

    List<TicketAssignment> findByPerformanceSlugAndShowDateAndShowTimeOrderByIdDesc(
            String performanceSlug, String showDate, String showTime
    );
}