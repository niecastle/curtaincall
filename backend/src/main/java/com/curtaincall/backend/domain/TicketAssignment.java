package com.curtaincall.backend.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TicketAssignment extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String performanceSlug;
    private String showDate;
    private String showTime;
    private String buyer;
    private String phone;

    @Column(length = 500)
    private String seats;

    private int price;
    private String payMethod;
    private String payStatus;
    private String kind;

    public void change(String buyer, String phone, String seats, int price,
                       String payMethod, String payStatus, String kind) {
        this.buyer = buyer;
        this.phone = phone;
        this.seats = seats;
        this.price = price;
        this.payMethod = payMethod;
        this.payStatus = payStatus;
        this.kind = kind;
    }
}