"""RAG 챗봇 쉽게 만들기 (20시간) 공용 모듈.

노트북에서 한 단계씩 직접 만들어 본 코드를, 다음 시간부터 한 줄로 다시 쓸 수 있게 모아 둔 것입니다.
처음에는 이 파일을 읽지 않아도 됩니다. 노트북에서 "이 함수는 easy_rag.py에 있습니다"라고 나오면 그때 열어 보세요.

    import easy_rag as er
    docs   = er.load_docs("../data/library")           # 1. 문서 불러오기
    chunks = er.make_chunks(docs)                      # 2. 청킹
    finder = er.KeywordSearcher(chunks)                # 3. 검색기 (또는 er.MeaningSearcher)
    result = er.rag("책 몇 권 빌려요?", finder)         # 4~5. 프롬프트 + LLM 답변

LLM은 두 가지 중 골라 씁니다. (er.LLM = "ollama" 또는 "claude")
- "ollama": 내 PC에서 돌아가는 무료 모델 (Ollama 설치 + 모델 내려받기 필요)
- "claude": Claude Opus (ANTHROPIC_API_KEY 필요, 사용량만큼 과금)
준비되지 않았으면 오류 대신 "[데모 모드]" 메시지를 돌려주므로 노트북은 끝까지 실행됩니다.
"""
import json
import platform
import re
from pathlib import Path

import numpy as np
import requests
from sklearn.feature_extraction.text import TfidfVectorizer

BASE = Path(__file__).resolve().parent
DATA = BASE / "data"

CLAUDE_MODEL = "claude-opus-5-5"
OLLAMA_MODEL = "exaone3.5:2.4b"          # 한국어에 강한 소형 모델 (약 1.6GB)
OLLAMA_EMBED_MODEL = "bge-m3"            # 다국어 임베딩 모델 (약 1.2GB)
OLLAMA_URL = "http://127.0.0.1:11434"    # Windows에서 localhost는 IPv6를 먼저 시도해 느려질 수 있음
LLM = "ollama"                           # 기본 LLM. 노트북에서 er.LLM = "claude" 처럼 바꿈

SYSTEM_PROMPT = """당신은 한빛시립도서관(가상)의 이용 안내 도우미입니다.
<규칙>
- <문서> 안의 내용만 근거로 답합니다.
- 문서에 없는 내용은 추측하지 말고 "제공된 자료에서 확인할 수 없습니다"라고 답합니다.
- 숫자(권수, 일수, 금액, 시간)는 문서에 적힌 그대로 씁니다.
- 3문장 이내의 존댓말로 답하고, 마지막 줄에 [출처: 문서명 > 항목]을 붙입니다.
</규칙>"""


# ---------------------------------------------------------------- 0. 준비
def set_korean_font():
    """matplotlib 그래프에서 한글이 깨지지 않게 한다."""
    import matplotlib.pyplot as plt
    font = {"Windows": "Malgun Gothic", "Darwin": "AppleGothic"}.get(platform.system(), "NanumGothic")
    plt.rcParams["font.family"] = font
    plt.rcParams["axes.unicode_minus"] = False      # 마이너스 기호 깨짐 방지
    return font


def ollama_models():
    """설치된 Ollama 모델 이름 목록. 서버에 연결할 수 없으면 None."""
    try:
        resp = requests.get(f"{OLLAMA_URL}/api/tags", timeout=3)
        resp.raise_for_status()
        return [m["name"] for m in resp.json()["models"]]
    except requests.exceptions.RequestException:
        return None


def has_ollama_model(name, models=None):
    models = ollama_models() if models is None else models
    return bool(models) and any(m == name or m.startswith(name + ":") for m in models)


def status():
    """실습 준비 상태를 한눈에 보여 준다."""
    import os
    models = ollama_models()
    print("Ollama 서버      :", "실행 중" if models is not None else "연결 안 됨")
    print(f"답변 모델        : {OLLAMA_MODEL}", "✅" if has_ollama_model(OLLAMA_MODEL, models) else "❌")
    print(f"임베딩 모델      : {OLLAMA_EMBED_MODEL}", "✅" if has_ollama_model(OLLAMA_EMBED_MODEL, models) else "❌")
    print("Claude API 키    :", "설정됨" if os.environ.get("ANTHROPIC_API_KEY") else "없음 (선택 사항)")
    print("지금 쓰는 LLM    :", LLM)


