package com.curtaincall.backend.controller;

import com.curtaincall.backend.domain.Booking;
import com.curtaincall.backend.dto.BookingCreateRequestDTO;
import com.curtaincall.backend.repository.BookingRepository;
import com.curtaincall.backend.service.BookingService;
import com.curtaincall.backend.service.TossPaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;
    private final BookingRepository bookingRepository;
    private final TossPaymentService tossPaymentService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody BookingCreateRequestDTO dto) {
        Booking booking = bookingService.create(dto);
        return ResponseEntity.status(201).body(Map.of(
                "bookingId", booking.getId(),
                "orderId", booking.getOrderId(),
                "finalAmount", booking.getFinalAmount()
        ));
    }

    @PostMapping("/{orderId}/confirm")
    public ResponseEntity<Map<String, Object>> confirm(
            @PathVariable String orderId,
            @RequestBody Map<String, String> body) {
        Booking booking = bookingRepository.findByOrderId(orderId)
                .orElseThrow(() -> new IllegalArgumentException("예매를 찾을 수 없습니다."));
        if ("PAID".equals(booking.getStatus())) {
            return ResponseEntity.ok(Map.of(
                    "orderId", booking.getOrderId(),
                    "status", booking.getStatus()
            ));
        }
        tossPaymentService.confirm(body.get("paymentKey"), orderId, booking.getFinalAmount());
        Booking paid = bookingService.confirmPaid(orderId, body.get("paymentKey"));
        return ResponseEntity.ok(Map.of(
                "orderId", paid.getOrderId(),
                "status", paid.getStatus()
        ));
    }

    @GetMapping("/occupied")
    public List<String> occupied(@RequestParam String performanceSlug,
                                 @RequestParam String date,
                                 @RequestParam String time) {
        return bookingService.getOccupiedSeats(performanceSlug, date, time);
    }

    @GetMapping
    public List<Booking> myBookings(@RequestParam Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    @GetMapping("/all")
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Void> cancel(@PathVariable Long id) {
        bookingService.cancel(id);
        return ResponseEntity.ok().build();
    }
}

