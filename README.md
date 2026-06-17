# 🧠 ResearchMind AI

An agentic research assistant with JWT authentication, voice input, and confidence-scored answers, powered by a multi-tool LangChain agent and Gemini API.

---

## 📌 Architecture Diagram

```mermaid
graph TD
    subgraph Frontend [React (Vite) + TailwindCSS v4]
        UI[User Interface]
        Speech[Web Speech API Hook]
        Dropzone[Dropzone File Upload]
        AuthC[Auth Context / Axios client]
    end

    subgraph Backend [FastAPI]
        API[FastAPI Endpoints]
        RouterAuth[Auth Router]
        RouterDocs[Documents Router]
        RouterQuery[Query Router]
        
        Agent[LangChain Agent Engine]
        Memory[MongoDB Message History]
        Ingest[PDF Ingestion Pipeline]
        FAISS[FAISS Vector Store]
    end

    subgraph External
        Atlas[(MongoDB Atlas)]
        Gemini[Gemini 1.5 Flash]
        GeminiEmbed[Gemini Embedding 2]
        Tavily[Tavily Search API]
    end

    UI --> AuthC
    UI --> Speech
    UI --> Dropzone
    Dropzone --> RouterDocs
    AuthC --> API
    
    RouterAuth --> RouterAuth
    RouterDocs --> Ingest
    RouterQuery --> Agent
    
    Ingest --> GeminiEmbed
    Ingest --> FAISS
    
    Agent --> FAISS
    Agent --> Tavily
    Agent --> Gemini
    Agent --> Memory
    
    Memory --> Atlas
```

---

## 🚀 Key Features

*   **Secure Authentication**: JWT-based user login/registration with secure password hashing (`bcrypt`).
*   **PDF Processing Pipeline**: Extract text from PDF uploads, split into semantic chunks, embed with `gemini-embedding-2-preview`, and index in a local FAISS database.
*   **Multi-Tool LangChain Agent**: Uses Gemini 1.5 Flash to automatically switch between querying uploaded documents, searching the web via Tavily, or summarizing long results.
*   **Confidence Scores**: Computes similarity distance scores from the FAISS database to determine how reliable the retrieved context is for the query.
*   **Voice Input**: Integrates Web Speech API directly in the browser with waveform indicators and auto-filling chat messages.
*   **Premium Aesthetics**: Modern glassmorphic dark mode styling using TailwindCSS v4.

---

## 🛠️ Setup Instructions

### Prerequisites
*   Python 3.10+
*   Node.js 20.19+

### 1. Backend Setup

1.  Navigate to the backend folder:
    ```bash
    cd backend
    ```
2.  Create your environment file:
    ```bash
    copy .env.example .env
    ```
3.  Fill in the keys inside `.env`:
    *   `GEMINI_API_KEY`: Grab from [Google AI Studio](https://aistudio.google.com).
    *   `TAVILY_API_KEY`: Grab from [Tavily](https://tavily.com).
    *   `MONGODB_URI`: Your MongoDB Atlas connection string.
    *   `JWT_SECRET`: A long random secret key.
4.  Run the FastAPI backend server:
    ```bash
    # Activation on Windows:
    .\venv\Scripts\activate
    # Run the server:
    uvicorn main:app --reload
    ```
    The server will start on `http://localhost:8000`.

### 2. Frontend Setup

1.  Navigate to the frontend folder:
    ```bash
    cd ../frontend
    ```
2.  Create your environment file:
    ```bash
    copy .env.example .env
    ```
3.  Install dependencies & run the development server:
    ```bash
    npm install
    npm run dev
    ```
    The React application will launch on `http://localhost:5173`.
