# 🧠 ResearchMind AI

> An agentic research assistant that lets you query documents and the web through a multi-tool LangChain agent powered by Gemini API.

![ResearchMind AI](https://img.shields.io/badge/ResearchMind-AI-blue?style=for-the-badge&logo=brain)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)

---

## 🚀 What is ResearchMind AI?

ResearchMind AI is a full-stack agentic AI application that lets users upload PDF documents and ask questions in plain English.

Unlike basic chatbots, it uses a **multi-tool LangChain agent** that autonomously decides whether to:
- 📄 Search your uploaded documents using semantic vector search
- 🌐 Fall back to live web search via Tavily API if the document doesn't have the answer
- 🧠 Answer general knowledge and coding questions directly

Every response includes a **confidence score**, **source citations**, and an **agent thinking trace**.

---

## ✨ Key Features

- 🔐 **JWT Authentication** — Secure login/signup with bcrypt password hashing
- 📄 **PDF Ingestion Pipeline** — Upload PDFs → extract → chunk → embed → store in FAISS
- 🤖 **Multi-Tool LangChain Agent** — Autonomously routes between DocumentSearch, WebSearch, and DirectAnswer tools
- 📊 **Confidence Scoring** — FAISS cosine similarity score shown per answer
- 🔎 **Agent Thinking Trace** — Shows exactly which tool the agent used and why
- 📌 **Source Citations** — Shows which page/chunk the answer came from
- 🎤 **Voice Input** — Speak questions via Web Speech API
- 💬 **Chat History** — Full conversation history saved per user
- 📁 **Multi-PDF Support** — Upload and query across multiple documents

---

## 🚀 Live Demo

- 🌐 Frontend: https://researchmind-ai-one.vercel.app

---

## 📸 Screenshots

### 🔐 Login Page

![Login Page](screenshots/login.png)

---

### 💬 Dashboard & Chat Interface

![Dashboard](screenshots/dashboard.png)

---

### 🧠 AI Response with Citations

![AI Response](screenshots/response.png)

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 + Vite | UI framework and build tool |
| TailwindCSS | Styling |
| React Router v6 | Client-side routing |
| Axios | HTTP client with JWT interceptors |
| React Markdown | Render AI responses with syntax highlighting |
| React Syntax Highlighter | Code block rendering |

### Backend
| Technology | Purpose |
|---|---|
| FastAPI | High-performance Python web framework |
| Uvicorn | Async ASGI server |
| PyJWT + passlib | JWT auth and bcrypt password hashing |
| Motor | Async MongoDB driver |
| Pydantic | Request/response validation |

### AI & Machine Learning
| Technology | Purpose |
|---|---|
| LangChain | Agent orchestration framework |
| Gemini 2.0 Flash | Core LLM for reasoning and answers |
| HuggingFace all-MiniLM-L6-v2 | Local embeddings (384 dimensions) |
| FAISS | Local vector store for semantic search |
| Tavily API | Web search tool for the agent |
| PyPDF | PDF text extraction |

### Database & Storage
| Technology | Purpose |
|---|---|
| MongoDB Atlas | Users, chat history, sessions |
| FAISS (local) | Vector indexes per user |

---

## 🏗️ Architecture

```
User
 │
 ▼
React Frontend (Vite + TailwindCSS)
 │  JWT Auth │ PDF Upload │ Chat UI │ Voice Input
 │
 ▼
FastAPI Backend
 │  Auth Router │ Documents Router │ Query Router
 │
 ▼
LangChain Agent
 ├── DocumentSearch ──► FAISS Vector Store
 │                         │
 │                    HuggingFace Embeddings
 │
 ├── WebSearch ──────► Tavily API
 │
 └── DirectAnswer ───► Gemini 2.0 Flash
                            │
                       Final Answer
                            │
                    Confidence Score +
                    Source Citations +
                    Agent Thinking Trace
                            │
                       MongoDB Atlas
                    (Chat History Saved)
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Python 3.12+
- Node.js 20+
- MongoDB Atlas account
- Gemini API key (Google AI Studio)
- Tavily API key

### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

Create `backend/.env`:
```
GEMINI_API_KEY=your_gemini_api_key
TAVILY_API_KEY=your_tavily_api_key
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_key
```

Run backend:
```bash
uvicorn main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env`:
```
VITE_API_URL=http://localhost:8000
```

Run frontend:
```bash
npm run dev
```

---

## 🌐 Deployment

| Service | Platform |
|---|---|
| Backend | Render (free tier) |
| Frontend | Vercel (free tier) |
| Database | MongoDB Atlas (free tier) |

---

## 📁 Project Structure

```
researchmind-ai/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routers/         # API endpoints (auth, documents, query)
│   ├── services/        # Agent, embeddings, ingestion, memory
│   ├── utils/           # JWT helpers, confidence scoring
│   ├── config.py        # App configuration
│   ├── main.py          # FastAPI entry point
│   └── requirements.txt
│
├── frontend/
│   └── src/
│       ├── components/  # Sidebar, ChatWindow, etc.
│       ├── context/     # AuthContext
│       ├── hooks/       # useSpeechRecognition
│       └── pages/       # Login, Register, Dashboard
│
└── README.md
```

---

## 👨‍💻 Built By

**Abhay** — VIT AP University, CSE Batch 2027

[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/saiabhay2006-jpg)