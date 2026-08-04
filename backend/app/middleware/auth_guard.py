from functools import wraps
from flask import request, jsonify, g
import jwt
from sqlalchemy.orm import joinedload
from app.config import Config
from app.database import SessionLocal
from app.models import User, Partner

def get_current_user():
    """Extract and verify authenticated user from Authorization Bearer header or Session cookie"""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        return None

    token = auth_header.split(" ")[1]
    try:
        payload = jwt.decode(token, Config.SECRET_KEY, algorithms=["HS256"])
        user_id = payload.get("user_id")
        
        db = SessionLocal()
        try:
            user = db.query(User).options(joinedload(User.partner_profile)).filter(User.id == user_id).first()
            if user:
                db.expunge_all()
                return user
        finally:
            db.close()
    except Exception:
        pass
    return None

def require_role(roles):
    """
    Decorator to enforce Role-Based Access Control (RBAC).
    Usage: @require_role(['SUPER_ADMIN']) or @require_role(['PARTNER', 'SUPER_ADMIN'])
    """
    if isinstance(roles, str):
        roles = [roles]

    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            user = get_current_user()
            if not user:
                return jsonify({"error": "Unauthorized. Authentication token required."}), 401
            
            if user.role not in roles:
                return jsonify({
                    "error": f"Forbidden. Requires role: {', '.join(roles)}. Your role is: {user.role}"
                }), 403

            # Attach authenticated user to request context
            g.current_user = user
            return f(*args, **kwargs)
        return decorated_function
    return decorator
