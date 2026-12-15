package com.curtaincall.backend.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "booking")
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Booking extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String orderId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 50)
    private String performanceSlug;

    @Column(nullable = false, length = 100)
    private String performanceTitle;

    @Column(nullable = false, length = 20)
    private String date;

    @Column(nullable = false, length = 20)
    private String time;

    @Column(nullable = false, length = 500)
    private String seats;

    @Column(nullable = false)
    private int totalAmount;

    @Column(nullable = false)
    private int discountAmount;

    @Column(nullable = false)
    private int finalAmount;

    @Column(nullable = false, length = 20)
    private String status;

    @JsonIgnore
    @Column(length = 200)
    private String paymentKey;

    public void markPaid(String paymentKey) {
        this.status = "PAID";
        this.paymentKey = paymentKey;
    }

    public void markCancelled() {
        this.status = "CANCELLED";
    }
}