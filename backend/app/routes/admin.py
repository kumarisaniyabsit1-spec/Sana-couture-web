from flask import Blueprint, jsonify, request

from ..extensions import db
from ..models import Category, Product, ProductImage
from ..services.auth_helpers import require_admin, require_auth
from .products import parse_non_negative_decimal

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin/products")


@admin_bp.get("")
@require_auth
@require_admin
def admin_list_products():
    rows = Product.query.order_by(Product.id.asc()).all()
    return jsonify({"products": [row.to_dict() for row in rows]}), 200


@admin_bp.post("")
@require_auth
@require_admin
def admin_create_product():
    body = request.get_json(silent=True) or {}

    sku = str(body.get("sku") or "").strip().upper()
    category_slug = str(body.get("categorySlug") or "").strip().lower()
    name = str(body.get("name") or "").strip()
    description = str(body.get("description") or "").strip()
    fabric = str(body.get("fabric") or "Pure Silk").strip()
    color_name = str(body.get("colorName") or "Ivory").strip()
    color_hex = str(body.get("colorHex") or "#FAF7F4").strip()
    parsed_price = parse_non_negative_decimal(str(body.get("price") or ""))

    try:
        stock_qty = int(body.get("stockQty", 10))
    except (TypeError, ValueError):
        stock_qty = -1

    raw_img = str(body.get("imageUrl") or "").strip()
    image_url = (
        raw_img
        if raw_img.startswith("/src/assets/images/") or raw_img.startswith("https://")
        else "/src/assets/images/formal_ivory_burgundy_1797180054747.jpg"
    )

    raw_sizes = body.get("sizes")
    sizes = (
        [str(s).strip().upper() for s in raw_sizes if str(s).strip()]
        if isinstance(raw_sizes, list) and len(raw_sizes) > 0
        else ["S", "M", "L"]
    )

    if (
        not sku
        or not name
        or not description
        or parsed_price is None
        or stock_qty < 0
    ):
        return (
            jsonify(
                {
                    "error": "Valid SKU, name, description, non-negative PKR price, and stock are required."
                }
            ),
            400,
        )

    cat = Category.query.filter_by(slug=category_slug).first()
    if not cat:
        return jsonify({"error": "Select a valid collection category."}), 400

    if Product.query.filter_by(sku=sku).first():
        return jsonify({"error": "A dress with this SKU already exists."}), 409

    created = Product(
        sku=sku,
        category_id=cat.id,
        name=name,
        description=description,
        fabric=fabric,
        color_name=color_name,
        color_hex=color_hex,
        sizes=sizes,
        price=parsed_price,
        image_url=image_url,
        stock_qty=stock_qty,
        is_active=True,
        is_featured=bool(body.get("isFeatured")),
    )
    db.session.add(created)
    db.session.flush()

    db.session.add(
        ProductImage(
            product_id=created.id,
            image_url=image_url,
            caption=created.name,
            sort_order=0,
        )
    )
    db.session.commit()
    return jsonify({"product": created.to_dict()}), 201


@admin_bp.patch("/<int:product_id>")
@require_auth
@require_admin
def admin_update_product(product_id: int):
    target = Product.query.get(product_id)
    if not target:
        return jsonify({"error": "Product not found."}), 404

    body = request.get_json(silent=True) or {}
    changed = False

    if "price" in body:
        parsed_price = parse_non_negative_decimal(str(body.get("price")))
        if parsed_price is None:
            return jsonify({"error": "Price must be a valid non-negative number."}), 400
        target.price = parsed_price
        changed = True

    if "stockQty" in body:
        try:
            qty = int(body.get("stockQty"))
        except (TypeError, ValueError):
            qty = -1
        if qty < 0:
            return (
                jsonify({"error": "Stock quantity must be a non-negative integer."}),
                400,
            )
        target.stock_qty = qty
        changed = True

    if isinstance(body.get("isActive"), bool):
        target.is_active = body["isActive"]
        changed = True

    if isinstance(body.get("isFeatured"), bool):
        target.is_featured = body["isFeatured"]
        changed = True

    if isinstance(body.get("name"), str) and body["name"].strip():
        target.name = body["name"].strip()
        changed = True

    if not changed:
        return jsonify({"error": "No valid update fields provided."}), 400

    db.session.commit()
    return jsonify({"product": target.to_dict()}), 200
