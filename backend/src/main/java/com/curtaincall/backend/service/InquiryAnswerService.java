package com.curtaincall.backend.service;

import com.curtaincall.backend.dto.InquiryAnswerDTO;

import java.util.List;

public interface InquiryAnswerService {

    List<InquiryAnswerDTO> getListOfPost(Long inquiryId);

    Long register(Long inquiryId, InquiryAnswerDTO answerDTO);

    void modify(InquiryAnswerDTO answerDTO);

    void remove(Long id);


}
