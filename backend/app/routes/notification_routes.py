from flask import Blueprint, jsonify, g
from app.middleware.auth_guard import require_role
from app.database import SessionLocal
from app.models import Notification

notification_bp = Blueprint("notifications", __name__)

@notification_bp.route("/api/notifications", methods=["GET"])
@require_role(["USER", "PARTNER", "SUPER_ADMIN"])
def get_user_notifications():
    user = g.current_user
    db = SessionLocal()
    try:
        notifications = db.query(Notification).filter(
            Notification.user_id == user.id
        ).order_by(Notification.created_at.desc()).all()
        
        unread_count = len([n for n in notifications if not n.is_read])
        
        return jsonify({
            "notifications": [n.to_dict() for n in notifications],
            "unread_count": unread_count
        }), 200
    finally:
        db.close()

@notification_bp.route("/api/notifications/mark-read", methods=["POST"])
@require_role(["USER", "PARTNER", "SUPER_ADMIN"])
def mark_notifications_read():
    user = g.current_user
    db = SessionLocal()
    try:
        db.query(Notification).filter(
            Notification.user_id == user.id,
            Notification.is_read == False
        ).update({"is_read": True})
        db.commit()
        return jsonify({"message": "Notifications marked as read."}), 200
    finally:
        db.close()
