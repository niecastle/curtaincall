package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.Booking;
import com.curtaincall.backend.domain.User;
import com.curtaincall.backend.dto.BookingCreateRequestDTO;
import com.curtaincall.backend.repository.BookingRepository;
import com.curtaincall.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.curtaincall.backend.repository.TicketAssignmentRepository;

import java.util.stream.Stream;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final TicketAssignmentRepository ticketAssignmentRepository;

    @Override
    public Booking create(BookingCreateRequestDTO dto) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        List<String> occupied = getOccupiedSeats(dto.getPerformanceSlug(), dto.getDate(), dto.getTime());
        List<String> requested = Arrays.stream(dto.getSeats().split(","))
                .map(s -> s.split(":")[0])
                .toList();
        if (requested.stream().anyMatch(occupied::contains)) {
            throw new IllegalArgumentException("이미 예매된 좌석이 있습니다.");
        }

        Booking booking = Booking.builder()
                .orderId(UUID.randomUUID().toString())
                .user(user)
                .performanceSlug(dto.getPerformanceSlug())
                .performanceTitle(dto.getPerformanceTitle())
                .date(dto.getDate())
                .time(dto.getTime())
                .seats(dto.getSeats())
                .totalAmount(dto.getTotalAmount())
                .discountAmount(dto.getDiscountAmount())
                .finalAmount(dto.getFinalAmount())
                .status("PENDING")
                .build();

        return bookingRepository.save(booking);
    }

    @Override
    public Booking confirmPaid(String orderId, String paymentKey) {
        Booking booking = bookingRepository.findByOrderId(orderId)
                .orElseThrow(() -> new IllegalArgumentException("예매를 찾을 수 없습니다."));
        booking.markPaid(paymentKey);
        return bookingRepository.save(booking);
    }

    @Override
    public List<String> getOccupiedSeats(String performanceSlug, String date, String time) {
        List<String> paidSeats = bookingRepository.findByPerformanceSlugAndDateAndTime(performanceSlug, date, time).stream()
                .filter(b -> "PAID".equals(b.getStatus()))
                .flatMap(b -> Arrays.stream(b.getSeats().split(",")))
                .map(s -> s.trim().split(":")[0])
                .toList();

        List<String> assignedSeats = ticketAssignmentRepository
                .findByPerformanceSlugAndShowDateAndShowTimeOrderByIdDesc(performanceSlug, date, time)
                .stream()
                .flatMap(a -> Arrays.stream(a.getSeats().split(",")))
                .map(String::trim)
                .toList();

        return Stream.concat(paidSeats.stream(), assignedSeats.stream())
                .distinct()
                .toList();
    }

    @Transactional
    public void cancel(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "예매가 없어"));
        if ("CANCELLED".equals(booking.getStatus())) return;
        booking.markCancelled();
    }
}
