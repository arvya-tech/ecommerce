from flask import Blueprint, request, jsonify, g
from app.services.auth_service import register_customer, login_user, verify_login_otp, request_password_reset, confirm_password_reset
from app.services.invite_service import get_invitation_by_token, accept_partner_invitation
from app.middleware.auth_guard import get_current_user

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")
    full_name = data.get("full_name")
    phone = data.get("phone")

    if not email or not password or not full_name:
        return jsonify({"error": "Full name, email, and password are required"}), 400
    
    res, error = register_customer(email, password, full_name, phone)
    if error:
        return jsonify({"error": error}), 400

    return jsonify(res), 200

@auth_bp.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")
    device_token = data.get("device_token")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    auth_data, error = login_user(email, password, device_token)
    if error:
        return jsonify({"error": error}), 401
    
    return jsonify(auth_data), 200

@auth_bp.route("/api/auth/otp/verify", methods=["POST"])
def verify_otp():
    data = request.get_json() or {}
    email = data.get("email")
    code = data.get("code")
    
    if not email or not code:
        return jsonify({"error": "Email and verification code are required"}), 400

    auth_data, error = verify_login_otp(email, code)
    if error:
        return jsonify({"error": error}), 400
    
    return jsonify(auth_data), 200

@auth_bp.route("/api/auth/me", methods=["GET"])
def get_me():
    user = get_current_user()
    if not user:
        return jsonify({"authenticated": False}), 401
    
    user_dict = user.to_dict()
    try:
        if user.partner_profile:
            user_dict["partner_profile"] = user.partner_profile.to_dict()
    except Exception as e:
        print(f"[AUTH ME] partner_profile exception: {e}")

    return jsonify({"authenticated": True, "user": user_dict}), 200

@auth_bp.route("/api/auth/invitation/<token>", methods=["GET"])
def check_invitation(token):
    invite, error = get_invitation_by_token(token)
    if error:
        return jsonify({"error": error}), 404
    return jsonify({"invitation": invite}), 200

@auth_bp.route("/api/auth/accept-invite", methods=["POST"])
def accept_invite():
    data = request.get_json() or {}
    token = data.get("token")
    full_name = data.get("full_name")
    phone = data.get("phone")
    broker_code = data.get("broker_code")

    if not token or not full_name or not broker_code:
        return jsonify({"error": "Token, full_name, and broker_code are required."}), 400

    result, error = accept_partner_invitation(token, full_name, phone, broker_code)
    if error:
        return jsonify({"error": error}), 400

    return jsonify(result), 200

@auth_bp.route("/api/auth/forgot-password", methods=["POST"])
def forgot_password():
    data = request.get_json() or {}
    email = data.get("email")
    if not email:
        return jsonify({"error": "Email is required"}), 400
    
    result, error = request_password_reset(email)
    if error:
        return jsonify({"error": error}), 400
    return jsonify(result), 200

@auth_bp.route("/api/auth/reset-password", methods=["POST"])
def reset_password():
    data = request.get_json() or {}
    email = data.get("email")
    code = data.get("code")
    new_password = data.get("new_password")
    
    if not email or not code or not new_password:
        return jsonify({"error": "Email, verification code, and new password are required"}), 400
        
    result, error = confirm_password_reset(email, code, new_password)
    if error:
        return jsonify({"error": error}), 400
    return jsonify(result), 200
