from pydantic import BaseModel
from typing import Any


class QueryRequest(BaseModel):
    question: str
    session_id: str = "default"


class QueryResponse(BaseModel):
    answer: str
    confidence: float
    tool_used: str
    sources: list[Any] = []
    thinking_trace: list[Any] = []


class DocumentResponse(BaseModel):
    id: str
    filename: str
    chunks: int
    uploaded_at: str
    summary: str = ""
