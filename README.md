# AI Code Review SaaS Platform

An AI-powered code review platform built to analyze source code and GitHub pull requests using static analysis, structured LLM review generation, asynchronous job processing, and a modern web interface.

## Overview

This project provides:

- `FastAPI` backend APIs
- `Next.js` frontend application
- `MySQL` for persistence
- `Redis` and `Celery` for background processing
- `OpenAI` for structured AI review generation
- `GitHub webhook` integration for pull request automation

## Repository

GitHub repository:

```text
https://github.com/Ayush-Shrivas/AI-Code-Review.git
```

## Project Structure

```text
ai-code-review/
├── apps/
│   ├── backend/                # FastAPI API, services, AI layer, workers
│   └── frontend/               # Next.js frontend
├── packages/
│   └── shared/                 # Shared TypeScript contracts
├── services/
│   └── github-app/             # GitHub App notes and assets
├── infra/
│   ├── docker/                 # Docker Compose configuration
│   ├── github/                 # CI/CD references
│   └── scripts/                # Setup and bootstrap scripts
├── .github/
│   └── workflows/              # GitHub Actions workflows
├── package.json                # Workspace configuration
└── README.md
```

## Clone the Repository

```bash
git clone https://github.com/Ayush-Shrivas/AI-Code-Review.git
cd AI-Code-Review
```

If you already have the repository locally and want the latest changes:

```bash
git pull origin main
```

## Prerequisites

Install the following tools before running the project locally:

- Node.js 22+
- npm
- Python 3.12+
- MySQL 8+
- Redis 7+

Optional:

- Docker Desktop

## Environment Setup

Create local environment files from the provided templates:

```bash
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env.local
```

On Windows Command Prompt:

```cmd
copy apps\backend\.env.example apps\backend\.env
copy apps\frontend\.env.example apps\frontend\.env.local
```

## Database Configuration

The backend is currently configured for the following MySQL setup:

- username: `root`
- password: `root1234`
- database: `ai_code_review`

Default backend connection:

```env
DATABASE_URL=mysql+aiomysql://root:root1234@localhost:3306/ai_code_review?charset=utf8mb4
REDIS_URL=redis://localhost:6379/0
```

## Create the MySQL Database

Run the following SQL in MySQL:

```sql
CREATE DATABASE IF NOT EXISTS ai_code_review
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

You can also use:

```text
infra/scripts/create_mysql_database.sql
```

## Install Dependencies

### Frontend

From the repository root:

```bash
npm install
```

### Backend

```bash
cd apps/backend
python -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

On Windows Command Prompt:

```cmd
cd apps\backend
python -m venv .venv
.venv\Scripts\activate
pip install --upgrade pip
pip install -r requirements.txt
```

## Run the Project Locally

Run the application in separate terminals.

### 1. Start Redis

If Redis is installed locally:

```bash
redis-server
```

If Redis is not installed locally but Docker is available:

```bash
docker run -d --name ai-code-review-redis -p 6379:6379 redis:7-alpine
```

### 2. Start the Backend API

```bash
cd apps/backend
source .venv/bin/activate
uvicorn app.main:app --reload
```

On Windows Command Prompt:

```cmd
cd apps\backend
.venv\Scripts\activate
uvicorn app.main:app --reload
```

### 3. Start the Celery Worker

Open a new terminal:

```bash
cd apps/backend
source .venv/bin/activate
celery -A app.workers.queue.celery_app worker --loglevel=INFO -Q reviews
```

On Windows Command Prompt:

```cmd
cd apps\backend
.venv\Scripts\activate
celery -A app.workers.queue.celery_app worker --loglevel=INFO -Q reviews
```

### 4. Start the Frontend

Open another terminal from the repository root:

```bash
npm run dev:frontend
```

## Application URLs

After the services are running:

- Frontend: `http://localhost:3000`
- Backend API docs: `http://127.0.0.1:8000/api/v1/docs`
- Backend health endpoint: `http://127.0.0.1:8000/health`

## Run With Docker

To run the full stack with Docker:

```bash
docker compose -f infra/docker/docker-compose.yml up --build
```

## Recommended Startup Order

For local development, start services in this order:

1. MySQL
2. Redis
3. Backend API
4. Celery worker
5. Frontend

## Useful Commands

### Install frontend dependencies

```bash
npm install
```

### Install backend dependencies

```bash
cd apps/backend
source .venv/bin/activate
pip install -r requirements.txt
```

### Pull latest code

```bash
git pull origin main
```

## Notes

- MySQL must be running before backend startup
- Redis must be running before Celery worker startup
- real AI reviews require `OPENAI_API_KEY` in `apps/backend/.env`
- GitHub PR automation requires GitHub App credentials in `apps/backend/.env`
- repository-relative commands are used intentionally so the README is suitable for GitHub and public sharing
