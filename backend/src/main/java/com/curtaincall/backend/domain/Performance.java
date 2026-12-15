package com.curtaincall.backend.domain;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "performance")
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Performance extends BaseEntity {

    @Column(nullable = false, length = 500)
    private String posterUrl;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String slug;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 20)
    private String kind;

    @Column(nullable = false, length = 20)
    private String startDate;

    @Column(nullable = false, length = 20)
    private String endDate;

    @Column(nullable = false)
    private int runtimeMinutes;

    @Column(nullable = false)
    private int intermissionMinutes;

    @Column(nullable = false, length = 20)
    private String hall;

    @Column(nullable = false)
    private int priceR;

    @Column(nullable = false)
    private int priceS;

    @Column(nullable = false)
    private int priceA;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(length = 500)
    private String detailImageUrl;

    @OneToMany(mappedBy = "performance", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Discount> discounts = new ArrayList<>();

    public void change(String posterUrl, String title, String kind, String startDate, String endDate,
                       int runtimeMinutes, int intermissionMinutes, String hall, String status, String detailImageUrl
    ) {
        this.posterUrl = posterUrl;
        this.title = title;
        this.kind = kind;
        this.startDate = startDate;
        this.endDate = endDate;
        this.runtimeMinutes = runtimeMinutes;
        this.intermissionMinutes = intermissionMinutes;
        this.hall = hall;
        this.status = status;
        this.detailImageUrl = detailImageUrl;
    }
}