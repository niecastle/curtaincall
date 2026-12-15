package com.curtaincall.backend.service;

import com.curtaincall.backend.dto.PageRequestDTO;
import com.curtaincall.backend.dto.PageResponseDTO;
import com.curtaincall.backend.dto.PostDTO;
import com.curtaincall.backend.dto.PostListDTO;

public interface PostService {

    PageResponseDTO<PostListDTO> getList(PageRequestDTO pageRequestDTO);

    PostDTO read(Long id);

    Long register(PostDTO postDTO);

    void modify(PostDTO postDTO);         // 수정

    void remove(Long id);                 // 삭제

}
