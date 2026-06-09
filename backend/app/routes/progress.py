from fastapi import APIRouter, Depends
from app.utils.auth import get_current_user
from app.services.progress_service import get_user_progress

router = APIRouter(prefix="/api/progress", tags=["Progress"])


@router.get("/")
async def get_progress(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    data = await get_user_progress(user_id)
    return data
