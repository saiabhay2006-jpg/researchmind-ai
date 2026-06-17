from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from pymongo import AsyncMongoClient
from config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: connect to MongoDB
    client = AsyncMongoClient(settings.MONGODB_URI)
    app.state.db = client["researchmind"]
    print("Connected to MongoDB")
    yield
    # Shutdown: close MongoDB connection
    client.close()
    print("MongoDB connection closed")


app = FastAPI(
    title="ResearchMind AI",
    description="An agentic research assistant powered by LangChain and Gemini",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
from routers import auth, documents, query, chats

app.include_router(auth.router)
app.include_router(documents.router)
app.include_router(query.router)
app.include_router(chats.router)


@app.get("/")
async def root():
    return {"status": "ok", "message": "ResearchMind AI API is running"}
