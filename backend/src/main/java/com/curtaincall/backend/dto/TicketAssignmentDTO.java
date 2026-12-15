package com.curtaincall.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TicketAssignmentDTO {
    private Long id;
    private String performanceSlug;
    private String showDate;
    private String showTime;
    private String buyer;
    private String phone;
    private String seats;
    private int price;
    private String payMethod;
    private String payStatus;
    private String kind;
}