import os
import sys
import json
import uuid
from datetime import datetime

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.database import engine, Base, SessionLocal
from app.models import User, Partner, Category, Product, ProductImage, Order, OrderItem, UserRole

def restore_database():
    json_path = os.path.join(os.path.dirname(__file__), "database_export_blob.json")
    if not os.path.exists(json_path):
        print(f"Error: {json_path} not found!")
        return

    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    tables = data.get("tables", {})
    categories_data = tables.get("categories", [])
    products_data = tables.get("products", [])

    print(f"Loaded {len(categories_data)} categories, {len(products_data)} products from JSON.")

    print("Ensuring all database tables exist...")
    Base.metadata.create_all(bind=engine)
    print("Database schema created / verified successfully.")

    db = SessionLocal()
    try:
        # 1. Restore Categories with exact IDs or map to existing slugs
        print("Restoring Categories...")
        existing_cats_by_id = {c.id: c for c in db.query(Category).all()}
        existing_cats_by_slug = {c.slug: c for c in db.query(Category).all() if c.slug}
        cat_map = {}
        
        for c in categories_data:
            cat_id = c["id"]
            cat_slug = c.get("slug")
            cat_name = c.get("name")

            existing = existing_cats_by_id.get(cat_id) or existing_cats_by_slug.get(cat_slug)

            if not existing:
                cat = Category(id=cat_id, name=cat_name, slug=cat_slug)
                db.add(cat)
                existing_cats_by_id[cat_id] = cat
                if cat_slug:
                    existing_cats_by_slug[cat_slug] = cat
                valid_id = cat_id
            else:
                valid_id = existing.id

            cat_map[cat_id] = valid_id
            if cat_slug:
                cat_map[cat_slug] = valid_id
            if cat_name:
                cat_map[cat_name] = valid_id

        db.commit()
        print(f"Categories restored successfully. Map size: {len(cat_map)}")

        # 2. Pre-fetch existing Product and ProductImage IDs to avoid N+1 queries
        existing_prod_ids = set(r[0] for r in db.query(Product.id).all())
        existing_img_ids = set(r[0] for r in db.query(ProductImage.id).all())
        print(f"Found {len(existing_prod_ids)} existing products, {len(existing_img_ids)} existing images in DB.")

        prods_to_add = []
        imgs_to_add = []

        for p in products_data:
            prod_id = p["id"]
            if prod_id not in existing_prod_ids:
                orig_cat_id = p.get("category_id")
                cat_id = cat_map.get(orig_cat_id) or cat_map.get(p.get("category_name"))

                prod = Product(
                    id=prod_id,
                    title=p["title"],
                    description=p.get("description", ""),
                    price=float(p.get("price", 0)),
                    stock=int(p.get("stock", 10)),
                    category_id=cat_id,
                    attributes=p.get("attributes", {}),
                    is_active=p.get("is_active", True),
                    seller_type=p.get("seller_type", "SUPER_ADMIN"),
                    partner_id=p.get("partner_id")
                )
                prods_to_add.append(prod)
                existing_prod_ids.add(prod_id)

                for img in p.get("images", []):
                    img_id = img.get("id", str(uuid.uuid4()))
                    if img_id not in existing_img_ids:
                        product_img = ProductImage(
                            id=img_id,
                            product_id=prod_id,
                            image_url=img.get("image_url", ""),
                            is_primary=img.get("is_primary", True),
                            display_order=img.get("display_order", 0)
                        )
                        imgs_to_add.append(product_img)
                        existing_img_ids.add(img_id)

        print(f"Inserting {len(prods_to_add)} products and {len(imgs_to_add)} images in batch...")

        # Batch insert products in chunks of 50
        CHUNK_SIZE = 50
        for i in range(0, len(prods_to_add), CHUNK_SIZE):
            chunk = prods_to_add[i:i + CHUNK_SIZE]
            db.add_all(chunk)
            db.commit()
            print(f"Committed products batch {i + len(chunk)}/{len(prods_to_add)}")

        # Batch insert images in chunks of 100
        for i in range(0, len(imgs_to_add), CHUNK_SIZE * 2):
            chunk = imgs_to_add[i:i + (CHUNK_SIZE * 2)]
            db.add_all(chunk)
            db.commit()
            print(f"Committed images batch {i + len(chunk)}/{len(imgs_to_add)}")

        total_in_db = db.query(Product).count()
        print(f"SUCCESS! TOTAL PRODUCTS IN DATABASE NOW: {total_in_db}")

    except Exception as e:
        db.rollback()
        print(f"Error during restore: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    restore_database()
