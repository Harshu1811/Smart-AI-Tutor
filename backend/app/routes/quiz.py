from fastapi import APIRouter, Depends, HTTPException
from app.models.schemas import QuizGenerateRequest, QuizSubmitRequest, QuizResult
from app.utils.auth import get_current_user
from app.services.ai_service import generate_quiz, generate_quiz_feedback
from app.services.progress_service import save_quiz_result

router = APIRouter(prefix="/api/quiz", tags=["Quiz"])


@router.post("/generate")
async def generate(payload: QuizGenerateRequest, current_user: dict = Depends(get_current_user)):
    try:
        questions = await generate_quiz(
            topic=payload.topic,
            level=payload.level,
            num_questions=payload.num_questions,
        )
        return {"topic": payload.topic, "level": payload.level, "questions": questions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Quiz generation failed: {str(e)}")


@router.post("/submit", response_model=QuizResult)
async def submit(payload: QuizSubmitRequest, current_user: dict = Depends(get_current_user)):
    try:
        user_id = str(current_user["_id"])

        # Build lookup map
        question_map = {q.id: q for q in payload.questions}
        score = 0
        answers_review = []
        weak_areas = []

        for ans in payload.answers:
            q = question_map.get(ans.question_id)
            if not q:
                continue
            correct = ans.selected_answer == q.answer
            if correct:
                score += 1
            else:
                weak_areas.append(q.question[:60])  # store snippet as weak area
            answers_review.append(
                {
                    "question_id": ans.question_id,
                    "question": q.question,
                    "selected": ans.selected_answer,
                    "correct_answer": q.answer,
                    "is_correct": correct,
                    "explanation": q.explanation,
                }
            )

        total = len(payload.answers)
        percentage = round((score / total) * 100, 1) if total > 0 else 0

        # Get AI feedback
        feedback_data = await generate_quiz_feedback(
            topic=payload.topic,
            level=payload.level,
            score=score,
            total=total,
            weak_areas=weak_areas,
        )

        # Save to DB
        await save_quiz_result(
            user_id=user_id,
            topic=payload.topic,
            level=payload.level,
            score=score,
            total=total,
            weak_areas=weak_areas,
        )

        return QuizResult(
            score=score,
            total=total,
            percentage=percentage,
            feedback=feedback_data["feedback"],
            weak_areas=weak_areas,
            recommendations=feedback_data.get("recommendations", []),
            answers_review=answers_review,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Quiz submission failed: {str(e)}")
