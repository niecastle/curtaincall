from pathlib import Path
import easy_rag as er

docs = er.load_docs(Path("data/curtaincall"))
prose = [d for d in docs if d["file"][:2] in ("01", "02", "03")]
sections = [d for d in docs if d["file"][:2] not in ("01", "02", "03")]
chunks = er.make_chunks(prose, method=er.split_length, size=500, overlap=100) + er.make_chunks(sections, method=er.split_sections)
print("total chunks:", len(chunks))

searcher = er.KeywordSearcher(chunks)
question = "보이지 않는 그림 인터미션 있어요?"
hits = searcher.search(question, k=3)
print("question:", question)
print(hits)