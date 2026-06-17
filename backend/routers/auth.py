from fastapi import APIRouter, HTTPException, status, Request, Depends
from models.user import UserCreate, UserLogin, TokenResponse, UserResponse, UpdateUsernameRequest, ChangePasswordRequest
from utils.auth import hash_password, verify_password, create_access_token, get_current_user
from datetime import datetime, timezone

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse)
async def register(user: UserCreate, request: Request):
    db = request.app.state.db
    # Check if user exists
    existing = await db["users"].find_one({"email": user.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Create user
    user_doc = {
        "email": user.email,
        "hashed_password": hash_password(user.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "username": "",
    }
    await db["users"].insert_one(user_doc)
    return UserResponse(email=user.email, created_at=user_doc["created_at"], username="")


@router.post("/login", response_model=TokenResponse)
async def login(user: UserLogin, request: Request):
    db = request.app.state.db
    db_user = await db["users"].find_one({"email": user.email})
    if not db_user or not verify_password(user.password, db_user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials"
        )

    token = create_access_token({"sub": user.email})
    return TokenResponse(access_token=token, token_type="bearer")


@router.get("/me", response_model=UserResponse)
async def get_me(request: Request, email: str = Depends(get_current_user)):
    db = request.app.state.db
    user = await db["users"].find_one({"email": email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(email=user["email"], created_at=user.get("created_at", ""), username=user.get("username", ""))


@router.patch("/update-username")
async def update_username(body: UpdateUsernameRequest, request: Request, email: str = Depends(get_current_user)):
    db = request.app.state.db
    await db["users"].update_one({"email": email}, {"$set": {"username": body.username}})
    return {"message": "Username updated successfully"}


@router.patch("/change-password")
async def change_password(body: ChangePasswordRequest, request: Request, email: str = Depends(get_current_user)):
    db = request.app.state.db
    user = await db["users"].find_one({"email": email})
    if not user or not verify_password(body.current_password, user["hashed_password"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    await db["users"].update_one({"email": email}, {"$set": {"hashed_password": hash_password(body.new_password)}})
    return {"message": "Password changed successfully"}

from pydantic import BaseModel
class FeedbackCreate(BaseModel):
    rating: int
    category: str
    message: str

@router.post("/feedback")
async def submit_feedback(body: FeedbackCreate, request: Request, current_user: str = Depends(get_current_user)):
    db = request.app.state.db
    await db.feedback.insert_one({
        "user": current_user,
        "rating": body.rating,
        "category": body.category,
        "message": body.message,
        "created_at": datetime.now(timezone.utc)
    })
    return {"message": "Feedback submitted successfully"}
