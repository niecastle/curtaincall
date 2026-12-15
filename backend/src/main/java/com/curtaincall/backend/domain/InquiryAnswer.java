package com.curtaincall.backend.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "inquiry_answer", indexes = {
        @Index(name = "idx_inquiry_answer_inquiry_id", columnList = "inquiry_id")
})
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@ToString(exclude = "inquiry")
public class InquiryAnswer extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "inquiry_id")
    private Inquiry inquiry;

    @Column(nullable = false, length = 500)
    private String content;

    public void change(String content) {
        this.content = content;
    }
}