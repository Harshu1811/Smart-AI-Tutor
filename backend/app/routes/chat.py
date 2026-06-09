from fastapi import APIRouter, Depends, HTTPException
from app.models.schemas import ChatMessage, ChatResponse
from app.utils.auth import get_current_user
from app.services.ai_service import generate_explanation
from app.services.progress_service import save_chat_message, get_chat_history

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("/ask", response_model=ChatResponse)
async def ask_tutor(payload: ChatMessage, current_user: dict = Depends(get_current_user)):
    try:
        user_id = str(current_user["_id"])
        result = await generate_explanation(
            message=payload.message,
            topic=payload.topic or "General",
            level=payload.level or current_user.get("preferred_level", "beginner"),
        )
        # Persist messages
        await save_chat_message(user_id, "user", payload.message, payload.topic)
        await save_chat_message(user_id, "assistant", result["response"], payload.topic)

        return ChatResponse(
            response=result["response"],
            topic=payload.topic,
            follow_up_questions=result.get("follow_up_questions", []),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")


@router.get("/history")
async def chat_history(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    history = await get_chat_history(user_id)
    return {"history": history}
