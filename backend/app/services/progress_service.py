from app.database import get_db
from bson import ObjectId
from datetime import datetime
from typing import List, Dict


async def save_quiz_result(user_id: str, topic: str, level: str, score: int, total: int, weak_areas: List[str]):
    db = get_db()
    entry = {
        "user_id": user_id,
        "topic": topic,
        "level": level,
        "score": score,
        "total": total,
        "percentage": round((score / total) * 100, 1) if total > 0 else 0,
        "weak_areas": weak_areas,
        "date": datetime.utcnow(),
    }
    await db.quiz_results.insert_one(entry)

    # Update topic performance aggregation per user
    await db.topic_performance.update_one(
        {"user_id": user_id, "topic": topic},
        {
            "$push": {"scores": entry["percentage"]},
            "$set": {"last_attempt": entry["date"], "level": level},
            "$inc": {"attempt_count": 1},
        },
        upsert=True,
    )

    # Update user's weak_topics set
    if weak_areas:
        await db.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$addToSet": {"weak_topics": {"$each": weak_areas}}},
        )


async def get_user_progress(user_id: str) -> Dict:
    db = get_db()

    # Recent quiz results
    cursor = db.quiz_results.find({"user_id": user_id}).sort("date", -1).limit(20)
    results = []
    async for r in cursor:
        r["_id"] = str(r["_id"])
        r["date"] = r["date"].isoformat()
        results.append(r)

    # Topic performance
    topic_cursor = db.topic_performance.find({"user_id": user_id})
    topic_stats = []
    async for t in topic_cursor:
        t["_id"] = str(t["_id"])
        scores = t.get("scores", [])
        t["average_score"] = round(sum(scores) / len(scores), 1) if scores else 0
        t["last_attempt"] = t.get("last_attempt", datetime.utcnow()).isoformat()
        topic_stats.append(t)

    # User weak topics
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    weak_topics = user.get("weak_topics", []) if user else []

    return {
        "recent_results": results,
        "topic_stats": topic_stats,
        "weak_topics": weak_topics,
    }


async def save_chat_message(user_id: str, role: str, content: str, topic: str = None):
    db = get_db()
    await db.chat_history.insert_one(
        {
            "user_id": user_id,
            "role": role,
            "content": content,
            "topic": topic,
            "timestamp": datetime.utcnow(),
        }
    )


async def get_chat_history(user_id: str, limit: int = 50) -> List[Dict]:
    db = get_db()
    cursor = db.chat_history.find({"user_id": user_id}).sort("timestamp", -1).limit(limit)
    messages = []
    async for m in cursor:
        m["_id"] = str(m["_id"])
        m["timestamp"] = m["timestamp"].isoformat()
        messages.append(m)
    return list(reversed(messages))
