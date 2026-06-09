from google import genai
from app.config import settings
import json
import re

# Initialize the new Gemini client
client = genai.Client(api_key=settings.GEMINI_API_KEY)
MODEL = "gemini-3-flash-preview"

LEVEL_DESCRIPTIONS = {
    "beginner": "Use very simple language, real-world analogies, and avoid technical jargon. The student is learning this for the very first time.",
    "intermediate": "Use clear explanations with some technical terms. Assume basic familiarity with the topic.",
    "advanced": "Use precise technical language, go in depth, and include nuances and edge cases. The student has solid prior knowledge.",
}


def _clean_json(text: str) -> str:
    """Strip markdown code fences from AI response before parsing JSON."""
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    return text.strip()


async def generate_explanation(message: str, topic: str, level: str) -> dict:
    level_desc = LEVEL_DESCRIPTIONS.get(level, LEVEL_DESCRIPTIONS["beginner"])
    prompt = f"""You are an expert AI tutor. A student is studying: **{topic}**.

Student level: {level.upper()} — {level_desc}

Student's question: "{message}"

Respond with a JSON object with the following keys:
{{
  "response": "<detailed, structured explanation formatted in markdown>",
  "follow_up_questions": ["<suggested follow-up question 1>", "<suggested follow-up question 2>", "<suggested follow-up question 3>"]
}}

Rules:
- Your explanation should be thorough but appropriate for the level.
- Use markdown headers, bullet points and code blocks where helpful.
- Generate 3 meaningful follow-up questions to deepen understanding.
- Return ONLY valid JSON, no extra text.
"""
    response = client.models.generate_content(model=MODEL, contents=prompt)
    return json.loads(_clean_json(response.text))


async def generate_quiz(topic: str, level: str, num_questions: int) -> list:
    level_desc = LEVEL_DESCRIPTIONS.get(level, LEVEL_DESCRIPTIONS["beginner"])
    prompt = f"""You are an expert educator. Generate exactly {num_questions} multiple-choice quiz questions on the topic: **{topic}**.

Difficulty level: {level.upper()} — {level_desc}

Return a JSON array. Each element must have:
{{
  "id": <integer starting from 1>,
  "question": "<clear question text>",
  "options": [
    {{"key": "A", "value": "<option text>"}},
    {{"key": "B", "value": "<option text>"}},
    {{"key": "C", "value": "<option text>"}},
    {{"key": "D", "value": "<option text>"}}
  ],
  "answer": "<correct key, e.g. 'A'>",
  "explanation": "<brief explanation of why the answer is correct>"
}}

Rules:
- Mix conceptual and application-based questions.
- Ensure all options are plausible (no obviously wrong distractors).
- Return ONLY valid JSON array, no extra text.
"""
    response = client.models.generate_content(model=MODEL, contents=prompt)
    return json.loads(_clean_json(response.text))


async def generate_quiz_feedback(topic: str, level: str, score: int, total: int, weak_areas: list) -> dict:
    percentage = round((score / total) * 100, 1) if total > 0 else 0
    weak_str = ", ".join(weak_areas) if weak_areas else "none identified"
    prompt = f"""You are a supportive AI tutor providing personalized feedback after a quiz.

Topic: {topic}
Level: {level}
Score: {score}/{total} ({percentage}%)
Weak areas identified: {weak_str}

Return a JSON object:
{{
  "feedback": "<2-3 paragraph personalized, encouraging feedback message in markdown>",
  "recommendations": ["<specific study recommendation 1>", "<specific study recommendation 2>", "<specific study recommendation 3>"]
}}

Rules:
- Be encouraging but honest.
- Give concrete, actionable recommendations.
- Return ONLY valid JSON, no extra text.
"""
    response = client.models.generate_content(model=MODEL, contents=prompt)
    return json.loads(_clean_json(response.text))
