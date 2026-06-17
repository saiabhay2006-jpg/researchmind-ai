from fastapi import APIRouter, Depends, Request
from utils.auth import get_current_user

router = APIRouter(tags=["Chats"])


@router.get("/chats/{chat_id}/messages")
async def get_chat_messages(
    chat_id: str,
    request: Request,
    current_user: str = Depends(get_current_user),
):
    db = request.app.state.db
    # fetch messages from MongoDB where chat_id matches and user matches
    messages = await db.messages.find(
        {"chat_id": chat_id, "user_id": current_user}
    ).sort("created_at", 1).to_list(length=100)
    
    # serialize ObjectId and datetime
    for msg in messages:
        msg["id"] = str(msg.pop("_id", ""))
        if "created_at" in msg and hasattr(msg["created_at"], "isoformat"):
            msg["created_at"] = msg["created_at"].isoformat()

    return {"messages": messages}