# ---------------------------------------------------------------- 1. 문서 불러오기
def load_docs(folder):
    """폴더의 .md 파일을 읽어 [{'file', 'title', 'text'}] 목록으로 돌려준다.

    title은 첫 줄의 '# 제목'에서 '# '를 뗀 것이다.
    """
    docs = []
    for path in sorted(Path(folder).glob("*.md")):
        text = path.read_text(encoding="utf-8")
        title = text.splitlines()[0].lstrip("# ").strip()
        docs.append({"file": path.name, "title": title, "text": text})
    return docs


# ---------------------------------------------------------------- 2. 청킹
def split_sections(doc):
    """'## 소제목' 단위로 자른다. 소제목은 section 칸에 남긴다(메타데이터)."""
    chunks = []
    for part in re.split(r"\n(?=## )", doc["text"]):    # \n 엔터키 다음, ## 있는 단위로 자름
        if not part.startswith("## "):                  # ## 없으면 건너뜀 (첫 줄 # 부분 없애는 것)
            continue                                    # 문서 제목·머리말은 건너뜀
        section, _, body = part.partition("\n")         # 소제목\n본문 파티션 -> /n을 기준으로 자름 : section:소제목 구하기용
        chunks.append({
            "chunk_id": f'{Path(doc["file"]).stem}-{len(chunks) + 1:02d}',
            "file": doc["file"],
            "title": doc["title"],
            "section": section.lstrip("# ").strip(),
            "text": body.strip(),
        })
    return chunks


def split_length(doc, size=200, overlap=50):
    """제목과 상관없이 size 글자씩 자른다. 앞 조각과 overlap 글자만큼 겹친다."""
    text = re.sub(r"\s+", " ", doc["text"])
    chunks, start = [], 0
    while start < len(text):
        chunks.append({
            "chunk_id": f'{Path(doc["file"]).stem}-{len(chunks) + 1:02d}',
            "file": doc["file"],
            "title": doc["title"],
            "section": f"{start}~{start + size}자",
            "text": text[start:start + size],
        })
        start += size - overlap
    return chunks


def make_chunks(docs, method=split_sections, **options):
    """모든 문서를 잘라 청크 하나의 목록으로 합친다."""
    return [c for d in docs for c in method(d, **options)]


def save_jsonl(rows, path):
    """한 줄에 JSON 하나씩 저장한다(JSON Lines). 청크 저장에 많이 쓰는 형식."""
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        for r in rows:      # rows: 딕셔너리 리스트, r: 그 중 하나씩
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
        # {"file": "교육지원규정.md", "title": "교육 지원 규정", "text": "...", "시행일": "2026-04-01", "관리부서": "인재개발팀"}
        # 이런 식으로 컴퓨터가 바로 쓸 수 있는 모양으로 정리         


def load_jsonl(path):
    with open(path, encoding="utf-8") as f:
        return [json.loads(line) for line in f if line.strip()]


# ---------------------------------------------------------------- 3. 검색
def chunk_text(chunk):
    """검색할 때 쓰는 글: 문서 제목 + 소제목 + 본문."""
    return f'{chunk["title"]} {chunk["section"]} {chunk["text"]}'


class KeywordSearcher:
    """키워드 검색기 (글자 2~3개 묶음 TF-IDF). 질문과 '겹치는 글자'가 많은 청크를 찾는다.

    한국어는 '책을', '책이'처럼 조사가 붙어 단어가 달라지므로, 단어 대신 글자 묶음을 비교한다.
    """

    name = "키워드(TF-IDF)"

    def __init__(self, chunks): # __init__ : 생성자 / self: this(객체)
        self.chunks = chunks
        self.vectorizer = TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 3), sublinear_tf=True)
        self.matrix = self.vectorizer.fit_transform([chunk_text(c) for c in chunks])
    # analyzer="char_wb" : '대출', '반납' 포함되게 글자 묶음으로 자름
    # ngram_range=(2, 3) : 2글자, 3글자 묶음 - "대출", "대출 "
    # sublinear_tf=True : 한 말이 10번 나왔다고 점수가 10배가 되는 걸 막음
    # chunk_text(c) — 청크 하나를 제목 + 소제목 + 본문을 합친 문자열 하나로 만듦 - 제목에 있는 단어도 걸리게
    # fit : 25개 청크에서 글자 묶음 사전을 만들고, 각 묶음이 얼마나 드문지(IDF)를 계산
    # transform : 각 청크를 TF-IDF 벡터(숫자 리스트)로 바꿈
    # 결과 self.matrix : (25, 수천) 25개 청크, 수천 개 묶음. 대부분이 0이라서 희소 행렬로 저장
    # 25는 Library 문서들을 소제목으로 쪼갠 개수(청크 개수)

    def search(self, question, k=3):
        # TF-IDF 벡터는 길이가 1로 맞춰져 있으므로 내적 = 코사인 유사도
        scores = (self.matrix @ self.vectorizer.transform([question]).T).toarray().ravel()
        top = np.argsort(scores)[::-1][:k]
        return [dict(self.chunks[i], score=round(float(scores[i]), 3)) for i in top]
    # self.vectorizer.transform([question]) : 질문도 똑같은 도구로 벡터로 바꿈
    # self.matrix @ ... .T : 청크 행렬(25개)과 질문 벡터를 곱해. @는 행렬 곱셈. 청크 하나하나랑 질문이 얼마나 겹치는지 내적을 계산
    # .toarray().ravel() — 결과가 희소 행렬이라서, dense 배열로 바꾸고 1차원으로 펼치면 길이가 25인 점수 리스트가 됨
    # 코사인 유사도가 높은 순으로 정렬된 거에서 k개 만큼 추출

