import uuid
from sqlalchemy.orm import Session, joinedload, selectinload
from app.database import SessionLocal
from app.models import Product, Partner, UserRole, ProductImage
from app.services.storage_service import storage_service

def get_public_products(category_id=None, search=None, seller_type=None):
    """Retrieve catalog products with optional category, search, or seller filter"""
    db = SessionLocal()
    try:
        # Resolve all N+1 query latency issues by batch loading relationships
        query = db.query(Product).options(
            selectinload(Product.images),
            selectinload(Product.variants),
            joinedload(Product.category_rel),
            joinedload(Product.partner)
        ).filter(Product.is_active == True)
        if category_id and category_id != "All":
            query = query.filter(Product.category_id == category_id)
        if search:
            query = query.filter(Product.title.ilike(f"%{search}%"))
        if seller_type:
            query = query.filter(Product.seller_type == seller_type)

        products = query.order_by(Product.created_at.desc()).all()
        return [p.to_dict() for p in products]
    finally:
        db.close()

def create_product(user, title, description, price, stock, category_id, attributes, files, data=None):
    """Create a new product with correct seller_type and partner_id scoping"""
    db = SessionLocal()
    try:
        partner_id = None
        if user.role == UserRole.PARTNER.value:
            partner = db.query(Partner).filter(Partner.user_id == user.id).first()
            if not partner:
                return None, "Partner profile not found for logged in user."
            seller_type = "PARTNER"
            partner_id = partner.id
        elif user.role == UserRole.SUPER_ADMIN.value:
            seller_type = "SUPER_ADMIN"
        else:
            return None, "Only Super Admins and Partners can create products."

        product = Product(
            id=str(uuid.uuid4()),
            title=title,
            description=description,
            price=price,
            stock=stock or 100,
            category_id=category_id,
            attributes=attributes or {},
            seller_type=seller_type,
            partner_id=partner_id
        )
        db.add(product)
        
        # Handle Images (File Uploads OR Image URL String)
        if files:
            for idx, file in enumerate(files):
                if file.filename:
                    try:
                        url = storage_service.save_product_image(file)
                        img = ProductImage(
                            product_id=product.id,
                            image_url=url,
                            is_primary=(idx == 0),
                            display_order=idx
                        )
                        db.add(img)
                    except ValueError as e:
                        return None, f"Image upload failed: {e}"
        elif data and (data.get("image_url") or data.get("image")):
            img_url = data.get("image_url") or data.get("image")
            img = ProductImage(
                product_id=product.id,
                image_url=img_url,
                is_primary=True,
                display_order=0
            )
            db.add(img)

        db.commit()
        db.refresh(product)

        return product.to_dict(), None
    finally:
        db.close()

def update_product(user, product_id, data, files):
    """Update existing product with ownership/role permission check"""
    db = SessionLocal()
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            return None, "Product not found."

        # Permission check: Super Admin can update anything, Partner can update own product
        if user.role == UserRole.PARTNER.value:
            partner = db.query(Partner).filter(Partner.user_id == user.id).first()
            if not partner or product.partner_id != partner.id:
                return None, "Forbidden. You can only update products owned by your partner account."

        if "title" in data: product.title = data["title"]
        if "description" in data: product.description = data["description"]
        if "price" in data: product.price = data["price"]
        if "stock" in data: product.stock = data["stock"]
        if "category_id" in data: product.category_id = data["category_id"]
        if "attributes" in data: product.attributes = data["attributes"]
        if "is_active" in data:
             product.is_active = str(data["is_active"]).lower() in ('true', '1', 't') if isinstance(data["is_active"], str) else bool(data["is_active"])

        if files:
            # Optionally delete old images or just append. For simplicity, we add new ones.
            current_images_count = db.query(ProductImage).filter(ProductImage.product_id == product.id).count()
            for idx, file in enumerate(files):
                if file.filename:
                    try:
                        url = storage_service.save_product_image(file)
                        img = ProductImage(
                            product_id=product.id,
                            image_url=url,
                            is_primary=(current_images_count == 0 and idx == 0),
                            display_order=current_images_count + idx
                        )
                        db.add(img)
                    except ValueError as e:
                        # Log or handle
                        pass

        db.commit()
        db.refresh(product)
        return product.to_dict(), None
    finally:
        db.close()

def delete_product(user, product_id):
    """Delete product with ownership/role permission check"""
    db = SessionLocal()
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            return None, "Product not found."

        if user.role == UserRole.PARTNER.value:
            partner = db.query(Partner).filter(Partner.user_id == user.id).first()
            if not partner or product.partner_id != partner.id:
                return None, "Forbidden. You can only delete products owned by your partner account."

        # Delete physical images
        import os
        from app.services.storage_service import UPLOAD_DIR
        for img in product.images:
            if img.image_url.startswith("/static/uploads/products/"):
                filename = img.image_url.split("/")[-1]
                filepath = os.path.join(UPLOAD_DIR, filename)
                if os.path.exists(filepath):
                    try:
                        os.remove(filepath)
                    except:
                        pass

        # ProductImage cascade deletion is handled via SQLAlchemy relationship cascade="all, delete-orphan"
        db.delete(product)
        db.commit()
        return True, None
    finally:
        db.close()
