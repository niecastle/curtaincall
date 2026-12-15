package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.Inquiry;
import com.curtaincall.backend.dto.*;
import com.curtaincall.backend.repository.InquiryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Log4j2
@Transactional
public class InquiryServiceImpl implements InquiryService {

    private final InquiryRepository inquiryRepository;
    private final ModelMapper modelMapper;

    @Override
    public PageResponseDTO<InquiryListDTO> getList(PageRequestDTO pageRequestDTO) {
        String keyword = pageRequestDTO.getKeyword() == null ? "" : pageRequestDTO.getKeyword();
        Pageable pageable = pageRequestDTO.getPageable("id");

        Page<InquiryListDTO> result = inquiryRepository.searchList(keyword, pageable);

        return PageResponseDTO.<InquiryListDTO>withAll()
                .pageRequestDTO(pageRequestDTO)
                .dtoList(result.getContent())
                .total((int) result.getTotalElements())
                .build();
    }

    @Override
    public InquiryDTO read(Long id) {
        Inquiry inquiry = inquiryRepository.findByIdWithAnswers(id).orElseThrow();

        List<InquiryAnswerDTO> answers = inquiry.getAnswers().stream()
                .map(c -> modelMapper.map(c, InquiryAnswerDTO.class))
                .toList();

        return InquiryDTO.builder()
                .id(inquiry.getId())
                .title(inquiry.getTitle())
                .content(inquiry.getContent())
                .category(inquiry.getCategory())
                .authorUsername(inquiry.getAuthorUsername())
                .imageUrls(inquiry.getImageUrls())
                .answers(answers)
                .regDate(inquiry.getRegDate())
                .build();
    }

    @Override
    public Long register(InquiryDTO inquiryDTO) {
        Inquiry inquiry = Inquiry.builder()
                .title(inquiryDTO.getTitle())
                .content(inquiryDTO.getContent())
                .category(inquiryDTO.getCategory())
                .authorUsername(inquiryDTO.getAuthorUsername())
                .imageUrls(inquiryDTO.getImageUrls())
                .build();

        return inquiryRepository.save(inquiry).getId();
    }

    @Override
    public void modify(InquiryDTO inquiryDTO) {
        Inquiry inquiry = inquiryRepository.findById(inquiryDTO.getId()).orElseThrow();
        inquiry.change(inquiryDTO.getTitle(), inquiryDTO.getContent(), inquiryDTO.getCategory(), inquiryDTO.getImageUrls());
        inquiryRepository.save(inquiry);
    }

    @Override
    public void remove(Long id) {
        inquiryRepository.findById(id).orElseThrow();
        inquiryRepository.deleteById(id);
    }
}