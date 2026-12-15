from pathlib import Path
import easy_rag as er

docs = er.load_docs(Path("data/curtaincall"))
prose = [d for d in docs if d["file"][:2] in ("01", "02", "03")]
sections = [d for d in docs if d["file"][:2] not in ("01", "02", "03")]
chunks = er.make_chunks(prose, method=er.split_length, size=500, overlap=100) + er.make_chunks(sections, method=er.split_sections)

searcher = er.KeywordSearcher(chunks)

system = """당신은 극단 커튼콜(가상)의 이용 안내 도우미입니다.
<규칙>
- <문서> 안의 내용만 근거로 답합니다.
- 문서에 없는 내용은 추측하지 말고 "제공된 자료에서 확인할 수 없습니다"라고 답합니다.
- 숫자(가격, 시간, 일수, 금액)는 문서 문장을 그대로 인용합니다. '2시간'은 '2시간'으로 씁니다. 다른 말로 바꾸지 않습니다.
- 3문장 이내의 존댓말로 답합니다. 출처는 답에 붙이지 않습니다.
</규칙>"""

question = "내일 날씨 어때요?"
result = er.rag(question, searcher, system=system, k=3)
print("답:", result["answer"])
if "확인할 수 없" not in result["answer"] and "포함되어 있지 않" not in result["answer"]:
    print("출처:", result["hits"][0]["file"], ">", result["hits"][0]["section"])