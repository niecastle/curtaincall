package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.Performance;
import com.curtaincall.backend.domain.SeatGrade;
import com.curtaincall.backend.domain.TicketAssignment;
import com.curtaincall.backend.dto.TicketAssignmentDTO;
import com.curtaincall.backend.repository.PerformanceRepository;
import com.curtaincall.backend.repository.SeatGradeRepository;
import com.curtaincall.backend.repository.TicketAssignmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TicketAssignmentService {

    private final TicketAssignmentRepository ticketAssignmentRepository;
    private final PerformanceRepository performanceRepository;
    private final SeatGradeRepository seatGradeRepository;

    public List<TicketAssignmentDTO> getList(String slug, String date, String time) {
        return ticketAssignmentRepository
                .findByPerformanceSlugAndShowDateAndShowTimeOrderByIdDesc(slug, date, time)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public TicketAssignmentDTO create(TicketAssignmentDTO dto) {
        checkDuplicate(dto.getPerformanceSlug(), dto.getShowDate(), dto.getShowTime(), dto.getSeats(), null);

        TicketAssignment assignment = TicketAssignment.builder()
                .performanceSlug(dto.getPerformanceSlug())
                .showDate(dto.getShowDate())
                .showTime(dto.getShowTime())
                .buyer(dto.getBuyer())
                .phone(dto.getPhone())
                .seats(dto.getSeats())
                .price(calculatePrice(dto.getPerformanceSlug(), dto.getSeats(), dto.getKind()))
                .payMethod("초대권".equals(dto.getKind()) ? "해당없음" : dto.getPayMethod())
                .payStatus("초대권".equals(dto.getKind()) ? "해당없음" : dto.getPayStatus())
                .kind(dto.getKind())
                .build();

        return toDto(ticketAssignmentRepository.save(assignment));
    }

    @Transactional
    public TicketAssignmentDTO update(Long id, TicketAssignmentDTO dto) {
        TicketAssignment assignment = ticketAssignmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "배정 정보가 없어"));

        checkDuplicate(assignment.getPerformanceSlug(), assignment.getShowDate(), assignment.getShowTime(), dto.getSeats(), id);

        assignment.change(
                dto.getBuyer(),
                dto.getPhone(),
                dto.getSeats(),
                calculatePrice(assignment.getPerformanceSlug(), dto.getSeats(), dto.getKind()),
                "초대권".equals(dto.getKind()) ? "해당없음" : dto.getPayMethod(),
                "초대권".equals(dto.getKind()) ? "해당없음" : dto.getPayStatus(),
                dto.getKind()
        );

        return toDto(assignment);
    }

    @Transactional
    public void delete(Long id) {
        ticketAssignmentRepository.deleteById(id);
    }

    public List<String> occupiedSeats(String slug, String date, String time) {
        return ticketAssignmentRepository
                .findByPerformanceSlugAndShowDateAndShowTimeOrderByIdDesc(slug, date, time)
                .stream()
                .flatMap(a -> Arrays.stream(a.getSeats().split(",")))
                .map(String::trim)
                .toList();
    }

    private int calculatePrice(String slug, String seats, String kind) {
        if ("초대권".equals(kind)) return 0;

        Performance performance = performanceRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "공연이 없어"));

        Map<String, Integer> prices = seatGradeRepository.findByPerformance(performance)
                .stream()
                .collect(Collectors.toMap(SeatGrade::getSeatId, SeatGrade::getPrice));

        return Arrays.stream(seats.split(","))
                .map(String::trim)
                .mapToInt(seat -> prices.getOrDefault(seat, 0))
                .sum();
    }

    private void checkDuplicate(String slug, String date, String time, String seats, Long excludeId) {
        Set<String> selected = Arrays.stream(seats.split(","))
                .map(String::trim)
                .collect(Collectors.toSet());

        boolean duplicate = ticketAssignmentRepository
                .findByPerformanceSlugAndShowDateAndShowTimeOrderByIdDesc(slug, date, time)
                .stream()
                .filter(a -> excludeId == null || !a.getId().equals(excludeId))
                .flatMap(a -> Arrays.stream(a.getSeats().split(",")))
                .map(String::trim)
                .anyMatch(selected::contains);

        if (duplicate) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 배정된 좌석이야");
        }
    }

    private TicketAssignmentDTO toDto(TicketAssignment a) {
        return TicketAssignmentDTO.builder()
                .id(a.getId())
                .performanceSlug(a.getPerformanceSlug())
                .showDate(a.getShowDate())
                .showTime(a.getShowTime())
                .buyer(a.getBuyer())
                .phone(a.getPhone())
                .seats(a.getSeats())
                .price(a.getPrice())
                .payMethod(a.getPayMethod())
                .payStatus(a.getPayStatus())
                .kind(a.getKind())
                .build();
    }
}