def embed(texts, model=OLLAMA_EMBED_MODEL, batch=32):
    """문장 목록 → (문장 수, 1024) 행렬. 길이를 1로 맞춰 '내적 = 코사인 유사도'가 되게 한다."""
    # TF-IDF가 글자를 세는 거라면, embed는 뜻을 숫자로 바꾸는 것
    vecs = []
    for i in range(0, len(texts), batch):
        resp = requests.post(f"{OLLAMA_URL}/api/embed", timeout=300,
                             json={"model": model, "input": texts[i:i + batch]})
        resp.raise_for_status()
        vecs.extend(resp.json()["embeddings"])  # 문장 하나당 숫자 1024개짜리 리스트가 들어 있음
                                                # extend는 그 리스트를 vecs에 하나씩 펼쳐서 넣음
    vecs = np.array(vecs)   # 리스트를 넘파이 배열로 바꿈 (문장 수, 1024)
    return vecs / np.linalg.norm(vecs, axis=1, keepdims=True)
    # 숫자 1024개 하나하나는 의미가 없음. 1024개가 모여야 이 문장의 '뜻'이 됨.
    # "쉬는날"과 "휴관일"은 글자가 다르지만 벡터로 바꾸면 가까워짐


class MeaningSearcher:
    """의미 검색기 (bge-m3 임베딩). 글자가 달라도 '뜻이 비슷한' 청크를 찾는다.

    Ollama나 bge-m3가 없으면 키워드 검색기로 대신하고 알려 준다.
    """

    name = "의미(임베딩)"

    # 청크 25개(소제목으로 분류한 library 25개)를 미리 임베딩으로 바꿔서 저장해둠
    def __init__(self, chunks):
        self.chunks = chunks
        self.backup = None
        if not has_ollama_model(OLLAMA_EMBED_MODEL):
            print(f"[대체] {OLLAMA_EMBED_MODEL} 임베딩 모델이 없어 키워드 검색으로 대신합니다. (ollama pull {OLLAMA_EMBED_MODEL})")
            self.backup = KeywordSearcher(chunks)
            return
        self.matrix = embed([chunk_text(c) for c in chunks])      # 미리 한 번만 계산(색인)
        # chunk_text(c) for c in chunks : 청크 25개를 제목 + 소제목 + 본문을 합친 문자열 25개로 만듦
        # embed(...) : 그 25개를 임베딩 모델에 보내서 (25, 1024) 행렬로 바꿈. 청크 하나당 숫자 1024개씩


    # 질문도 임베딩으로 바꾸고, 저장해둔 청크들이랑 내적해서 점수가 높은 순으로 돌려줌
    def search(self, question, k=3):
        if self.backup:
            return self.backup.search(question, k)
        scores = self.matrix @ embed([question])[0]
        top = np.argsort(scores)[::-1][:k]
        return [dict(self.chunks[i], score=round(float(scores[i]), 3)) for i in top]
        # [0] : 그중에서 첫 번째 행, 즉 질문 하나의 벡터(길이 1024인 1차원 배열)만 꺼냄
        # 점수가 0.600 같은 식으로 나올 거야. 키워드 검색기는 0.116 같은 점수가 나왔잖아. 점수 크기는 검색기마다 달라서, 직접 비교하면 안 돼. 
        # 키워드 0.1이랑 의미 0.5는 기준이 다르거든. 중요한 건 순위야. 1등이 정답 청크인지 아닌지.

