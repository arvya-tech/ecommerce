from flask import Blueprint, request, jsonify, g
from app.middleware.auth_guard import require_role
from app.services.order_service import (
    create_order_checkout, verify_and_confirm_payment, update_order_status_by_admin
)
from app.database import SessionLocal
from app.models import Order

order_bp = Blueprint("orders", __name__)

@order_bp.route("/api/orders/create", methods=["POST"])
@require_role(["USER", "PARTNER", "SUPER_ADMIN"])
def create_order():
    user = g.current_user
    data = request.get_json() or {}
    
    items = data.get("items")
    shipping_info = data.get("shipping_info") or {}

    result, error = create_order_checkout(user, items, shipping_info)
    if error:
        return jsonify({"error": error}), 400
    
    return jsonify(result), 201

@order_bp.route("/api/orders/verify-payment", methods=["POST"])
def verify_payment():
    data = request.get_json() or {}
    rzp_order_id = data.get("razorpay_order_id")
    rzp_payment_id = data.get("razorpay_payment_id")
    rzp_signature = data.get("razorpay_signature")

    if not rzp_order_id or not rzp_payment_id or not rzp_signature:
        return jsonify({"error": "razorpay_order_id, razorpay_payment_id, and razorpay_signature are required."}), 400

    order_dict, error = verify_and_confirm_payment(rzp_order_id, rzp_payment_id, rzp_signature)
    if error:
        return jsonify({"error": error}), 400

    return jsonify({"order": order_dict, "message": "Payment verified and order confirmed successfully!"}), 200

@order_bp.route("/api/orders/user", methods=["GET"])
@require_role(["USER", "PARTNER", "SUPER_ADMIN"])
def get_user_orders():
    user = g.current_user
    db = SessionLocal()
    try:
        orders = db.query(Order).filter(Order.user_id == user.id).order_by(Order.created_at.desc()).all()
        return jsonify({"orders": [o.to_dict() for o in orders]}), 200
    finally:
        db.close()

@order_bp.route("/api/orders/admin", methods=["GET"])
@require_role(["SUPER_ADMIN"])
def get_all_admin_orders():
    db = SessionLocal()
    try:
        orders = db.query(Order).order_by(Order.created_at.desc()).all()
        return jsonify({"orders": [o.to_dict() for o in orders]}), 200
    finally:
        db.close()

@order_bp.route("/api/orders/<order_id>/status", methods=["PUT"])
@require_role(["SUPER_ADMIN"])
def update_order_status(order_id):
    user = g.current_user
    data = request.get_json() or {}
    new_status = data.get("status")
    description = data.get("description")

    if not new_status:
        return jsonify({"error": "Status is required."}), 400

    order_dict, error = update_order_status_by_admin(order_id, new_status, description, user)
    if error:
        return jsonify({"error": error}), 400

    return jsonify({"order": order_dict, "message": f"Order status updated to {new_status}!"}), 200
