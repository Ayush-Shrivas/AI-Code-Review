# AI Code Review SaaS Platform

AI-powered code review platform built with:

- FastAPI backend
- Next.js frontend
- MySQL database
- Redis + Celery for background jobs
- OpenAI for structured AI review generation
- GitHub webhook integration for pull request reviews

## Project Structure

```text
ai-code-review/
├── apps/
│   ├── backend/      # FastAPI API, AI layer, services, workers
│   └── frontend/     # Next.js frontend
├── packages/
│   └── shared/       # Shared TypeScript contracts
├── services/
│   └── github-app/   # GitHub App notes/assets
├── infra/
│   ├── docker/       # Docker Compose
│   ├── github/       # CI references
│   └── scripts/      # Setup helpers
└── README.md
```

## Clone From Git

If you are pulling this project from Git, run:

```cmd
git clone <your-repository-url>
cd /d ai-code-review
```

If the folder already exists and you want the latest code:

```cmd
git pull
```

## Prerequisites

Install these before running locally:

- Node.js 22+
- npm
- Python 3.12+
- MySQL 8+
- Redis 7+

## Local Configuration

### 1. Create environment files

From project root:

```cmd
copy apps\backend\.env.example apps\backend\.env
copy apps\frontend\.env.example apps\frontend\.env.local
```

### 2. Backend database settings

Current backend is configured for:

- MySQL user: `root`
- MySQL password: `root1234`
- Database: `ai_code_review`

Default backend connection:

```env
DATABASE_URL=mysql+aiomysql://root:root1234@localhost:3306/ai_code_review?charset=utf8mb4
REDIS_URL=redis://localhost:6379/0
```

### 3. Create MySQL database

Run this in MySQL:

```sql
CREATE DATABASE IF NOT EXISTS ai_code_review
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

You can also use:

- `infra/scripts/create_mysql_database.sql`

## Install Dependencies

### Frontend

```cmd
cd /d "E:\Projects\AI Code Review\ai-code-review"
npm install
```

### Backend

```cmd
cd /d "E:\Projects\AI Code Review\ai-code-review\apps\backend"
python -m venv .venv
.venv\Scripts\activate
pip install --upgrade pip
pip install -r requirements.txt
```

## How To Run Locally

Run the project in separate terminals.

### 1. Start Redis

If Redis is installed locally:

```cmd
redis-server
```

If Redis is not installed locally but Docker is available:

```cmd
docker run -d --name ai-code-review-redis -p 6379:6379 redis:7-alpine
```

### 2. Start Backend API

```cmd
cd /d "E:\Projects\AI Code Review\ai-code-review\apps\backend"
.venv\Scripts\activate
uvicorn app.main:app --reload
```

### 3. Start Celery Worker

Open a new terminal:

```cmd
cd /d "E:\Projects\AI Code Review\ai-code-review\apps\backend"
.venv\Scripts\activate
celery -A app.workers.queue.celery_app worker --loglevel=INFO -Q reviews
```

### 4. Start Frontend

Open another terminal:

```cmd
cd /d "E:\Projects\AI Code Review\ai-code-review"
npm run dev:frontend
```

## Application URLs

After startup:

- Frontend: `http://localhost:3000`
- Backend docs: `http://127.0.0.1:8000/api/v1/docs`
- Backend health: `http://127.0.0.1:8000/health`

## How To Run With Docker

If you want to run the full stack with Docker:

```cmd
cd /d "E:\Projects\AI Code Review\ai-code-review"
docker compose -f infra\docker\docker-compose.yml up --build
```

## Main Run Order

Use this order for local development:

1. MySQL
2. Redis
3. Backend API
4. Celery worker
5. Frontend

## Useful Commands

### Reinstall frontend dependencies

```cmd
cd /d "E:\Projects\AI Code Review\ai-code-review"
npm install
```

### Reinstall backend dependencies

```cmd
cd /d "E:\Projects\AI Code Review\ai-code-review\apps\backend"
.venv\Scripts\activate
pip install -r requirements.txt
```

### Pull latest code

```cmd
git pull
```

## Notes

- MySQL must be running before backend startup
- Redis must be running before Celery worker startup
- OpenAI reviews require `OPENAI_API_KEY` in `apps/backend/.env`
- GitHub PR automation requires GitHub App credentials in `apps/backend/.env`
