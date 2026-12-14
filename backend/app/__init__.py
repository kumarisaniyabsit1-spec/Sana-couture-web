from dotenv import load_dotenv
from flask import Flask

from .config import Config
from .extensions import cors, db, migrate
from .routes import admin_bp, auth_bp, health_bp, orders_bp, products_bp
from .seed import seed_catalog


def create_app(config_class=Config):
    load_dotenv()

    app = Flask(__name__)
    app.config.from_object(config_class)

    if not app.config.get("SQLALCHEMY_DATABASE_URI"):
        raise RuntimeError(
            "DATABASE_URL environment variable is required to start the Flask API."
        )

    db.init_app(app)
    migrate.init_app(app, db)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["FRONTEND_ORIGINS"]}},
        supports_credentials=True,
    )

    app.register_blueprint(health_bp)
    app.register_blueprint(products_bp)
    app.register_blueprint(orders_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)

    @app.cli.command("seed")
    def cli_seed():
        """Create tables if needed and seed the 24-dress Sana Couture catalog."""
        db.create_all()
        seed_catalog()
        print("Seeded Sana Couture PostgreSQL catalogue (4 collections, 24 dresses).")

    return app
