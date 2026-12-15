package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.Performance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PerformanceRepository extends JpaRepository<Performance, Long> {

    Optional<Performance> findBySlug(String slug);
}