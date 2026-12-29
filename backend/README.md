# PeerPrep backend — Phase 1

This is the initial FastAPI + SQLite foundation. It establishes the API application, CORS, database session, a first persistent `students` table, and health/student endpoints.

## Setup

Use Python 3.11 or newer. From this `backend` directory:

### Windows PowerShell

```powershell
py -3 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

### macOS / Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
cp .env.example .env
uvicorn app.main:app --reload
```

Open http://127.0.0.1:8000/docs for Swagger UI.

## Initial endpoints

- `GET /` — API status
- `GET /api/health` — API and SQLite connectivity
- `POST /api/students` — create a development student record
- `GET /api/students` — list active student records

`POST /api/students` currently accepts `password_hash` only as a temporary development scaffold. Do not expose this endpoint publicly or use it for real accounts until the authentication phase replaces it with proper password hashing and registration schemas.

The database file `peerprep.db` is created in this directory when the API starts.

## Next phase

Add authentication and complete profile models, then implement Graph/BST services and connect the first React feature to the API. DSA structures will be integrated into actual service workflows, not used as a replacement for SQLite.
