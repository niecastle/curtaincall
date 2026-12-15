# 극단 커튼콜

가상의 공연회사 **극단 커튼콜**의 공연 안내, 예매, 관리자 운영, RAG 챗봇을 구현한 풀스택 포트폴리오 프로젝트입니다.

## 주요 기능

### 사용자

- 공연 목록·상세 조회
- 회차·좌석 선택과 할인 적용
- 토스페이먼츠 테스트 결제
- 아이디/비밀번호, 카카오, 구글 로그인
- 마이페이지 예매 내역
- 1:1 문의
- 공연·극장 안내 문서 기반 RAG 챗봇

### 관리자

- 공연 등록·수정, 포스터·상세 이미지 업로드
- 좌석 등급·가격·색상 배치
- 회차 반복 생성, 배역·출연진 관리
- 티켓 관리·발권·배정
- 회원·문의 관리
- 상품별 판매·예매자 통계
- 최고 관리자/일반 관리자 권한 구분

## 기술 스택

- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: Spring Boot, Spring Data JPA, MariaDB
- RAG: FastAPI, Ollama, bge-m3, Hybrid Search
- Payment: Toss Payments
- Auth: Kakao OAuth, Google OAuth

## 프로젝트 구조

```text
curtaincall/
  frontend/   # Next.js 사용자·관리자 화면
  backend/    # Spring Boot API
  rag/        # FastAPI RAG 챗봇


## 실행 방법

### Backend

`backend/src/main/resources/application.properties.example`을 복사해 `application.properties`를 만들고 DB와 API 키를 입력합니다.

```bash
cd backend
./gradlew bootRun
```

### Frontend

`frontend/.env.local`에 카카오맵 키 등을 입력합니다.

```bash
cd frontend
npm install
npm run dev -- -p 3001
```

### RAG

```bash
cd rag
uvicorn main:app --reload --port 8001
```

## 포트

- Frontend: 3001
- Backend: 8080
- RAG: 8001