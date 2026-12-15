package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.InquiryAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InquiryAnswerRepository extends JpaRepository<InquiryAnswer, Long> {

    List<InquiryAnswer> findByInquiryIdOrderByIdAsc(Long inquiryId);
}