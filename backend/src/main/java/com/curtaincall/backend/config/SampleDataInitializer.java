package com.curtaincall.backend.config;
/* 처음 실행할 때 샘플 글 3개 */
import com.curtaincall.backend.domain.Comment;
import com.curtaincall.backend.domain.Post;
import com.curtaincall.backend.repository.CommentRepository;
import com.curtaincall.backend.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.List;

    // 테이블이 비어 있을 때만 샘플 글 3건을 넣습니다
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "curtaincall.init-sample", havingValue = "true")
public class SampleDataInitializer implements CommandLineRunner {

    private final PostRepository postRepository;
    private final CommentRepository commentRepository;

    // 여러 번 실행해도 쌓이지 않음
    @Override
    public void run(String... args) {

        if (postRepository.count() > 0) {
            return;
        }

        Post p1 = postRepository.save(Post.builder().title("리액트란 무엇인가요?")
                .content("리액트는 사용자 인터페이스를 만들기 위한 자바스크립트 라이브러리입니다.").build());
        Post p2 = postRepository.save(Post.builder().title("Next.js를 쓰는 이유")
                .content("라우팅과 서버 렌더링이 함께 갖춰져 있어 생태계가 시작하기 편하기 때문입니다.").build());
        postRepository.save(Post.builder().title("TypeScript를 붙이면 좋은 점")
                .content("실행하기 전에 실수를 잡아 줍니다. props 타입 선언부터 시작해 보세요.").build());

        commentRepository.saveAll(List.of(
                Comment.builder().post(p1).content("좋은 글 감사합니다.").build(),
                Comment.builder().post(p1).content("많은 도움이 되었어요.").build(),
                Comment.builder().post(p2).content("저도 Next.js로 갈아탔습니다.").build()));
    }
}