class HybridSearcher:
    """두 검색기의 순위를 합친다(RRF). 순위가 높을수록 1/(60+순위) 점수를 더 받는다."""

    name = "하이브리드"

    def __init__(self, chunks, searchers=None):
        self.chunks = chunks
        self.searchers = searchers or [KeywordSearcher(chunks), MeaningSearcher(chunks)]

    def search(self, question, k=3, pool=10):
        score, best = {}, {}
        for s in self.searchers:
            for rank, h in enumerate(s.search(question, k=pool), 1):
                score[h["chunk_id"]] = score.get(h["chunk_id"], 0) + 1 / (60 + rank)
                best[h["chunk_id"]] = h
        top = sorted(score, key=score.get, reverse=True)[:k]
        return [dict(best[c], score=round(score[c], 4)) for c in top]


def show_hits(hits, width=60):
    """검색 결과를 보기 좋은 표로 만든다."""
    import pandas as pd
    return pd.DataFrame([{"순위": i, "점수": h["score"], "문서": h["title"], "항목": h["section"],
                          "내용": h["text"].replace("\n", " ")[:width]} for i, h in enumerate(hits, 1)])


# ---------------------------------------------------------------- 4. 프롬프트
def build_prompt(question, hits):
    """찾은 청크를 <문서> 태그로 감싸고, 그 아래에 질문을 붙인다."""
    docs = "\n".join(f'<자료 번호="{i}" 출처="{h["title"]} > {h["section"]}">\n{h["text"]}\n</자료>'
                     for i, h in enumerate(hits, 1))
    return f"<문서>\n{docs}\n</문서>\n\n질문: {question}"


# ---------------------------------------------------------------- 5. LLM 호출
# messages는 대화 기록입니다: [{"role": "user", "content": "..."}, {"role": "assistant", "content": "..."}, ...]
# LLM은 이전 대화를 기억하지 못하므로, 대화를 이어 가려면 기록 전체를 매번 다시 보냅니다.

# 요청서를 만드는 함수
def _ollama_body(messages, system, model, stream, temperature):
    if system:
        messages = [{"role": "system", "content": system}] + list(messages)
    return {"model": model or OLLAMA_MODEL, "messages": messages, "stream": stream,
            "options": {"temperature": temperature}}       # 0이면 같은 질문에 같은 답 (평가가 흔들리지 않게)
    # stream : 답을 조금씩 흘려보낼지, 다 만든 뒤 한 번에 받을지
    # temperature : 답을 얼마나 랜덤하게 만들지

def _ollama_error(e, model):
    if isinstance(e, requests.exceptions.ConnectionError):
        return "[데모 모드] Ollama 서버에 연결할 수 없습니다. Ollama를 설치·실행하세요."
    if isinstance(e, requests.exceptions.Timeout):
        return "[오류] 응답 시간이 너무 깁니다. 더 작은 모델을 써 보세요."
    if e.status_code == 404:
        return f"[데모 모드] 모델이 없습니다. 터미널에서 ollama pull {model or OLLAMA_MODEL}"
    return f"[오류] Ollama 오류 {e.status_code}: {e.text[:200]}"

# 요청서를 실제로 ollama에 보내서 답을 받아오는 함수
def chat_ollama(messages, system=None, model=None, temperature=0):
    try:
        resp = requests.post(f"{OLLAMA_URL}/api/chat", timeout=300,
                             json=_ollama_body(messages, system, model, False, temperature))
    except (requests.exceptions.ConnectionError, requests.exceptions.Timeout) as e:
        return _ollama_error(e, model)
    if not resp.ok:
        return _ollama_error(resp, model)
    text = resp.json()["message"]["content"]    # lLM이 쓴 답 글자만 꺼냄
    return re.sub(r"<think>.*?</think>", "", text, flags=re.S).strip()   # 생각 과정을 출력하는 모델 대비
    # 어떤 추론 모델들은 답을 내기 전에 속으로 생각한 과정을 <think>...</think> 태그 안에 같이 보냄. 이 부분 삭제

# 위 chat_ollama의 스트리밍(만들어지는 대로 조금씩 흘려보냄) 버전
def stream_ollama(messages, system=None, model=None, temperature=0):
    """답변을 조각 단위로 흘려보낸다. 응답은 한 줄에 JSON 하나(NDJSON)."""
    try:
        resp = requests.post(f"{OLLAMA_URL}/api/chat", timeout=300, stream=True,
                             json=_ollama_body(messages, system, model, True, temperature))
    except (requests.exceptions.ConnectionError, requests.exceptions.Timeout) as e:
        yield _ollama_error(e, model)
        return
    if not resp.ok:
        yield _ollama_error(resp, model)
        return
    for line in resp.iter_lines():
        if line:
            yield json.loads(line).get("message", {}).get("content", "")


_client = None


def _claude_kwargs(messages, system, max_tokens):
    kwargs = dict(
        model=CLAUDE_MODEL,
        max_tokens=max_tokens,
        messages=list(messages),
        output_config={"effort": "low"},        # 간단한 Q&A이므로 낮은 effort
        # 안전 정책으로 거절되면 서버가 다른 모델로 다시 시도
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
    )
    if system:
        kwargs["system"] = system
    return kwargs


