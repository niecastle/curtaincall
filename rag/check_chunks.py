# check_chunks.py — 극단 커튼콜 RAG 청크 확인용
# 위치: C:\src\curtaincall-rag\check_chunks.py 로 저장하고, 같은 폴더에서 실행
#   python check_chunks.py
# 읽는 곳: C:\src\curtaincall-rag\data\curtaincall\*.md (7개 문서)
# 외부 라이브러리 없이 표준 라이브러리만 씀. 임베딩/검색은 안 하고 청크 나누기만 확인함.
#
# 나누는 방법 (2026-11-24에 정한 하이브리드 방식 그대로):
#   01~03번 공연 안내: 글자 수 기준, 겹치게 자르기 (기본 500자, 100자 겹침)
#   04~07번 규정 안내: ## 소제목 기준으로 자르기 (한 청크 = 한 주제)

from pathlib import Path

DATA_DIR = Path(__file__).parent / "data" / "curtaincall"
CHAR_SIZE = 500      # 01~03번: 한 청크 최대 글자 수 (문서가 짧아서 보통 1개가 됨)
CHAR_OVERLAP = 100   # 01~03번: 앞 청크 끝 100자를 다음 청크 앞에 겹치게 넣음


def chunk_chars(text, size=CHAR_SIZE, overlap=CHAR_OVERLAP):
    """글자 수대로 겹치게 자르기. 문장이 중간에 잘리는 걸 줄이려고 겹침을 둠."""
    text = text.strip()
    if not text:
        return []
    chunks = []
    start = 0
    while start < len(text):
        chunks.append(text[start:start + size])
        if start + size >= len(text):
            break
        start += size - overlap
    return chunks


def chunk_headers(text):
    """## 소제목 기준으로 자르기. '## 위치'부터 다음 '##' 전까지가 한 청크.
    '### 위치'로 적었어도 똑같이 나눠 (초안 파일은 ###으로 돼 있었어서)."""
    chunks = []
    current_title = None
    current_lines = []
    for line in text.splitlines():
        if line.startswith("## ") or line.startswith("### "):
            if current_title is not None:
                chunks.append((current_title, "\n".join(current_lines).strip()))
            current_title = line.lstrip("#").strip()
            current_lines = []
        elif current_title is not None:
            current_lines.append(line)
    if current_title is not None:
        chunks.append((current_title, "\n".join(current_lines).strip()))
    return chunks


def main():
    files = sorted(DATA_DIR.glob("*.md"))
    if not files:
        print(f"파일이 없어. {DATA_DIR} 안에 01_나혜석.md 같은 7개 파일이 있는지 확인해줘.")
        return

    total = 0
    for path in files:
        text = path.read_text(encoding="utf-8")
        is_prose = path.name[:2] in ("01", "02", "03")
        print(f"\n=== {path.name} ({'글자 수+겹침' if is_prose else '## 기준'}) ===")
        if is_prose:
            chunks = chunk_chars(text)
            total += len(chunks)
            for i, c in enumerate(chunks, 1):
                print(f"  [{i}/{len(chunks)}] {len(c)}자: {c[:60].replace(chr(10), ' ')}...")
            if len(chunks) > 1:
                print(f"  겹침 확인: 2번 청크 앞부분이 1번 끝부분이랑 이어지는지 봐줘.")
            else:
                print(f"  문서가 {CHAR_SIZE}자보다 짧아서 통째로 1개 청크야. 정상이야.")
        else:
            chunks = chunk_headers(text)
            total += len(chunks)
            for title, body in chunks:
                print(f"  [{title}] {len(body)}자: {body[:60].replace(chr(10), ' ')}...")
            if not chunks:
                print("  ## 소제목이 안 보여. 문서 안에 '## 위치'처럼 ## + 띄어쓰기가 있는지 확인해줘.")

    print(f"\n총 {len(files)}개 파일, {total}개 청크야.")
    print("04~07번에서 한 청크에 주제가 2개 섞여 보이면, 그 문서의 ## 위치를 확인해줘.")


if __name__ == "__main__":
    main()
