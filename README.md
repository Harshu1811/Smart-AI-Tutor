# 🧠 Smart AI Tutor — Personalized Learning with Generative AI

An AI-powered tutoring system using **Google Gemini**, **FastAPI**, **React**, and **MongoDB**.

## Quick Start

### Backend
```bash
cd backend
python -m venv venv && venv\Scripts\activate   # Windows
pip install -r requirements.txt
copy .env.example .env   # then fill in your keys
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` — See the full docs in **README.md** (artifact).
