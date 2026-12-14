from datetime import datetime, timezone
from decimal import Decimal
import secrets

from flask import Blueprint, g, jsonify, request

from ..extensions import db
from ..models import Order, OrderItem, Product
from ..services.auth_helpers import optional_auth, require_auth

orders_bp = Blueprint("orders", __name__, url_prefix="/api/orders")


@orders_bp.post("")
@optional_auth
def create_order():
    body = request.get_json(silent=True) or {}

    customer_name = str(body.get("customerName") or "").strip()
    email = str(body.get("email") or "").strip()
    phone = str(body.get("phone") or "").strip()
    address = str(body.get("address") or "").strip()
    city = str(body.get("city") or "").strip()
    payment_method = str(body.get("paymentMethod") or "Cash on Delivery").strip()
    delivery_method = str(
        body.get("deliveryMethod") or "Standard Couture Courier"
    ).strip()
    raw_items = body.get("items")

    if (
        len(customer_name) < 2
        or "@" not in email
        or len(phone) < 7
        or len(address) < 5
        or len(city) < 2
    ):
        return (
            jsonify(
                {
                    "error": "Please complete all customer contact and delivery address fields."
                }
            ),
            400,
        )

    if not isinstance(raw_items, list) or len(raw_items) == 0:
        return jsonify({"error": "Your shopping bag is empty."}), 400

    clean_items = []
    for raw in raw_items:
        if not isinstance(raw, dict):
            return jsonify({"error": "Invalid bag item format."}), 400
        try:
            product_id = int(raw.get("productId"))
            quantity = int(raw.get("quantity"))
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid bag item or quantity."}), 400

        selected_size = str(raw.get("selectedSize") or "M").strip().upper()
        if product_id <= 0 or quantity <= 0 or quantity > 20:
            return jsonify({"error": "Invalid bag item or quantity."}), 400

        clean_items.append(
            {
                "product_id": product_id,
                "selected_size": selected_size,
                "quantity": quantity,
            }
        )

    try:
        unique_ids = list({item["product_id"] for item in clean_items})
        locked_products = (
            Product.query.filter(
                Product.id.in_(unique_ids),
                Product.is_active.is_(True),
            )
            .with_for_update()
            .all()
        )
        product_map = {p.id: p for p in locked_products}

        qty_by_product: dict[int, int] = {}
        for item in clean_items:
            prod = product_map.get(item["product_id"])
            if not prod:
                db.session.rollback()
                return (
                    jsonify(
                        {"error": "One of the selected dresses is no longer available."}
                    ),
                    400,
                )
            if item["selected_size"] not in (prod.sizes or []):
                db.session.rollback()
                return (
                    jsonify(
                        {
                            "error": f"Please choose an available size for {prod.name}."
                        }
                    ),
                    400,
                )
            qty_by_product[prod.id] = qty_by_product.get(prod.id, 0) + item["quantity"]

        for prod_id, needed_qty in qty_by_product.items():
            prod = product_map[prod_id]
            if prod.stock_qty < needed_qty:
                db.session.rollback()
                return (
                    jsonify(
                        {"error": f"Insufficient atelier stock for {prod.name}."}
                    ),
                    409,
                )
            prod.stock_qty -= needed_qty

        subtotal = Decimal("0.00")
        order_items_rows = []
        for item in clean_items:
            prod = product_map[item["product_id"]]
            unit_price = Decimal(prod.price)
            subtotal += unit_price * item["quantity"]
            order_items_rows.append(
                OrderItem(
                    product_id=prod.id,
                    product_name_snapshot=prod.name,
                    unit_price_snapshot=unit_price,
                    selected_size=item["selected_size"],
                    quantity=item["quantity"],
                )
            )

        delivery_fee = (
            Decimal("0.00")
            if subtotal >= Decimal("15000.00") or "Standard" in delivery_method
            else Decimal("500.00")
        )
        grand_total = (subtotal + delivery_fee).quantize(Decimal("0.01"))
        ref = f"SC-{datetime.now(timezone.utc).year}-{10000 + secrets.randbelow(90000)}"

        current_user = getattr(g, "current_user", None)
        order = Order(
            order_reference=ref,
            user_id=current_user.id if current_user else None,
            customer_name=customer_name,
            email=email,
            phone=phone,
            address=address,
            city=city,
            payment_method=payment_method,
            delivery_method=delivery_method,
            status="Confirmed",
            total_amount=grand_total,
            items=order_items_rows,
        )

        db.session.add(order)
        db.session.commit()
        return jsonify({"order": order.to_dict(delivery_fee=float(delivery_fee))}), 201
    except Exception:
        db.session.rollback()
        return (
            jsonify(
                {"error": "Unable to place your order right now. Please try again."}
            ),
            500,
        )


@orders_bp.get("/my")
@require_auth
def list_my_orders():
    user = g.current_user
    rows = (
        Order.query.filter_by(user_id=user.id)
        .order_by(Order.created_at.desc())
        .all()
    )
    return jsonify({"orders": [row.to_dict() for row in rows]}), 200
