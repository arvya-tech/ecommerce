import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.database import engine, Base, SessionLocal
from app.models import User, Partner, Product, UserRole, Order, OrderItem, OrderTrackingLog, OrderStatus, PaymentStatus, Category, ProductImage
from werkzeug.security import generate_password_hash
import uuid

def init_db():
    print("Connecting to PostgreSQL and refreshing database tables...")
    try:
        Base.metadata.drop_all(bind=engine)
    except Exception as e:
        print(f"Drop warning: {e}")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.")

    db = SessionLocal()
    try:
        # Check if Super Admin exists
        admin_email = os.getenv("SUPER_ADMIN_EMAIL", "koppanapavansai@gmail.com")
        admin = db.query(User).filter(User.email == admin_email).first()
        if not admin:
            admin = db.query(User).filter(User.role == UserRole.SUPER_ADMIN.value).first()

        if not admin:
            admin = User(
                id=str(uuid.uuid4()),
                email=admin_email,
                full_name="Super Admin Manager",
                password_hash=generate_password_hash("Admin@123"),
                role=UserRole.SUPER_ADMIN.value,
                supertokens_id="super_admin_supertokens_123"
            )
            db.add(admin)
            db.commit()
            db.refresh(admin)
            print(f"Created Super Admin: {admin.email}")
        else:
            admin.email = admin_email
            admin.role = UserRole.SUPER_ADMIN.value
            admin.password_hash = generate_password_hash("Admin@123")
            db.commit()
            print(f"Updated Super Admin: {admin.email} (Password: Admin@123)")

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

        # Clear existing catalog to reset
        print("Clearing old products and categories...")
        db.query(ProductImage).delete()
        db.query(OrderItem).delete()
        db.query(Product).delete()
        db.query(Category).delete()
        db.commit()

        # Seed Categories
        saree_categories = {
            "mangalagiri": "Mangalagiri Pattu",
            "kanchi": "Kanchi Pattu",
            "kota": "Kota Sarees",
            "banarasi": "Banarasi Silk",
            "organza": "Organza Sarees",
            "linen": "Linen Sarees",
            "narayanpet": "Narayanpet Handlooms",
            "bridal": "Bridal Wear",
            "fancy": "Fancy & Designer"
        }
        
        cat_objs = {}
        for slug, name in saree_categories.items():
            cat = db.query(Category).filter(Category.slug == slug).first()
            if not cat:
                cat = Category(name=name, slug=slug)
                db.add(cat)
                db.commit()
                db.refresh(cat)
            cat_objs[slug] = cat

        # Seed 50+ Sarees Per Category (450+ Total Sarees under Super Admin)
        if db.query(Product).count() == 0:
            print("Generating 50+ unique sarees per category (450+ total sarees)...")
            
            saree_image_pool = [
                "/sarees/saree_1.png", "/sarees/saree_2.png", "/sarees/saree_3.png", "/sarees/saree_4.png",
                "/sarees/saree_5.png", "/sarees/saree_6.png", "/sarees/saree_7.png", "/sarees/saree_8.png",
                "/sarees/saree_9.png", "/sarees/saree_10.png", "/sarees/saree_11.png", "/sarees/saree_12.png",
                "/sarees/saree_13.png", "/sarees/saree_14.png", "/sarees/saree_15.png", "/sarees/saree_16.png",
                "/sarees/saree_17.png", "/sarees/saree_18.png", "/sarees/saree_19.png", "/sarees/saree_20.png",
                "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800",
                "https://images.unsplash.com/photo-1610030469668-93535c17b6b3?q=80&w=800",
                "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=800",
                "https://images.unsplash.com/photo-1610030470220-43a7583646a7?q=80&w=800",
                "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=800",
                "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=800"
            ]

            color_shades = [
                "Royal Magenta", "Crimson Red", "Nizam Green", "Peacock Blue", "Mustard Yellow",
                "Coral Pink", "Sunset Orange", "Wine Purple", "Turquoise Blue", "Lavender Silver",
                "Ivory Gold", "Copper Silk", "Emerald Nizam", "Powder Blue", "Ruby Zari",
                "Midnight Black", "Rose Gold", "Mint Green", "Maroon Temple", "Peach Brocade",
                "Indigo Handloom", "Violet Katan", "Silver Organza", "Amber Tussar", "Vermillion Bridal",
                "Sky Blue Kota", "Olive Linen", "Fuchsia Fancy", "Bronze Gadwal", "Opal Silk",
                "Vermilion Bandhani", "Champaneri Gold", "Tangerine Zardozi", "Chartreuse Silk", "Plum Kanchipuram",
                "Terracotta Handloom", "Crimson Nizam", "Teal Brocade", "Amethyst Jamdani", "Ochre Weave",
                "Garnet Pattu", "Sapphire Silk", "Topaz Organza", "Jade Mangalagiri", "Coral Kanchi",
                "Mauve Linen", "Cinnamon Kota", "Cerulean Banarasi", "Mahogany Bridal", "Golden Amber"
            ]

            design_motifs = [
                "Nizam Zari Border", "Peacock Brocade Pallu", "Temple Border Weave", "Translucent Grid Texture",
                "Floral Jaal Work", "Zardozi Sequins Embroidery", "Contrast Metallic Checks", "Silver Thread Bootis",
                "Gold Tissue Pallu", "Traditional Geometric Borders", "Hand-Painted Kalamkari Motif", "Classic Stripes & Tassels"
            ]

            category_specs = {
                "mangalagiri": {"name": "Mangalagiri Pattu", "base_price": 4200, "material": "Silk Cotton", "origin": "Mangalagiri"},
                "kanchi": {"name": "Kanchi Pattu", "base_price": 16500, "material": "Pure Mulberry Silk", "origin": "Kanchipuram"},
                "kota": {"name": "Kota Saree", "base_price": 2100, "material": "Kota Tissue Cotton", "origin": "Kota"},
                "banarasi": {"name": "Banarasi Silk Saree", "base_price": 12800, "material": "Katan Silk", "origin": "Varanasi"},
                "organza": {"name": "Organza Saree", "base_price": 3400, "material": "Organza Silk", "origin": "Surat"},
                "linen": {"name": "Linen Handloom Saree", "base_price": 2700, "material": "100 Count Organic Linen", "origin": "Bhagalpur"},
                "narayanpet": {"name": "Narayanpet Cotton Saree", "base_price": 1850, "material": "Pure Handloom Cotton", "origin": "Narayanpet"},
                "bridal": {"name": "Bridal Trousseau Pattu Saree", "base_price": 22500, "material": "Bridal Kanchi Silk", "origin": "Kanchipuram"},
                "fancy": {"name": "Designer Partywear Saree", "base_price": 3900, "material": "Georgette Silk Blend", "origin": "Mumbai"}
            }

            total_inserted = 0

            for slug, spec in category_specs.items():
                cat_obj = cat_objs[slug]
                
                for i in range(50):
                    color = color_shades[i % len(color_shades)]
                    motif = design_motifs[i % len(design_motifs)]
                    img_url = saree_image_pool[(total_inserted + i) % len(saree_image_pool)]
                    
                    price_var = spec["base_price"] + ((i * 180) % 3500)
                    title = f"{color} {spec['name']} ({motif})"
                    description = f"Exclusive handcrafted {color.lower()} {spec['name'].lower()} featuring authentic {motif.lower()}. Woven by master artisans in {spec['origin']}."

                    prod = Product(
                        title=title,
                        description=description,
                        price=price_var,
                        stock=12 + (i % 15),
                        category_id=cat_obj.id,
                        attributes={
                            "material": spec["material"],
                            "origin": spec["origin"],
                            "shade": color,
                            "motif": motif,
                            "sku": f"VAR-{slug[:3].upper()}-{(i+1):03d}"
                        },
                        seller_type="SUPER_ADMIN",
                        partner_id=None
                    )
                    db.add(prod)
                    db.commit()
                    db.refresh(prod)

                    img_obj = ProductImage(
                        product_id=prod.id,
                        image_url=img_url,
                        is_primary=True
                    )
                    db.add(img_obj)
                    db.commit()
                    total_inserted += 1

            print(f"Successfully seeded {total_inserted} unique sarees across all 9 categories under Super Admin!")

    except Exception as e:
        print(f"Error during db initialization: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
