from fastapi import APIRouter, Depends, HTTPException
from app.utils.auth import get_current_user
from app.models.schemas import UserProfileUpdate
from app.database import get_db
from bson import ObjectId

router = APIRouter(prefix="/api/profile", tags=["Profile"])


def serialize_user(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "grade": user.get("grade"),
        "preferred_level": user.get("preferred_level", "beginner"),
        "weak_topics": user.get("weak_topics", []),
        "interests": user.get("interests", []),
    }


@router.get("/")
async def get_profile(current_user: dict = Depends(get_current_user)):
    return serialize_user(current_user)


@router.put("/")
async def update_profile(data: UserProfileUpdate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    update_fields = {k: v for k, v in data.dict(exclude_none=True).items()}
    if not update_fields:
        raise HTTPException(status_code=400, detail="No fields to update")

    await db.users.update_one(
        {"_id": ObjectId(str(current_user["_id"]))},
        {"$set": update_fields},
    )
    updated = await db.users.find_one({"_id": ObjectId(str(current_user["_id"]))})
    return serialize_user(updated)
