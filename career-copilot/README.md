# AI-First Career & Skill Copilot

A full-stack placement assistant for students — Resume-JD Analyzer, Application Pipeline Tracker, and Skill Gap Analyzer.

## Stack
- **Frontend**: React 18 + TypeScript + Material-UI + Vite
- **Backend**: Node.js + Express + TypeScript + JWT Auth
- **Database**: PostgreSQL (via pg / Prisma)
- **AI/ML**: OpenAI API (GPT-4o) for NLP resume analysis
- **DevOps**: Docker + Docker Compose

## Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- OpenAI API key

### Run with Docker (recommended)
```bash
cp .env.example .env        # fill in your keys
docker-compose up --build
```
Frontend → http://localhost:5173  
Backend  → http://localhost:4000  

### Run manually
```bash
# Backend
cd backend && npm install && npm run dev

# Frontend (new terminal)
cd frontend && npm install && npm run dev
```

## Project Structure
```
career-copilot/
├── frontend/          React + TypeScript + MUI
│   └── src/
│       ├── components/   Reusable UI components
│       ├── pages/        Route-level pages
│       ├── services/     API client functions
│       ├── hooks/        Custom React hooks
│       ├── context/      Auth context
│       └── types/        Shared TypeScript types
├── backend/           Express + TypeScript
│   └── src/
│       ├── routes/       REST API routes
│       ├── middleware/   Auth, error handling
│       ├── services/     Business logic + OpenAI
│       ├── models/       DB query functions
│       └── types/        Shared types
├── docker-compose.yml
└── .env.example
```

## API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

### Resume Analyzer
- `POST /api/resume/analyze` — Upload resume + JD, get match score & keywords

### Pipeline
- `GET  /api/pipeline` — Get all applications
- `POST /api/pipeline` — Add application
- `PUT  /api/pipeline/:id` — Update stage / fields
- `DELETE /api/pipeline/:id`

### Skills
- `GET  /api/skills/roles` — List supported roles
- `POST /api/skills/analyze` — Analyze skill gap for a role
