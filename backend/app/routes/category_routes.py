from flask import Blueprint, request, jsonify
from app.database import SessionLocal
from app.models.category import Category
import uuid

category_bp = Blueprint("categories", __name__, url_prefix="/api/v1/categories")

@category_bp.route("", methods=["GET"])
def get_categories():
    db = SessionLocal()
    try:
        categories = db.query(Category).all()
        return jsonify([c.to_dict() for c in categories]), 200
    finally:
        db.close()

@category_bp.route("", methods=["POST"])
def create_category():
    data = request.json
    if not data or not data.get("name") or not data.get("slug"):
        return jsonify({"message": "Name and slug are required"}), 400
        
    db = SessionLocal()
    try:
        # Check if slug exists
        existing = db.query(Category).filter(Category.slug == data["slug"]).first()
        if existing:
            return jsonify({"message": "Category with this slug already exists"}), 400
            
        new_cat = Category(
            id=str(uuid.uuid4()),
            name=data["name"],
            slug=data["slug"],
            parent_id=data.get("parent_id")
        )
        db.add(new_cat)
        db.commit()
        db.refresh(new_cat)
        return jsonify(new_cat.to_dict()), 201
    except Exception as e:
        db.rollback()
        return jsonify({"message": str(e)}), 500
    finally:
        db.close()