def _claude_client():
    global _client
    if _client is None:
        import anthropic
        _client = anthropic.Anthropic()          # ANTHROPIC_API_KEY 환경 변수 사용
    return _client


def chat_claude(messages, system=None, max_tokens=2048):
    """Claude Opus 5.5는 temperature를 바꿀 수 없습니다. 대신 effort로 조절합니다."""
    try:
        import anthropic
    except ImportError:
        return "[데모 모드] anthropic 패키지가 없습니다. pip install anthropic"
    try:
        resp = _claude_client().beta.messages.create(**_claude_kwargs(messages, system, max_tokens))
    except (TypeError, anthropic.AuthenticationError):
        return "[데모 모드] API 키가 없거나 올바르지 않습니다. ANTHROPIC_API_KEY 환경 변수를 설정하세요."
    except anthropic.RateLimitError:
        return "[오류] 요청이 너무 많습니다. 잠시 후 다시 시도하세요."
    except anthropic.APIConnectionError:
        return "[오류] 네트워크에 연결할 수 없습니다."
    except anthropic.APIStatusError as e:
        return f"[오류] API 오류 {e.status_code}: {e.message}"
    if resp.stop_reason == "refusal":
        return "[거절] 이 질문에는 답변할 수 없습니다."
    return "".join(b.text for b in resp.content if b.type == "text")


def stream_claude(messages, system=None, max_tokens=2048):
    try:
        import anthropic
        with _claude_client().beta.messages.stream(**_claude_kwargs(messages, system, max_tokens)) as s:
            yield from s.text_stream
    except ImportError:
        yield "[데모 모드] anthropic 패키지가 없습니다. pip install anthropic"
    except TypeError:
        yield "[데모 모드] API 키가 없습니다. ANTHROPIC_API_KEY 환경 변수를 설정하세요."
    except anthropic.APIError as e:
        yield f"[오류] {e}"


def chat(messages, system=None, backend=None, temperature=0):
    """대화 기록 전체를 보내고 답변 텍스트를 받는다. backend를 생략하면 er.LLM을 쓴다."""
    backend = backend or LLM
    if backend == "claude":
        return chat_claude(messages, system=system)       # Claude는 temperature를 쓰지 않음
    if backend == "ollama":
        return chat_ollama(messages, system=system, temperature=temperature)
    raise ValueError('backend는 "ollama" 또는 "claude"입니다.')


def ask_llm(prompt, system=None, backend=None, temperature=0):
    """질문 하나를 보내고 답변 텍스트를 받는다. (대화 기록 없이 한 번만 묻기)"""
    return chat([{"role": "user", "content": prompt}], system=system, backend=backend, temperature=temperature)


def stream_llm(prompt_or_messages, system=None, backend=None):
    """답변을 글자 조각 단위로 흘려보낸다. Streamlit의 st.write_stream에 바로 넘길 수 있다."""
    messages = prompt_or_messages
    if isinstance(messages, str):
        messages = [{"role": "user", "content": messages}]
    if (backend or LLM) == "claude":
        return stream_claude(messages, system=system)
    return stream_ollama(messages, system=system)


def is_demo(answer_text):
    return answer_text.startswith(("[데모 모드]", "[오류]"))


# ---------------------------------------------------------------- 6. RAG 한 번에
def rag(question, searcher, system=SYSTEM_PROMPT, k=3, backend=None):
    """① 검색 → ② 프롬프트 조립 → ③ LLM 답변. 답변과 함께 근거(출처)를 돌려준다."""
    hits = searcher.search(question, k=k)
    answer = ask_llm(build_prompt(question, hits), system=system, backend=backend)
    return {"question": question, "answer": answer, "hits": hits,
            "sources": [f'{h["title"]} > {h["section"]}' for h in hits]}


# ---------------------------------------------------------------- 7. 평가
def grade(answer_text, keywords):
    """정답 키워드('|'로 구분) 중 하나라도 답변에 있으면 정답."""
    return any(k.strip() in answer_text for k in str(keywords).split("|"))


def hit_at_k(searcher, eval_df, k=3):
    """정답 근거 파일이 검색 결과 상위 k개 안에 있는 질문의 비율. (답이 없는 질문은 빼고 계산)"""
    rows = eval_df[eval_df["source"] != "없음"]
    hits = [any(h["file"] == r.source for h in searcher.search(r.question, k=k)) for r in rows.itertuples()]
    return sum(hits) / len(hits)
