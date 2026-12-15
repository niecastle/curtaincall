from pathlib import Path
import easy_rag as er

BASE = Path(__file__).parent
SYSTEM = """당신은 극단 커튼콜(가상)의 이용 안내 도우미입니다.
<규칙>
- <문서> 안의 내용만 근거로 답합니다.
- 문서에 없는 내용은 추측하지 말고 "제공된 자료에서 확인할 수 없습니다"라고 답합니다.
- 숫자(가격, 시간, 일수, 금액)는 문서 문장을 그대로 인용합니다. '2시간'은 '2시간'으로 씁니다. 다른 말로 바꾸지 않습니다.
- 3문장 이내의 존댓말로 답합니다. 출처는 답에 붙이지 않습니다.
</규칙>"""

def _load_searcher():
    docs = er.load_docs(BASE / "data" / "curtaincall")
    prose = [d for d in docs if d["file"][:2] in ("01", "02", "03")]
    sections = [d for d in docs if d["file"][:2] not in ("01", "02", "03")]
    chunks = er.make_chunks(prose, method=er.split_length, size=500, overlap=100) + er.make_chunks(sections, method=er.split_sections)
    return er.HybridSearcher(chunks)

SEARCHER = _load_searcher()

def ask(question):
    result = er.rag(question, SEARCHER, system=SYSTEM, k=3)
    answer = result["answer"]
    if "확인할 수 없" in answer or "포함되어 있지 않" in answer:
        return {"answer": answer, "source": None}
    top = result["hits"][0]
    return {"answer": answer, "source": f"{top['file']} > {top['section']}"}

def ask_stream(question):
    hits = SEARCHER.search(question, k=3)
    prompt = er.build_prompt(question, hits)
    messages = [{"role": "user", "content": prompt}]
    yield from er.stream_ollama(messages, system=SYSTEM)