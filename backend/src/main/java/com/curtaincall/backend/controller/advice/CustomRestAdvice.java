package com.curtaincall.backend.controller.advice;
/* 예외를 가로채서 프론트엔드가 이해할 수 있는 JSON + 상태 코드로 바꿔주는 전역 처리기 */
/* 이게 없으면 서비스에서 예외가 터졌을 때 스프링이 그냥 500 에러 페이지와 스택 트레이스를 던짐. */
import lombok.extern.log4j.Log4j2;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;
import java.util.NoSuchElementException;

@RestControllerAdvice   // 모든 @RestController에 적용되는 예외 처리기
@Log4j2
public class CustomRestAdvice {

    /* 입력값 검증 실패 시 400 {"title":"NotEmpty"} */
    @ExceptionHandler(BindException.class)
    public ResponseEntity<Map<String, String>> handleBindException(BindException e) {
        log.error(e.getMessage());
        Map<String, String> errorMap = new HashMap<>();
        e.getBindingResult().getFieldErrors()
                .forEach(fe -> errorMap.put(fe.getField(), fe.getCode()));
        return ResponseEntity.badRequest().body(errorMap);
        // 프론트의 request.ts가 이걸 보고
        // "제목을 입력하세요", "제목이 너무 깁니다" 같은 안내 메시지로 바꿔서 보여줌
    }

    /* 없는 글·댓글 시 404 */
    @ExceptionHandler({ NoSuchElementException.class, EmptyResultDataAccessException.class })
    public ResponseEntity<Map<String, String>> handleNoSuchElement(Exception e) {
        log.error(e.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("msg", "해당 데이터를 찾을 수 없습니다"));
        // GET /api/inquiries/9999처럼 없는 글을 조회하면
        // read()의 orElseThrow()가 던짐 → 여기가 404로 바꿔줌
    }

    /* 로그인 실패·아이디 중복 시 400 {"msg": "..."} */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleIllegalArgument(IllegalArgumentException e) {
        log.error(e.getMessage());
        return ResponseEntity.badRequest()
                .body(Map.of("msg", e.getMessage()));
    }
}
