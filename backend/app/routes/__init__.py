from .admin import admin_bp
from .auth import auth_bp
from .orders import orders_bp
from .products import health_bp, products_bp

__all__ = ["health_bp", "products_bp", "orders_bp", "auth_bp", "admin_bp"]
