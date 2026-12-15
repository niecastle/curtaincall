from pathlib import Path
import easy_rag as er

docs = er.load_docs(Path("data/curtaincall"))
print("docs:", type(docs), len(docs))
print("first doc:", docs[0])

chunks = er.make_chunks(docs, method=er.split_sections)
print("chunks:", type(chunks), len(chunks))
print("first chunk:", chunks[0])