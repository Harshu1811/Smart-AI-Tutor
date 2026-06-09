from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import connect_db, close_db
from app.routes import auth, chat, quiz, progress, profile

app = FastAPI(
    title="Smart AI Tutor API",
    description="Backend API for the Personalized AI Tutoring System",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await connect_db()


@app.on_event("shutdown")
async def shutdown():
    await close_db()


app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(quiz.router)
app.include_router(progress.router)
app.include_router(profile.router)


@app.get("/")
async def root():
    return {"message": "Smart AI Tutor API is running 🚀"}


@app.get("/health")
async def health():
    return {"status": "ok"}
