from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import CheckConstraint, Index, text
from sqlalchemy.dialects.postgresql import ARRAY

from .extensions import db


def utc_now():
    return datetime.now(timezone.utc)


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), nullable=False, unique=True, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(32), nullable=False, default="customer")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utc_now)

    orders = db.relationship("Order", back_populates="user", lazy="select")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
        }


class Category(db.Model):
    __tablename__ = "categories"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    slug = db.Column(db.String(100), nullable=False, unique=True)
    description = db.Column(db.Text, nullable=False)
    image_url = db.Column(db.Text, nullable=False)

    products = db.relationship("Product", back_populates="category", lazy="select")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "slug": self.slug,
            "description": self.description,
            "imageUrl": self.image_url,
        }


class Product(db.Model):
    __tablename__ = "products"
    __table_args__ = (
        CheckConstraint("price >= 0", name="products_price_non_negative"),
        CheckConstraint("stock_qty >= 0", name="products_stock_non_negative"),
        Index("products_category_id_idx", "category_id"),
        Index("products_price_idx", "price"),
        Index("products_is_active_idx", "is_active"),
    )

    id = db.Column(db.Integer, primary_key=True)
    sku = db.Column(db.String(64), nullable=False, unique=True)
    category_id = db.Column(
        db.Integer,
        db.ForeignKey("categories.id", ondelete="RESTRICT"),
        nullable=False,
    )
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    fabric = db.Column(db.String(120), nullable=False)
    color_name = db.Column(db.String(80), nullable=False)
    color_hex = db.Column(db.String(16), nullable=False)
    sizes = db.Column(
        ARRAY(db.Text),
        nullable=False,
        server_default=text("ARRAY['XS','S','M','L','XL']"),
    )
    price = db.Column(db.Numeric(10, 2), nullable=False)
    image_url = db.Column(db.Text, nullable=False)
    stock_qty = db.Column(db.Integer, nullable=False, default=10)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    is_featured = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utc_now)

    category = db.relationship("Category", back_populates="products")
    images = db.relationship(
        "ProductImage",
        back_populates="product",
        order_by="ProductImage.sort_order",
        cascade="all, delete-orphan",
    )
    order_items = db.relationship("OrderItem", back_populates="product")

    def to_dict(self, include_images=True):
        price_val = Decimal(self.price)
        imgs = (
            [img.to_dict() for img in self.images]
            if include_images and self.images
            else [
                {
                    "id": 0,
                    "imageUrl": self.image_url,
                    "caption": self.name,
                    "sortOrder": 0,
                }
            ]
        )
        return {
            "id": self.id,
            "sku": self.sku,
            "categoryId": self.category_id,
            "categoryName": self.category.name if self.category else "",
            "categorySlug": self.category.slug if self.category else "",
            "name": self.name,
            "description": self.description,
            "fabric": self.fabric,
            "colorName": self.color_name,
            "colorHex": self.color_hex,
            "sizes": list(self.sizes or []),
            "price": float(price_val),
            "priceFormatted": f"{price_val:.2f}",
            "imageUrl": self.image_url,
            "stockQty": self.stock_qty,
            "isActive": self.is_active,
            "isFeatured": self.is_featured,
            "images": imgs,
        }


class ProductImage(db.Model):
    __tablename__ = "product_images"

    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(
        db.Integer,
        db.ForeignKey("products.id", ondelete="CASCADE"),
        nullable=False,
    )
    image_url = db.Column(db.Text, nullable=False)
    caption = db.Column(db.String(200), nullable=False)
    sort_order = db.Column(db.Integer, nullable=False, default=0)

    product = db.relationship("Product", back_populates="images")

    def to_dict(self):
        return {
            "id": self.id,
            "imageUrl": self.image_url,
            "caption": self.caption,
            "sortOrder": self.sort_order,
        }


class Order(db.Model):
    __tablename__ = "orders"
    __table_args__ = (
        CheckConstraint("total_amount >= 0", name="orders_total_non_negative"),
    )

    id = db.Column(db.Integer, primary_key=True)
    order_reference = db.Column(db.String(64), nullable=False, unique=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    customer_name = db.Column(db.String(160), nullable=False)
    email = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(40), nullable=False)
    address = db.Column(db.Text, nullable=False)
    city = db.Column(db.String(100), nullable=False)
    payment_method = db.Column(
        db.String(80), nullable=False, default="Cash on Delivery"
    )
    delivery_method = db.Column(
        db.String(120), nullable=False, default="Standard Couture Courier"
    )
    status = db.Column(db.String(40), nullable=False, default="Confirmed")
    total_amount = db.Column(db.Numeric(10, 2), nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utc_now)

    user = db.relationship("User", back_populates="orders")
    items = db.relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan",
    )

    def to_dict(self, delivery_fee=0.0):
        return {
            "id": self.id,
            "orderReference": self.order_reference,
            "userId": self.user_id,
            "customerName": self.customer_name,
            "email": self.email,
            "phone": self.phone,
            "address": self.address,
            "city": self.city,
            "paymentMethod": self.payment_method,
            "deliveryMethod": self.delivery_method,
            "status": self.status,
            "totalAmount": float(Decimal(self.total_amount)),
            "deliveryFee": delivery_fee,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
            "items": [item.to_dict() for item in self.items],
        }


class OrderItem(db.Model):
    __tablename__ = "order_items"
    __table_args__ = (
        CheckConstraint("quantity > 0", name="order_items_qty_positive"),
        CheckConstraint("unit_price_snapshot >= 0", name="order_items_price_non_negative"),
    )

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(
        db.Integer,
        db.ForeignKey("orders.id", ondelete="CASCADE"),
        nullable=False,
    )
    product_id = db.Column(
        db.Integer,
        db.ForeignKey("products.id", ondelete="RESTRICT"),
        nullable=False,
    )
    product_name_snapshot = db.Column(db.String(200), nullable=False)
    unit_price_snapshot = db.Column(db.Numeric(10, 2), nullable=False)
    selected_size = db.Column(db.String(16), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)

    order = db.relationship("Order", back_populates="items")
    product = db.relationship("Product", back_populates="order_items")

    def to_dict(self):
        return {
            "id": self.id,
            "orderId": self.order_id,
            "productId": self.product_id,
            "productNameSnapshot": self.product_name_snapshot,
            "unitPriceSnapshot": float(Decimal(self.unit_price_snapshot)),
            "selectedSize": self.selected_size,
            "quantity": self.quantity,
        }
