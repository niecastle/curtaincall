package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.Inquiry;
import com.curtaincall.backend.dto.InquiryListDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface InquiryRepository extends JpaRepository<Inquiry, Long> {

    @EntityGraph(attributePaths = { "answers" })
    @Query("select p from Inquiry p where p.id = :id")
    Optional<Inquiry> findByIdWithAnswers(@Param("id") Long id);

    @Query(value = """
            select new com.curtaincall.backend.dto.InquiryListDTO(
                     p.id, p.title, p.content, p.category, p.authorUsername, p.imageUrls, count(c), p.regDate)
            from Inquiry p left join InquiryAnswer c on c.inquiry = p
            where p.title like %:keyword% or p.content like %:keyword%
            group by p.id, p.title, p.content, p.category, p.authorUsername, p.imageUrls, p.regDate
            """,
            countQuery = """
            select count(p) from Inquiry p
            where p.title like %:keyword% or p.content like %:keyword%
            """)
    Page<InquiryListDTO> searchList(@Param("keyword") String keyword, Pageable pageable);
}