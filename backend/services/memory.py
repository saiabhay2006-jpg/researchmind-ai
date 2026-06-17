from datetime import datetime, timezone


class ConversationMemory:
    def __init__(self, db):
        self.db = db
        self.collection = db["conversations"]

    async def save_message(
        self, user_id: str, session_id: str, role: str, content: str
    ):
        await self.collection.insert_one(
            {
                "user_id": user_id,
                "session_id": session_id,
                "role": role,
                "content": content,
                "timestamp": datetime.now(timezone.utc),
            }
        )
        await self.db["messages"].insert_one(
            {
                "chat_id": session_id,
                "user_id": user_id,
                "role": role,
                "content": content,
                "created_at": datetime.now(timezone.utc)
            }
        )

    async def get_history(
        self, user_id: str, session_id: str, limit: int = 10
    ) -> list:
        cursor = (
            self.collection.find({"user_id": user_id, "session_id": session_id})
            .sort("timestamp", -1)
            .limit(limit)
        )
        messages = []
        async for doc in cursor:
            messages.append({"role": doc["role"], "content": doc["content"]})
        messages.reverse()
        return messages

    async def clear_history(self, user_id: str, session_id: str):
        await self.collection.delete_many(
            {"user_id": user_id, "session_id": session_id}
        )
        await self.db["messages"].delete_many(
            {"user_id": user_id, "chat_id": session_id}
        )

    async def get_sessions(self, user_id: str) -> list:
        cursor = self.db["messages"].find({"user_id": user_id}).sort("created_at", 1)
        sessions_dict = {}
        async for doc in cursor:
            sid = doc.get("chat_id")
            if not sid:
                continue
            if sid not in sessions_dict:
                title = doc["content"] if doc["role"] == "user" else None
                if title and len(title) > 30:
                    title = title[:30]
                sessions_dict[sid] = {
                    "id": sid,
                    "session_id": sid,
                    "title": title,
                    "last_active": doc["created_at"]
                }
            else:
                sessions_dict[sid]["last_active"] = doc["created_at"]
                if not sessions_dict[sid].get("title") and doc["role"] == "user":
                    title = doc["content"]
                    if len(title) > 30:
                        title = title[:30]
                    sessions_dict[sid]["title"] = title
        
        for sid, sinfo in sessions_dict.items():
            if not sinfo.get("title"):
                sinfo["title"] = "New Chat"
            if isinstance(sinfo["last_active"], datetime):
                sinfo["last_active"] = sinfo["last_active"].isoformat()
                
        return sorted(sessions_dict.values(), key=lambda x: x["last_active"], reverse=True)

