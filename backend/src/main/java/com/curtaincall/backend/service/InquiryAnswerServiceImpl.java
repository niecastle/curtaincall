package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.InquiryAnswer;
import com.curtaincall.backend.domain.Inquiry;
import com.curtaincall.backend.dto.InquiryAnswerDTO;
import com.curtaincall.backend.repository.InquiryAnswerRepository;
import com.curtaincall.backend.repository.InquiryRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class InquiryAnswerServiceImpl implements InquiryAnswerService {

    private final InquiryAnswerRepository answerRepository;
    private final InquiryRepository inquiryRepository;
    private final ModelMapper modelMapper;

    @Override
    public List<InquiryAnswerDTO> getListOfPost(Long inquiryId) {
        return answerRepository.findByInquiryIdOrderByIdAsc(inquiryId).stream()
                .map(c -> modelMapper.map(c, InquiryAnswerDTO.class))
                .toList();
    }

    @Override
    public Long register(Long inquiryId, InquiryAnswerDTO answerDTO) {
        Inquiry inquiry = inquiryRepository.findById(inquiryId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "글이 없어요."));
        InquiryAnswer answer = InquiryAnswer.builder()
                .inquiry(inquiry)
                .content(answerDTO.getContent())
                .build();
        return answerRepository.save(answer).getId();
    }

    @Override
    public void modify(InquiryAnswerDTO answerDTO) {
        InquiryAnswer answer = answerRepository.findById(answerDTO.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "댓글이 없어요."));
        answer.change(answerDTO.getContent());
        answerRepository.save(answer);
    }

    @Override
    public void remove(Long id) {
        InquiryAnswer answer = answerRepository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "댓글이 없어요."));
        answerRepository.delete(answer);
    }
}
