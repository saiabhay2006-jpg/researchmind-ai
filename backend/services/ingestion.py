from pypdf import PdfReader
from langchain_community.vectorstores import FAISS
from services.embeddings import get_embeddings, load_vectorstore, save_vectorstore
import os


def _split_text(text: str, chunk_size: int = 500, chunk_overlap: int = 50) -> list[str]:
    """Lightweight recursive text splitter — no transformers dependency."""
    separators = ["\n\n", "\n", ". ", " ", ""]
    chunks = []

    def _split(t: str, seps: list[str]) -> list[str]:
        if not seps or len(t) <= chunk_size:
            return [t] if t.strip() else []
        sep = seps[0]
        parts = t.split(sep)
        current = ""
        result = []
        for part in parts:
            candidate = (current + sep + part) if current else part
            if len(candidate) > chunk_size and current:
                result.extend(_split(current, seps[1:]))
                current = part
            else:
                current = candidate
        if current:
            result.extend(_split(current, seps[1:]))
        # add overlap
        overlapped = []
        for i, chunk in enumerate(result):
            if i > 0 and chunk_overlap:
                prev = result[i - 1]
                overlap_text = prev[-chunk_overlap:]
                chunk = overlap_text + chunk
            overlapped.append(chunk)
        return overlapped

    return _split(text, separators)



def ingest_pdf(file_path: str, user_id: str) -> dict:
    # Step 1: Extract text with page tracking
    reader = PdfReader(file_path)
    pages_text = []
    for i, page in enumerate(reader.pages):
        text = page.extract_text()
        if text:
            pages_text.append({"text": text, "page": i + 1})

    if not pages_text:
        return {"chunks": 0, "error": "No text could be extracted from PDF"}

    # Step 2: Chunk text with metadata
    all_chunks = []
    all_metadatas = []
    filename = os.path.basename(file_path)

    for page_info in pages_text:
        chunks = _split_text(page_info["text"], chunk_size=500, chunk_overlap=50)
        for j, chunk in enumerate(chunks):
            all_chunks.append(chunk)
            all_metadatas.append(
                {
                    "source": filename,
                    "page": page_info["page"],
                    "chunk": j + 1,
                }
            )

    # Step 3: Generate embeddings + store in FAISS
    embeddings = get_embeddings()
    new_vectorstore = FAISS.from_texts(all_chunks, embeddings, metadatas=all_metadatas)

    # Merge with existing store if present
    existing_store = load_vectorstore(user_id)
    if existing_store:
        existing_store.merge_from(new_vectorstore)
        save_vectorstore(existing_store, user_id)
    else:
        save_vectorstore(new_vectorstore, user_id)

    return {"chunks": len(all_chunks), "pages": len(pages_text), "filename": filename}
