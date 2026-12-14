from flask import Blueprint, current_app, g, jsonify, request

from ..extensions import db
from ..models import User
from ..services.auth_helpers import (
    hash_password,
    issue_access_token,
    require_auth,
    verify_password,
)

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.post("/register")
def register():
    body = request.get_json(silent=True) or {}
    name = str(body.get("name") or "").strip()
    email = str(body.get("email") or "").strip().lower()
    password = str(body.get("password") or "")

    if len(name) < 2 or "@" not in email or len(password) < 8:
        return (
            jsonify(
                {
                    "error": "Provide a valid name, email, and a password of at least 8 characters."
                }
            ),
            400,
        )

    existing = User.query.filter_by(email=email).first()
    if existing:
        return jsonify({"error": "An account with this email already exists."}), 409

    admin_email = (current_app.config.get("ADMIN_EMAIL") or "").lower()
    assigned_role = "admin" if admin_email and email == admin_email else "customer"

    user = User(
        name=name,
        email=email,
        password_hash=hash_password(password),
        role=assigned_role,
    )
    db.session.add(user)
    db.session.commit()

    token = issue_access_token(user)
    return jsonify({"user": user.to_dict(), "token": token}), 201


@auth_bp.post("/login")
def login():
    body = request.get_json(silent=True) or {}
    email = str(body.get("email") or "").strip().lower()
    password = str(body.get("password") or "")

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not verify_password(user.password_hash, password):
        return jsonify({"error": "Invalid email or password."}), 401

    token = issue_access_token(user)
    return jsonify({"user": user.to_dict(), "token": token}), 200


@auth_bp.get("/me")
@require_auth
def get_me():
    return jsonify({"user": g.current_user.to_dict()}), 200
