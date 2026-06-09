from fastapi import APIRouter, HTTPException, status, Depends
from app.models.schemas import UserRegister, UserLogin, Token
from app.utils.auth import hash_password, verify_password, create_access_token, get_current_user
from app.database import get_db
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/auth", tags=["Auth"])


def serialize_user(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "grade": user.get("grade"),
        "preferred_level": user.get("preferred_level", "beginner"),
        "weak_topics": user.get("weak_topics", []),
        "interests": user.get("interests", []),
        "created_at": user.get("created_at", datetime.utcnow()).isoformat(),
    }


@router.post("/register", response_model=Token, status_code=201)
async def register(data: UserRegister):
    db = get_db()
    if await db.users.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already registered")

    user_doc = {
        "name": data.name,
        "email": data.email,
        "password": hash_password(data.password),
        "grade": data.grade,
        "preferred_level": "beginner",
        "weak_topics": [],
        "interests": [],
        "created_at": datetime.utcnow(),
    }
    result = await db.users.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id

    token = create_access_token({"sub": str(result.inserted_id)})
    return Token(access_token=token, user=serialize_user(user_doc))


@router.post("/login", response_model=Token)
async def login(data: UserLogin):
    db = get_db()
    user = await db.users.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    token = create_access_token({"sub": str(user["_id"])})
    return Token(access_token=token, user=serialize_user(user))


@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return serialize_user(current_user)
