from langchain_community.vectorstores import FAISS
from langchain.embeddings.base import Embeddings
from google import genai
from config import settings
import os

# ── Custom embedding class using correct gemini-embedding-001 model ───────────
class GeminiEmbeddings(Embeddings):
    def __init__(self):
        self._client = genai.Client(api_key=settings.GEMINI_API_KEY)
        self._model = "models/gemini-embedding-001"

    def _embed(self, text: str) -> list[float]:
        result = self._client.models.embed_content(
            model=self._model,
            contents=text,
        )
        return result.embeddings[0].values

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return [self._embed(t) for t in texts]

    def embed_query(self, text: str) -> list[float]:
        return self._embed(text)


_embeddings = None


def get_embeddings():
    global _embeddings
    if _embeddings is None:
        _embeddings = GeminiEmbeddings()
    return _embeddings


def load_vectorstore(user_id: str):
    store_path = f"faiss_store/{user_id}"
    if not os.path.exists(store_path):
        return None
    try:
        return FAISS.load_local(
            store_path, get_embeddings(), allow_dangerous_deserialization=True
        )
    except Exception:
        return None


def save_vectorstore(vectorstore, user_id: str):
    store_path = f"faiss_store/{user_id}"
    os.makedirs(store_path, exist_ok=True)
    vectorstore.save_local(store_path)
