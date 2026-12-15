package com.curtaincall.backend.domain;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "inquiry")
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@ToString(exclude = "answers")
public class Inquiry extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 2000)
    private String content;

    @Column(length = 50)
    private String category;

    @Column(length = 50)
    private String authorUsername;

    @Column(length = 2000)
    private String imageUrls;

    @OneToMany(mappedBy = "inquiry", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<InquiryAnswer> answers = new ArrayList<>();

    public void change(String title, String content, String category, String imageUrls) {
        this.title = title;
        this.content = content;
        this.category = category;
        this.imageUrls = imageUrls;
    }
}