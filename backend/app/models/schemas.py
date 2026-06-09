from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict
from datetime import datetime
from enum import Enum


class LearnerLevel(str, Enum):
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"


# ---------- Auth Models ----------
class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=60)
    email: EmailStr
    password: str = Field(..., min_length=6)
    grade: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


# ---------- Chat Models ----------
class ChatMessage(BaseModel):
    message: str = Field(..., min_length=1)
    topic: Optional[str] = None
    level: Optional[LearnerLevel] = LearnerLevel.BEGINNER


class ChatResponse(BaseModel):
    response: str
    topic: Optional[str] = None
    follow_up_questions: List[str] = []


# ---------- Quiz Models ----------
class QuizGenerateRequest(BaseModel):
    topic: str
    level: LearnerLevel = LearnerLevel.BEGINNER
    num_questions: int = Field(default=5, ge=3, le=15)


class QuizOption(BaseModel):
    key: str
    value: str


class QuizQuestion(BaseModel):
    id: int
    question: str
    options: List[QuizOption]
    answer: str
    explanation: str


class QuizSubmitAnswer(BaseModel):
    question_id: int
    selected_answer: str


class QuizSubmitRequest(BaseModel):
    topic: str
    level: LearnerLevel
    answers: List[QuizSubmitAnswer]
    questions: List[QuizQuestion]


class QuizResult(BaseModel):
    score: int
    total: int
    percentage: float
    feedback: str
    weak_areas: List[str]
    recommendations: List[str]
    answers_review: List[dict]


# ---------- Progress Models ----------
class ProgressEntry(BaseModel):
    topic: str
    score: float
    date: datetime
    level: str


# ---------- Profile Models ----------
class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    grade: Optional[str] = None
    preferred_level: Optional[LearnerLevel] = None
    interests: Optional[List[str]] = []
