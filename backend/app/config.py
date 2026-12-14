import os
import secrets

from dotenv import load_dotenv

load_dotenv()


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
    SQLALCHEMY_DATABASE_URI = os.environ.get("DATABASE_URL", "")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    FRONTEND_ORIGINS = [
        origin.strip()
        for origin in os.environ.get("FRONTEND_ORIGIN", "http://localhost:3000").split(",")
        if origin.strip()
    ]
    ADMIN_EMAIL = (os.environ.get("FLASK_ADMIN_EMAIL") or "").strip().lower()
    TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7
