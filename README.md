# PeerPrep

PeerPrep is a peer-learning and campus placement preparation platform built for university students. It helps students find preparation partners, connect with peers, organise study circles, schedule mock interviews, and track their preparation progress.

## Features

- Student registration, login, and profile management
- Peer discovery and peer connections
- Persistent connection requests and accepted connections
- Mock interview scheduling, invitations, completion, and feedback
- Public and private study circles, membership requests, and study sessions
- Preparation goals, topics, skills, and activity history
- In-app notifications
- DSA integrations: student BST, interview B-Tree, interview decision tree, peer graph, and doubly linked activity list

## Technology

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Python, FastAPI, SQLAlchemy
- **Database:** SQLite
- **DSA:** Python implementations integrated into application workflows

## Project structure

```text
PeerPrep-Project/
├── frontend/              # React + Vite application
├── backend/
│   ├── app/
│   │   ├── auth/
│   │   ├── core/
│   │   ├── database/
│   │   ├── dsa/
│   │   ├── models/
│   │   └── routers/
│   ├── requirements.txt
│   └── .env.example
├── render.yaml            # Render deployment blueprint
└── .gitignore
```

## Run locally

### Backend

Use Python 3.11 or newer. From the project root:

**Windows PowerShell**
```powershell
cd backend
py -3 -m venv .venv
.venv\\Scripts\\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

**macOS / Linux**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

Backend API: http://127.0.0.1:8000  
Swagger documentation: http://127.0.0.1:8000/docs

### Frontend

In a second terminal, from the project root:

```bash
cd frontend
npm install
```

Create `frontend/.env` with:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Then run:

```bash
npm run dev
```

Frontend: http://localhost:5173

## Deploy on Render (free demo)

This repository includes `render.yaml` for a free Render deployment:

1. Push this project to a GitHub repository.
2. In Render, choose **New → Blueprint** and connect the repository.
3. Render will read `render.yaml` and create the FastAPI backend and React static site.
4. Wait for both services to finish deploying.
5. Open the `peerprep-frontend` URL to use the application.

The frontend obtains the backend host from the Blueprint configuration. The backend's allowed CORS origin is also configured from the frontend service.

### Important SQLite limitation on Render Free

Render Free web services use an ephemeral filesystem. The SQLite database created by this demo deployment can be reset when the backend restarts, redeploys, or spins down. This setup is intended for a professor demonstration, not long-term production use. Keep your local `backend/peerprep.db` backup safe. Do not upload the database, `.env` files, passwords, or secret keys to GitHub.

After deployment, register fresh demo accounts in the live application. Local accounts and data are not automatically copied to Render.

## Security and repository hygiene

- `.env` files are ignored by Git.
- `.env.example` contains placeholders only and is safe to commit.
- SQLite database files and backups are ignored by Git.
- Never commit `backend/.venv`, `frontend/node_modules`, or generated build output.
- Render generates a JWT secret through the Blueprint environment configuration.

## Current scope

PeerPrep is a demonstration project. Render Free's sleeping and ephemeral-storage behaviour may affect first-load time and data persistence. For production use with durable multi-user data, move the database to persistent storage and review deployment security, backups, and monitoring.
