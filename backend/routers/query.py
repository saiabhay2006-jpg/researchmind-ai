from fastapi import APIRouter, Depends, HTTPException, Request
from utils.auth import get_current_user
from utils.confidence import get_confidence_score
from services.agent import run_agent_query
from services.memory import ConversationMemory
from services.rate_limiter import get_usage
from models.schemas import QueryRequest, QueryResponse

router = APIRouter(prefix="/query", tags=["Query"])


@router.get("/search-usage")
async def get_search_usage(email: str = Depends(get_current_user)):
    """Return the current user's web search usage for the month."""
    return get_usage(email)



@router.post("/", response_model=QueryResponse)
async def query_agent(
    body: QueryRequest,
    request: Request,
    email: str = Depends(get_current_user),
):
    db = request.app.state.db
    memory = ConversationMemory(db)

    # Get conversation history
    history = await memory.get_history(email, body.session_id, limit=10)

    try:
        # Run agent
        result = await run_agent_query(email, body.question, history)

        # Calculate confidence
        confidence = get_confidence_score(body.question, email)

        # Save messages to memory
        await memory.save_message(email, body.session_id, "user", body.question)
        await memory.save_message(
            email, body.session_id, "assistant", result["answer"]
        )

        return QueryResponse(
            answer=result["answer"],
            confidence=confidence,
            tool_used=result.get("tool_used", "None"),
            sources=result.get("sources", []),
            thinking_trace=result.get("thinking_trace", []),
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Agent error: {repr(e)}")

@router.get("/sessions")
async def get_user_sessions(
    request: Request,
    email: str = Depends(get_current_user),
):
    db = request.app.state.db
    memory = ConversationMemory(db)
    sessions = await memory.get_sessions(email)
    return sessions


@router.get("/history/{session_id}")
async def get_session_history(
    session_id: str,
    request: Request,
    email: str = Depends(get_current_user),
):
    db = request.app.state.db
    memory = ConversationMemory(db)
    # Fetch a larger history when reloading a specific chat
    history = await memory.get_history(email, session_id, limit=100)
    return history


@router.delete("/history/{session_id}")
async def delete_session_history(
    session_id: str,
    request: Request,
    email: str = Depends(get_current_user),
):
    db = request.app.state.db
    memory = ConversationMemory(db)
    await memory.clear_history(email, session_id)
    return {"status": "success", "message": f"Session {session_id} deleted"}

