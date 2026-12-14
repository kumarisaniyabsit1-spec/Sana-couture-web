# Sana Couture — Python Flask + PostgreSQL Backend

Standalone Python Flask REST API matching Section 9 & Section 11 of the Sana Couture PRD.

## Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Update `backend/.env` with your PostgreSQL connection string (`DATABASE_URL`), a random `SECRET_KEY`, and your React `FRONTEND_ORIGIN`.

## Database Migrations & Seeding

```bash
flask --app run.py db init
flask --app run.py db migrate -m "initial tables"
flask --app run.py db upgrade
flask --app run.py seed
```

## Run Server

```bash
python run.py
```

By default Flask serves `/api/*` endpoints on `http://127.0.0.1:5000`.
