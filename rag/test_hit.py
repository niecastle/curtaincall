import csv
from pathlib import Path
import easy_rag as er

docs = er.load_docs(Path("data/curtaincall"))
prose = [d for d in docs if d["file"][:2] in ("01", "02", "03")]
sections = [d for d in docs if d["file"][:2] not in ("01", "02", "03")]
chunks = er.make_chunks(prose, method=er.split_length, size=500, overlap=100) + er.make_chunks(sections, method=er.split_sections)

with open(Path("data/curtaincall/eval_curtaincall.csv"), encoding="utf-8") as f:
    rows = [r for r in csv.DictReader(f) if r["source"] != "없음"]

searchers = [
    er.KeywordSearcher(chunks),
    er.MeaningSearcher(chunks),
    er.HybridSearcher(chunks),
]

for s in searchers:
    ok = 0
    for r in rows:
        hits = s.search(r["question"], k=3)
        files = [h["file"] for h in hits]
        if r["source"] in files:
            ok += 1
    print(s.name, "Hit@3:", f"{ok}/{len(rows)}", f"{ok/len(rows):.0%}")