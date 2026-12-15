import csv
from pathlib import Path
import easy_rag as er

docs = er.load_docs(Path("data/curtaincall"))
prose = [d for d in docs if d["file"][:2] in ("01", "02", "03")]
sections = [d for d in docs if d["file"][:2] not in ("01", "02", "03")]
chunks = er.make_chunks(prose, method=er.split_length, size=500, overlap=100) + er.make_chunks(sections, method=er.split_sections)

with open(Path("data/curtaincall/eval_curtaincall.csv"), encoding="utf-8") as f:
    rows = [r for r in csv.DictReader(f) if r["source"] != "없음"]

searchers = [er.KeywordSearcher(chunks), er.MeaningSearcher(chunks), er.HybridSearcher(chunks)]

for s in searchers:
    print("\n==", s.name, "==")
    for r in rows:
        hits = s.search(r["question"], k=3)
        files = [h["file"] for h in hits]
        mark = "O" if r["source"] in files else "X"
        print(mark, r["question"], "-> 정답:", r["source"], " / 1등:", files[0] if files else "없음")