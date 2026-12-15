package com.curtaincall.backend.service;

import com.curtaincall.backend.dto.CommentDTO;

import java.util.List;

public interface CommentService {

    List<CommentDTO> getListOfPost(Long postId);

    Long register(Long postId, CommentDTO commentDTO);

    void modify(CommentDTO commentDTO);

    void remove(Long id);


}
