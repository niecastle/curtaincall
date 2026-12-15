from pathlib import Path
import easy_rag as er

docs = er.load_docs(Path("data/curtaincall"))
prose = [d for d in docs if d["file"][:2] in ("01", "02", "03")]
sections = [d for d in docs if d["file"][:2] not in ("01", "02", "03")]
print("prose:", len(prose), "sections:", len(sections))

chunks_prose = er.make_chunks(prose, method=er.split_length, size=500, overlap=100)
chunks_sections = er.make_chunks(sections, method=er.split_sections)
chunks = chunks_prose + chunks_sections
print("chunks_prose:", len(chunks_prose))
print("chunks_sections:", len(chunks_sections))
print("total chunks:", len(chunks))
print("first prose chunk:", chunks_prose[0] if chunks_prose else None)