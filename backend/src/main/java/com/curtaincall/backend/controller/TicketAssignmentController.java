package com.curtaincall.backend.controller;

import com.curtaincall.backend.dto.TicketAssignmentDTO;
import com.curtaincall.backend.service.TicketAssignmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
public class TicketAssignmentController {

    private final TicketAssignmentService ticketAssignmentService;

    @GetMapping
    public List<TicketAssignmentDTO> getList(
            @RequestParam String slug,
            @RequestParam String date,
            @RequestParam String time
    ) {
        return ticketAssignmentService.getList(slug, date, time);
    }

    @PostMapping
    public ResponseEntity<TicketAssignmentDTO> create(@RequestBody TicketAssignmentDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ticketAssignmentService.create(dto));
    }

    @PutMapping("/{id}")
    public TicketAssignmentDTO update(@PathVariable Long id, @RequestBody TicketAssignmentDTO dto) {
        return ticketAssignmentService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        ticketAssignmentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}