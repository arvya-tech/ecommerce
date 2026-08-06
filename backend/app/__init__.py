from flask import Flask, jsonify
from flask_cors import CORS
from app.config import Config
from app.routes.auth_routes import auth_bp
from app.routes.admin_routes import admin_bp
from app.routes.partner_routes import partner_bp
from app.routes.product_routes import product_bp
from app.routes.category_routes import category_bp
from app.routes.order_routes import order_bp
from app.routes.notification_routes import notification_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Enable CORS for Next.js frontend
    frontend_url = app.config.get("FRONTEND_URL")
    origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
    if frontend_url and frontend_url not in origins:
        origins.append(frontend_url)
    
    CORS(app, origins=origins, supports_credentials=True)

    # Register API Blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(partner_bp)
    app.register_blueprint(product_bp)
    app.register_blueprint(category_bp)
    app.register_blueprint(order_bp)
    app.register_blueprint(notification_bp)

    @app.route("/health", methods=["GET"])
    def health_check():
        return jsonify({
            "status": "healthy",
            "service": "Enterprise Multi-Tenant E-Commerce Backend",
            "database": "PostgreSQL (psycopg3)"
        }), 200

    return app
