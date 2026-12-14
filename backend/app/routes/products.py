from decimal import Decimal, InvalidOperation

from flask import Blueprint, jsonify, request
from sqlalchemy import or_

from ..models import Category, Product

health_bp = Blueprint("health", __name__, url_prefix="/api")
products_bp = Blueprint("products", __name__, url_prefix="/api")


def parse_non_negative_decimal(raw_value: str) -> Decimal | None:
    try:
        cleaned = (raw_value or "").strip()
        if not cleaned:
            return None
        amount = Decimal(cleaned)
        if not amount.is_finite() or amount < Decimal("0"):
            return None
        return amount
    except (InvalidOperation, ValueError):
        return None


@health_bp.get("/health")
def health_check():
    return jsonify({"ok": True, "service": "sana-couture-flask-api"}), 200


@products_bp.get("/categories")
def list_categories():
    cats = Category.query.order_by(Category.id.asc()).all()
    return jsonify({"categories": [c.to_dict() for c in cats]}), 200


@products_bp.get("/products/budget")
def products_by_budget():
    budget = parse_non_negative_decimal(request.args.get("max", ""))
    if budget is None:
        return jsonify({"error": "Enter a valid non-negative budget in PKR."}), 400

    category_slug = (request.args.get("category") or "").strip().lower()
    query = Product.query.filter(
        Product.is_active.is_(True),
        Product.price <= budget,
    )

    if category_slug and category_slug != "all":
        cat = Category.query.filter_by(slug=category_slug).first()
        if not cat:
            return jsonify({"maxBudget": float(budget), "products": []}), 200
        query = query.filter(Product.category_id == cat.id)

    items = query.order_by(Product.price.asc(), Product.id.asc()).all()
    return jsonify({
        "maxBudget": float(budget),
        "products": [item.to_dict(include_images=False) for item in items],
    }), 200


@products_bp.get("/products")
def list_products():
    category_slug = (request.args.get("category") or "").strip().lower()
    raw_max = (request.args.get("max") or "").strip()
    size_filter = (request.args.get("size") or "").strip().upper()
    featured_only = request.args.get("featured") == "true"
    search_q = (request.args.get("q") or "").strip()

    query = Product.query.filter(Product.is_active.is_(True))

    if category_slug and category_slug != "all":
        cat = Category.query.filter_by(slug=category_slug).first()
        if not cat:
            return jsonify({"products": []}), 200
        query = query.filter(Product.category_id == cat.id)

    if raw_max:
        max_budget = parse_non_negative_decimal(raw_max)
        if max_budget is None:
            return jsonify({"error": "Invalid maximum price filter."}), 400
        query = query.filter(Product.price <= max_budget)

    if featured_only:
        query = query.filter(Product.is_featured.is_(True))

    if search_q:
        pattern = f"%{search_q}%"
        query = query.filter(
            or_(
                Product.name.ilike(pattern),
                Product.fabric.ilike(pattern),
                Product.color_name.ilike(pattern),
            )
        )

    rows = query.order_by(Product.id.asc()).all()
    if size_filter and size_filter != "ALL":
        rows = [r for r in rows if size_filter in (r.sizes or [])]

    return jsonify({"products": [item.to_dict() for item in rows]}), 200


@products_bp.get("/products/<id_or_sku>")
def get_product(id_or_sku: str):
    cleaned = id_or_sku.strip()
    target = None

    if cleaned.isdigit():
        target = Product.query.filter(
            Product.id == int(cleaned),
            Product.is_active.is_(True),
        ).first()
    else:
        target = Product.query.filter(
            Product.sku == cleaned.upper(),
            Product.is_active.is_(True),
        ).first()

    if not target:
        return jsonify({"error": "Dress not found."}), 404

    related = (
        Product.query.filter(
            Product.category_id == target.category_id,
            Product.is_active.is_(True),
            Product.id != target.id,
        )
        .order_by(Product.id.asc())
        .limit(4)
        .all()
    )

    return jsonify({
        "product": target.to_dict(),
        "related": [item.to_dict(include_images=False) for item in related],
    }), 200
