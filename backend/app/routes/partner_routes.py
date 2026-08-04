from flask import Blueprint, jsonify, g
from app.middleware.auth_guard import require_role
from app.database import SessionLocal
from app.models import Partner, Product, OrderItem, Order

partner_bp = Blueprint("partner", __name__)

@partner_bp.route("/api/partner/dashboard", methods=["GET"])
@require_role(["PARTNER"])
def partner_dashboard():
    user = g.current_user
    db = SessionLocal()
    try:
        partner = db.query(Partner).filter(Partner.user_id == user.id).first()
        if not partner:
            return jsonify({"error": "Partner profile not found for user."}), 404

        products = db.query(Product).filter(Product.partner_id == partner.id).all()
        order_items = db.query(OrderItem).filter(OrderItem.partner_id == partner.id).all()
        
        total_revenue = sum([float(item.price) * item.quantity for item in order_items])
        unique_orders_count = len(set([item.order_id for item in order_items]))

        return jsonify({
            "partner": partner.to_dict(),
            "total_products": len(products),
            "total_orders": unique_orders_count,
            "total_revenue": total_revenue,
            "products": [p.to_dict() for p in products[:5]]
        }), 200
    finally:
        db.close()

@partner_bp.route("/api/partner/products", methods=["GET"])
@require_role(["PARTNER"])
def partner_products():
    user = g.current_user
    db = SessionLocal()
    try:
        partner = db.query(Partner).filter(Partner.user_id == user.id).first()
        if not partner:
            return jsonify({"products": []}), 200

        products = db.query(Product).filter(Product.partner_id == partner.id).order_by(Product.created_at.desc()).all()
        return jsonify({"products": [p.to_dict() for p in products]}), 200
    finally:
        db.close()

@partner_bp.route("/api/partner/orders", methods=["GET"])
@require_role(["PARTNER"])
def partner_orders():
    """List all customer orders containing products added by this partner"""
    user = g.current_user
    db = SessionLocal()
    try:
        partner = db.query(Partner).filter(Partner.user_id == user.id).first()
        if not partner:
            return jsonify({"orders": []}), 200

        # Find all order items sold by partner
        items = db.query(OrderItem).filter(OrderItem.partner_id == partner.id).all()
        order_ids = list(set([item.order_id for item in items]))

        orders = db.query(Order).filter(Order.id.in_(order_ids)).order_by(Order.created_at.desc()).all() if order_ids else []
        
        # Scoped order format showing customer details and items specifically belonging to partner
        result = []
        for order in orders:
            order_dict = order.to_dict()
            # Filter items in this order belonging to partner
            order_dict["partner_items"] = [
                i.to_dict() for i in order.items if i.partner_id == partner.id
            ]
            result.append(order_dict)

        return jsonify({"orders": result}), 200
    finally:
        db.close()
