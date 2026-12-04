# AI-Based Fitness and Wellness Coaching System

A full-stack fitness and wellness web application built with React + Vite, FastAPI, SQLite, and locally hosted AI models through Ollama.

## Prerequisites
- Python 3.10+
- Node.js 20.19+ (or 22.12+)
- Ollama installed locally for AI-powered features

## 1. Backend setup (VS Code terminal)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `backend/.env` and replace `SECRET_KEY` with a fresh random value. Generate one with:
```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Start the API:
```powershell
uvicorn main:app --reload
```
API docs: http://127.0.0.1:8000/docs

## 2. Frontend setup (second VS Code terminal)
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Open the Vite URL printed in the terminal (normally http://localhost:5173).

## 3. AI features
Install and start Ollama, then pull the models required by the AI modules in this project. Check the model names in the relevant backend module before pulling them. The core application and account/profile flows can be used without Ollama; AI generation features require the local Ollama service and downloaded models.

## Authentication and data
- Registration and login are handled by the FastAPI backend.
- Passwords are hashed with Argon2 via `pwdlib`; passwords are never stored in plain text.
- Login returns a signed JWT access token. The frontend verifies the saved session with `/auth/me` when the app opens.
- SQLite tables are created automatically on the first backend start. The database file is local and is intentionally not included in this source archive.
- Keep `.env` private. Never commit or share your generated `SECRET_KEY`.

## Notes
- The frontend API URL can be changed with `VITE_API_BASE_URL` in `frontend/.env`.
- This is a locally run development project. Before public deployment, configure HTTPS, production CORS origins, secure token storage/cookie policy, rate limiting, backups, and a production database.
