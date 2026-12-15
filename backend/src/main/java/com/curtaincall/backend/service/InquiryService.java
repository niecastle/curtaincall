package com.curtaincall.backend.service;

import com.curtaincall.backend.dto.PageRequestDTO;
import com.curtaincall.backend.dto.PageResponseDTO;
import com.curtaincall.backend.dto.InquiryDTO;
import com.curtaincall.backend.dto.InquiryListDTO;

public interface InquiryService {

    PageResponseDTO<InquiryListDTO> getList(PageRequestDTO pageRequestDTO);

    InquiryDTO read(Long id);

    Long register(InquiryDTO inquiryDTO);

    void modify(InquiryDTO inquiryDTO);         // 수정

    void remove(Long id);                 // 삭제

}
