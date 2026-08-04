from flask import Blueprint, request, jsonify, g
from app.middleware.auth_guard import require_role
from app.services.invite_service import create_partner_invitation
from app.database import SessionLocal
from app.models import Partner, Invitation, Order, Product, User

admin_bp = Blueprint("admin", __name__)

@admin_bp.route("/api/admin/invite-partner", methods=["POST"])
@require_role(["SUPER_ADMIN"])
def invite_partner():
    data = request.get_json() or {}
    email = data.get("email")
    company_name = data.get("company_name")

    if not email or not company_name:
        return jsonify({"error": "Email and company_name are required."}), 400

    result, error = create_partner_invitation(email, company_name)
    if error:
        return jsonify({"error": error}), 400

    return jsonify(result), 201

@admin_bp.route("/api/admin/partners", methods=["GET"])
@require_role(["SUPER_ADMIN"])
def list_partners():
    db = SessionLocal()
    try:
        partners = db.query(Partner).all()
        invitations = db.query(Invitation).all()
        
        return jsonify({
            "partners": [p.to_dict() for p in partners],
            "invitations": [i.to_dict() for i in invitations]
        }), 200
    finally:
        db.close()

@admin_bp.route("/api/admin/analytics", methods=["GET"])
@require_role(["SUPER_ADMIN"])
def get_analytics():
    db = SessionLocal()
    try:
        total_products = db.query(Product).count()
        total_partners = db.query(Partner).count()
        total_orders = db.query(Order).count()
        total_users = db.query(User).count()
        
        return jsonify({
            "total_products": total_products,
            "total_partners": total_partners,
            "total_orders": total_orders,
            "total_users": total_users
        }), 200
    finally:
        db.close()
