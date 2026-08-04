import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.database import engine, Base, SessionLocal
from app.models import User, Partner, Product, UserRole, Order, OrderItem, OrderTrackingLog, OrderStatus, PaymentStatus, Category, ProductImage
import uuid

def init_db():
    print("Connecting to PostgreSQL and creating tables...")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.")

    db = SessionLocal()
    try:
        # Check if Super Admin exists
        admin = db.query(User).filter(User.role == UserRole.SUPER_ADMIN.value).first()
        if not admin:
            admin = User(
                id=str(uuid.uuid4()),
                email="admin@ecommerce.com",
                full_name="Super Admin Manager",
                role=UserRole.SUPER_ADMIN.value,
                supertokens_id="super_admin_supertokens_123"
            )
            db.add(admin)
            db.commit()
            db.refresh(admin)
            print(f"Created Super Admin: {admin.email}")

        # Check if Sample Partner exists
        partner_user = db.query(User).filter(User.email == "broker1@partner.com").first()
        if not partner_user:
            partner_user = User(
                id=str(uuid.uuid4()),
                email="broker1@partner.com",
                full_name="Apex Logistics Broker",
                role=UserRole.PARTNER.value,
                supertokens_id="partner_supertokens_456"
            )
            db.add(partner_user)
            db.commit()

            partner_profile = Partner(
                id=str(uuid.uuid4()),
                user_id=partner_user.id,
                company_name="Apex Global Traders",
                broker_code="APEX-BRK-001",
                phone="+1 800 555 0199",
                status="ACTIVE"
            )
            db.add(partner_profile)
            db.commit()
            print(f"Created Sample Partner: {partner_profile.company_name}")
        else:
            partner_profile = db.query(Partner).filter(Partner.user_id == partner_user.id).first()

        # Seed Categories
        electronics_cat = db.query(Category).filter(Category.slug == "electronics").first()
        if not electronics_cat:
            electronics_cat = Category(name="Electronics", slug="electronics")
            audio_cat = Category(name="Audio", slug="audio")
            furniture_cat = Category(name="Furniture", slug="furniture")
            db.add_all([electronics_cat, audio_cat, furniture_cat])
            db.commit()

        clothing_cat = db.query(Category).filter(Category.slug == "clothing").first()
        if not clothing_cat:
            clothing_cat = Category(name="Clothing", slug="clothing")
            db.add(clothing_cat)
            db.commit()

        # Seed Sample Products if empty
        if db.query(Product).count() == 0:
            products = [
                Product(
                    title="Enterprise Quantum Laptop Pro",
                    description="High-performance workstation laptop for enterprise power users.",
                    price=1499.99,
                    stock=50,
                    category_id=electronics_cat.id,
                    attributes={"brand": "Quantum", "ram": "32GB", "storage": "1TB SSD"},
                    seller_type="SUPER_ADMIN",
                    partner_id=None
                ),
                Product(
                    title="Noise-Canceling Wireless Headphones",
                    description="Premium active noise canceling headphones with 40h battery.",
                    price=299.50,
                    stock=120,
                    category_id=audio_cat.id,
                    attributes={"brand": "SoundPro", "battery": "40h", "type": "Over-ear"},
                    seller_type="SUPER_ADMIN",
                    partner_id=None
                ),
                Product(
                    title="Smart Ergonomic Office Chair",
                    description="Partner-listed lumbar support chair with dynamic mesh.",
                    price=450.00,
                    stock=30,
                    category_id=furniture_cat.id,
                    attributes={"material": "Mesh", "weight_capacity": "300lbs", "color": "Black"},
                    seller_type="PARTNER",
                    partner_id=partner_profile.id if partner_profile else None
                ),
                Product(
                    title="Ultra-Wide Curved Gaming Monitor 34\"",
                    description="Partner-listed 144Hz 1ms response curved display.",
                    price=699.99,
                    stock=15,
                    category_id=electronics_cat.id,
                    attributes={"brand": "ViewMaster", "refresh_rate": "144Hz", "resolution": "4K"},
                    seller_type="PARTNER",
                    partner_id=partner_profile.id if partner_profile else None
                )
            ]
            db.add_all(products)
            db.commit()
            
            # Add images for those products
            images = [
                ProductImage(product_id=products[0].id, image_url="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800", is_primary=True),
                ProductImage(product_id=products[1].id, image_url="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800", is_primary=True),
                ProductImage(product_id=products[2].id, image_url="https://images.unsplash.com/photo-1580481072645-022f9a6d83d0?w=800", is_primary=True),
                ProductImage(product_id=products[3].id, image_url="https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800", is_primary=True)
            ]
            db.add_all(images)
            db.commit()
            db.add_all(products)
            db.commit()
            print(f"Seeded {len(products)} initial marketplace products.")

    except Exception as e:
        print(f"Error during db initialization: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
