from flask import Blueprint, request, jsonify, g
from app.services.product_service import (
    get_public_products, create_product, update_product, delete_product
)
from app.middleware.auth_guard import require_role
from app.database import SessionLocal
from app.models import Product

product_bp = Blueprint("products", __name__)

@product_bp.route("/api/products", methods=["GET"])
def list_products():
    category_id = request.args.get("category_id")
    search = request.args.get("search")
    seller_type = request.args.get("seller_type")
    
    products = get_public_products(category_id=category_id, search=search, seller_type=seller_type)
    return jsonify({"products": products}), 200

@product_bp.route("/api/products/<product_id>", methods=["GET"])
def get_product_details(product_id):
    db = SessionLocal()
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            return jsonify({"error": "Product not found"}), 404
        return jsonify({"product": product.to_dict()}), 200
    finally:
        db.close()

@product_bp.route("/api/products", methods=["POST"])
@require_role(["SUPER_ADMIN", "PARTNER"])
def add_new_product():
    user = g.current_user
    
    if request.content_type and "multipart/form-data" in request.content_type.lower():
        data = request.form.to_dict()
        files = request.files.getlist("images")
    else:
        data = request.get_json() or {}
        files = []
    
    title = data.get("title")
    price = data.get("price")
    if not title or price is None:
        return jsonify({"error": "Title and price are required."}), 400

    import json
    attributes = {}
    if data.get("attributes"):
        try:
            attributes = json.loads(data["attributes"]) if isinstance(data["attributes"], str) else data["attributes"]
        except:
            pass

    product, error = create_product(
        user=user,
        title=title,
        description=data.get("description"),
        price=price,
        stock=data.get("stock", 100),
        category_id=data.get("category_id"),
        attributes=attributes,
        files=files,
        data=data
    )
    if error:
        return jsonify({"error": error}), 400
    
    return jsonify({"product": product, "message": "Product created successfully!"}), 201

@product_bp.route("/api/products/<product_id>", methods=["PUT"])
@require_role(["SUPER_ADMIN", "PARTNER"])
def edit_product(product_id):
    user = g.current_user
    
    if request.content_type and "multipart/form-data" in request.content_type.lower():
        data = request.form.to_dict()
        files = request.files.getlist("images")
    else:
        data = request.get_json() or {}
        files = []

    import json
    if data.get("attributes") and isinstance(data["attributes"], str):
        try:
            data["attributes"] = json.loads(data["attributes"])
        except:
            pass

    product, error = update_product(user, product_id, data, files)
    if error:
        return jsonify({"error": error}), 400
    return jsonify({"product": product, "message": "Product updated successfully!"}), 200

@product_bp.route("/api/products/<product_id>", methods=["DELETE"])
@require_role(["SUPER_ADMIN", "PARTNER"])
def remove_product(product_id):
    user = g.current_user
    success, error = delete_product(user, product_id)
    if error:
        return jsonify({"error": error}), 400
    return jsonify({"message": "Product deleted successfully!"}), 200

from app.models import ProductVariant

@product_bp.route("/api/products/<product_id>/variants", methods=["POST"])
@require_role(["SUPER_ADMIN", "PARTNER"])
def add_product_variant(product_id):
    user = g.current_user
    data = request.get_json() or {}
    
    sku = data.get("sku")
    if not sku:
        return jsonify({"error": "SKU is required."}), 400

    db = SessionLocal()
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            return jsonify({"error": "Product not found"}), 404

        # Permission check
        if user.role == "PARTNER" and product.seller_type == "PARTNER":
            from app.models import Partner
            partner = db.query(Partner).filter(Partner.user_id == user.id).first()
            if not partner or product.partner_id != partner.id:
                return jsonify({"error": "Forbidden"}), 403

        variant = ProductVariant(
            product_id=product.id,
            sku=sku,
            price=data.get("price"),
            stock=data.get("stock", 0),
            attributes=data.get("attributes", {})
        )
        db.add(variant)
        db.commit()
        db.refresh(variant)
        return jsonify({"variant": variant.to_dict(), "message": "Variant added successfully!"}), 201
    except Exception as e:
        db.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        db.close()

@product_bp.route("/api/products/<product_id>/variants/<variant_id>", methods=["DELETE"])
@require_role(["SUPER_ADMIN", "PARTNER"])
def remove_product_variant(product_id, variant_id):
    user = g.current_user
    db = SessionLocal()
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            return jsonify({"error": "Product not found"}), 404

        if user.role == "PARTNER" and product.seller_type == "PARTNER":
            from app.models import Partner
            partner = db.query(Partner).filter(Partner.user_id == user.id).first()
            if not partner or product.partner_id != partner.id:
                return jsonify({"error": "Forbidden"}), 403

        variant = db.query(ProductVariant).filter(ProductVariant.id == variant_id, ProductVariant.product_id == product_id).first()
        if not variant:
            return jsonify({"error": "Variant not found"}), 404

        db.delete(variant)
        db.commit()
        return jsonify({"message": "Variant deleted successfully!"}), 200
    finally:
        db.close()
