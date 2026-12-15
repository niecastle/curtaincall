package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.Post;
import com.curtaincall.backend.dto.PostListDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PostRepository extends JpaRepository<Post, Long> {

    @EntityGraph(attributePaths = { "comments" })
    @Query("select p from Post p where p.id = :id")
    Optional<Post> findByIdWithComments(@Param("id") Long id);

    @Query(value = """
            select new com.curtaincall.backend.dto.PostListDTO(
                     p.id, p.title, p.content, p.category, p.authorUsername, p.imageUrls, count(c), p.regDate)
            from Post p left join Comment c on c.post = p
            where p.title like %:keyword% or p.content like %:keyword%
            group by p.id, p.title, p.content, p.category, p.authorUsername, p.imageUrls, p.regDate
            """,
            countQuery = """
            select count(p) from Post p
            where p.title like %:keyword% or p.content like %:keyword%
            """)
    Page<PostListDTO> searchList(@Param("keyword") String keyword, Pageable pageable);
}