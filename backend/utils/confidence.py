from langchain_community.vectorstores import FAISS
from services.embeddings import get_embeddings
import os


def get_confidence_score(query: str, user_id: str) -> float:
    store_path = f"faiss_store/{user_id}"
    if not os.path.exists(store_path):
        return 0.0

    try:
        embeddings = get_embeddings()
        vectorstore = FAISS.load_local(
            store_path, embeddings, allow_dangerous_deserialization=True
        )
        docs_with_scores = vectorstore.similarity_search_with_score(query, k=3)
        if not docs_with_scores:
            return 0.0

        distances = [score for _, score in docs_with_scores]
        avg_distance = sum(distances) / len(distances)
        confidence = max(0, min(100, round((1 / (1 + avg_distance)) * 100, 1)))
        return confidence
    except Exception:
        # If there's an embedding mismatch or API error, fallback gracefully
        return 0.0
