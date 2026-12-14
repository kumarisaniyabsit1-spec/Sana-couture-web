from functools import wraps

from flask import current_app, g, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash

from ..models import User


def hash_password(raw_password: str) -> str:
    return generate_password_hash(raw_password, method="scrypt")


def verify_password(password_hash: str, raw_password: str) -> bool:
    return check_password_hash(password_hash, raw_password)


def issue_access_token(user: User) -> str:
    serializer = URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="sana-auth")
    return serializer.dumps({"sub": user.id, "role": user.role})


def decode_access_token(token: str) -> User | None:
    serializer = URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="sana-auth")
    max_age = current_app.config.get("TOKEN_MAX_AGE_SECONDS", 60 * 60 * 24 * 7)
    try:
        payload = serializer.loads(token, max_age=max_age)
    except (BadSignature, SignatureExpired):
        return None
    user_id = payload.get("sub")
    if not isinstance(user_id, int):
        return None
    return User.query.get(user_id)


def _extract_bearer_token() -> str | None:
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header[7:].strip()
    return token or None


def optional_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _extract_bearer_token()
        g.current_user = decode_access_token(token) if token else None
        return fn(*args, **kwargs)

    return wrapper


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _extract_bearer_token()
        user = decode_access_token(token) if token else None
        if not user:
            return jsonify({"error": "Authentication required."}), 401
        g.current_user = user
        return fn(*args, **kwargs)

    return wrapper


def require_admin(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = getattr(g, "current_user", None)
        if not user:
            return jsonify({"error": "Authentication required."}), 401
        if user.role != "admin":
            return jsonify({"error": "Atelier admin privileges required."}), 403
        return fn(*args, **kwargs)

    return wrapper
