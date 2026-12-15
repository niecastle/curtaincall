package com.curtaincall.backend.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seat_grade", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"performance_id", "seat_id"})
})
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SeatGrade extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "performance_id", nullable = false)
    private Performance performance;

    @Column(nullable = false, length = 20)
    private String seatId;

    @Column(nullable = false, length = 20)
    private String gradeName;

    @Column(nullable = false)
    private int price;

    @Column(nullable = false, length = 20)
    private String color;
}