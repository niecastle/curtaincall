package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.Booking;
import com.curtaincall.backend.dto.BookingCreateRequestDTO;

import java.util.List;

public interface BookingService {

    Booking create(BookingCreateRequestDTO dto);

    Booking confirmPaid(String orderId, String paymentKey);

    List<String> getOccupiedSeats(String performanceSlug, String date, String time);

    public void cancel(Long id);

    }