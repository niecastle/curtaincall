package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByOrderId(String orderId);

    List<Booking> findByUserId(Long userId);

    List<Booking> findByPerformanceSlugAndDateAndTime(String performanceSlug, String date, String time);
}