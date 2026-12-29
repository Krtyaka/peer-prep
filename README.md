# PeerPrep

**A peer-learning and campus placement preparation platform for university students.**

PeerPrep brings individual placement preparation and collaborative learning into one application. Students can discover compatible peers, build preparation partnerships, organise study circles, schedule mock interviews, and monitor their preparation progress.

**Repository:** https://github.com/Krtyaka/peer-prep

---

## Table of Contents

- [PeerPrep](#peerprep)
  - [Table of Contents](#table-of-contents)
  - [Overview](#overview)
  - [Features](#features)
    - [1. Authentication and Student Profiles](#1-authentication-and-student-profiles)
    - [2. Find Peers and Connections](#2-find-peers-and-connections)
    - [3. Mock Interviews](#3-mock-interviews)
    - [4. Study Circles](#4-study-circles)
    - [5. Preparation and Progress Tracking](#5-preparation-and-progress-tracking)
    - [6. Notifications and Dashboard](#6-notifications-and-dashboard)
    - [7. Guided Interview Preparation](#7-guided-interview-preparation)
  - [Technology Stack](#technology-stack)
  - [System Architecture](#system-architecture)
  - [Data Structures and Algorithms](#data-structures-and-algorithms)
    - [How the structures are used](#how-the-structures-are-used)
  - [Project Structure](#project-structure)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [1. Clone the repository](#1-clone-the-repository)
    - [2. Set up the backend](#2-set-up-the-backend)
    - [3. Set up the frontend](#3-set-up-the-frontend)
    - [4. Build the frontend](#4-build-the-frontend)
  - [Environment Configuration](#environment-configuration)
    - [Backend: `backend/.env`](#backend-backendenv)
    - [Frontend: `frontend/.env`](#frontend-frontendenv)
  - [API Overview](#api-overview)
  - [Deployment](#deployment)
    - [SQLite on Render Free](#sqlite-on-render-free)
  - [Important Notes](#important-notes)
  - [Future Enhancements](#future-enhancements)
  - [Author](#author)

---

## Overview

Preparing for campus placements can be difficult when students have to manage learning goals, find suitable practice partners, coordinate mock interviews, and track their progress across separate tools. PeerPrep provides a shared platform for these activities.

The application supports two complementary ways of preparing:

- **Individual preparation:** maintain preparation topics, skills, goals, and activity history.
- **Collaborative preparation:** connect with peers, practise through mock interviews, and participate in study circles.

Peer recommendations are generated using a transparent, rule-based matching approach based on profile information. The matching system is not a machine-learning model.

## Features

### 1. Authentication and Student Profiles

- Student registration and login.
- Password hashing and token-based authentication.
- Profile creation and editing.
- Profile information includes academic details, strengths, learning interests, availability, and partner preferences.
- Authenticated profile and student-directory access.

### 2. Find Peers and Connections

- Discover students through the peer directory.
- Explore **Skill Exchange** matches based on complementary strengths and learning needs.
- Explore **Preparation Partner** matches based on shared preparation interests and goals.
- Matching considers relevant profile attributes such as skills, learning requirements, interests, and availability.
- Send, accept, reject, or cancel connection requests.
- View accepted connections and disconnect when required.
- Explore the accepted peer network using breadth-first search (BFS) and depth-first search (DFS).

### 3. Mock Interviews

- Schedule mock interviews with accepted connections.
- Select an interview title, category, date, time, and duration.
- Manage invitations through accept, decline, and cancel actions.
- Mark interviews as completed.
- Submit feedback and ratings.
- Supported preparation categories include DSA, technical subjects, development, aptitude, and HR.

Mock interviews are coordinated within PeerPrep. The current version does not provide built-in video conferencing.

### 4. Study Circles

- Create and manage study circles around a topic.
- Create public or private circles with a defined capacity.
- Join public circles, subject to availability.
- Request membership in private circles.
- Circle creators can approve or reject pending membership requests.
- Members can view circle sessions and participate in scheduled study activities.
- Create and complete study sessions.

### 5. Preparation and Progress Tracking

- Maintain preparation topics and skills.
- Record personal preparation activity.
- View an activity history.
- Track application-recorded activities such as relevant interviews and study-circle activity.
- Distinguish manually maintained preparation information from activities recorded by the application.

### 6. Notifications and Dashboard

- Dashboard overview of preparation and collaboration activity.
- In-app notifications for relevant connection, interview, and study-circle events.
- Mark individual notifications or all notifications as read.
- Quick access to key PeerPrep sections.

### 7. Guided Interview Preparation

- A binary decision-tree-based readiness pathway.
- Students answer guided questions and navigate the resulting preparation path.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, JavaScript |
| UI utilities | Lucide React, React Hot Toast |
| Backend | Python, FastAPI, Uvicorn |
| Data access | SQLAlchemy, Pydantic |
| Database | SQLite |
| Authentication | JWT access tokens, Argon2 password hashing |
| Core DSA | Custom Python implementations |
| Deployment | Render Blueprint (frontend and backend services) |

---

## System Architecture

PeerPrep follows a client-server architecture:

1. The **React frontend** provides the user interface and sends HTTP requests to the backend.
2. The **FastAPI backend** validates requests, applies authentication and business rules, and coordinates application operations.
3. **SQLAlchemy and SQLite** store persistent application records such as students, profiles, connections, interviews, study circles, preparation information, and notifications.
4. The **custom DSA modules** support selected application operations, including peer-network traversal, student lookup, interview indexing, activity traversal, and guided decision navigation.

The custom data structures complement the relational database; they do not replace SQLite as the persistent source of truth.

---

## Data Structures and Algorithms

A key technical component of PeerPrep is the implementation of data structures from scratch in Python and their integration into application features.

| Data structure | Implementation | Application in PeerPrep |
|---|---|---|
| Graph | `PeerGraph` | Represents accepted peer connections as an undirected network. Supports adding vertices and edges, retrieving neighbours, BFS, DFS, and degree lookup. |
| Binary Search Tree | `StudentBST` | Indexes student records by student ID. Supports insertion, search, deletion, in-order traversal, and construction from records. |
| B-Tree | `InterviewBTree` | Indexes mock-interview identifiers. Supports insertion, search, traversal, and splitting full child nodes during insertion. |
| Doubly Linked List | `DoublyLinkedActivityList` | Organises activity entries and supports appending and forward/backward traversal. |
| Binary Decision Tree | `InterviewReadinessTree` | Powers the guided interview-readiness pathway through question nodes and answer-based navigation. |

### How the structures are used

- **Graph:** only accepted peer connections are represented as graph edges. Pending requests are handled separately as connection-request records.
- **Student BST:** student records can be loaded into the tree and searched using their unique database identifiers.
- **Interview B-Tree:** interview IDs are inserted into the B-Tree, with node splitting used to maintain the tree's structure as it grows.
- **Doubly Linked List:** activity records can be traversed in both directions for activity-history processing.
- **Binary Decision Tree:** the readiness pathway presents a sequence of questions and follows the branch corresponding to the student's answer.

SQLite remains responsible for durable storage. The DSA implementations are application-level structures used for the operations described above.

---

## Project Structure

```text
PeerPrep-Project/
├── frontend/
│   ├── src/
│   │   ├── components/       # Shared and authentication components
│   │   ├── pages/            # Dashboard and feature pages
│   │   ├── services/         # Backend API communication
│   │   ├── data/             # Frontend data/configuration modules
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── auth/             # Authentication and access-token utilities
│   │   ├── core/             # Application configuration
│   │   ├── database/         # SQLAlchemy base and database session
│   │   ├── dsa/              # Custom data structure implementations
│   │   ├── models/           # SQLAlchemy database models
│   │   ├── routers/          # FastAPI route modules
│   │   ├── main.py           # FastAPI application entry point
│   │   └── notifications.py  # Notification helper functions
│   ├── .env.example
│   └── requirements.txt
│
├── render.yaml               # Render deployment configuration
└── .gitignore
```

---

## Getting Started

### Prerequisites

Install the following before running PeerPrep locally:

- Python 3.13 (the deployment configuration targets Python 3.13).
- Node.js and npm.
- Git (optional, for cloning the repository).

### 1. Clone the repository

```bash
git clone https://github.com/Krtyaka/peer-prep.git
cd peer-prep
```

### 2. Set up the backend

From the project root, create and activate a virtual environment.

**Windows PowerShell**

```powershell
cd backend
py -3.13 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

**macOS / Linux**

```bash
cd backend
python3.13 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
```

Open `backend/.env` and set a secure value for `JWT_SECRET`. Keep this file private and do not commit it.

Start the backend server from the `backend` directory:

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://127.0.0.1:8000`.

Interactive API documentation is available at:

- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

### 3. Set up the frontend

Open a second terminal at the project root:

```bash
cd frontend
npm install
```

Create a file named `frontend/.env` with the following value:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

### 4. Build the frontend

To create and preview a production frontend build:

```bash
cd frontend
npm run build
npm run preview
```

---

## Environment Configuration

### Backend: `backend/.env`

| Variable | Purpose | Example for local development |
|---|---|---|
| `APP_NAME` | Application/API name | `PeerPrep API` |
| `APP_ENV` | Runtime environment | `development` |
| `DATABASE_URL` | SQLAlchemy database connection URL | `sqlite:///./peerprep.db` |
| `FRONTEND_ORIGIN` | Allowed frontend origin for CORS | `http://localhost:5173` |
| `JWT_SECRET` | Secret used to sign access tokens | Use a long, random secret |
| `ACCESS_TOKEN_MINUTES` | Access-token lifetime in minutes | `60` |

### Frontend: `frontend/.env`

| Variable | Purpose | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the FastAPI backend | `http://127.0.0.1:8000` |

Do not place passwords, production secrets, or private credentials in committed files. The `.env.example` file is provided for configuration reference.

---

## API Overview

The backend exposes REST endpoints under the `/api` prefix. The main route groups are:

| Route group | Representative operations |
|---|---|
| `/api/health` | Check API/database health. |
| `/api/auth` | Register, log in, and retrieve the authenticated student. |
| `/api/profile` | Retrieve and update the current student's profile. |
| `/api/students` | Browse the student directory and retrieve student records. |
| `/api/connections` | Manage connection requests, accepted connections, and peer-network traversal. |
| `/api/interviews` | Schedule interviews, manage invitations, complete interviews, and submit feedback. |
| `/api/interviews/practice-path` | Retrieve and answer guided readiness-path questions. |
| `/api/study-circles` | Create and manage circles, membership requests, and study sessions. |
| `/api/preparation` | Retrieve and update preparation information and activity history. |
| `/api/notifications` | Retrieve notifications and mark them as read. |

For request and response schemas, authentication requirements, and complete endpoint details, run the backend and open `/docs`.

---

## Deployment

The repository includes a `render.yaml` Blueprint configuration for deploying the frontend and backend as separate Render services.

1. Push the repository to GitHub.
2. In Render, select **New → Blueprint** and connect the GitHub repository.
3. Allow Render to read `render.yaml` and create the backend and frontend services.
4. Wait for both services to finish deploying.
5. Open the frontend service URL.

The Blueprint configures the FastAPI service and React static site, including the frontend API base URL and backend health-check path.

### SQLite on Render Free

The free Render web-service filesystem is ephemeral. Because this project uses a SQLite database file, data in the hosted demo may be lost when the service restarts, redeploys, or spins down. The free deployment is suitable for demonstration and evaluation, but should not be treated as a production database setup. Keep a separate backup of any important local database data.

After deployment, create demo accounts on the hosted application. Local accounts and records are not automatically transferred to the deployed service.

---

## Important Notes

- The application requires the backend and frontend to be running for the complete local experience.
- Authenticated API requests use bearer access tokens.
- Peer matching is rule-based and uses profile information; it is not an AI/ML prediction system.
- Connection requests and accepted peer connections are different states. Only accepted connections form edges in the peer graph.
- Mock interviews are scheduled and managed in the application; video calls are not included in the current version.
- SQLite is the persistent data store in the current implementation. Custom DSA structures support selected application-level operations and are not a replacement for the database.
- Never commit `.env`, database files, access tokens, passwords, or secret keys.

## Future Enhancements

Potential future improvements include durable hosted database storage, real-time communication, integrated video interviews, richer peer-matching explanations, expanded progress analytics, and additional collaboration features.

---

## Author

**Krtyaka Ahuja**  
MCA, Department of Computer Science and Applications  
Panjab University
