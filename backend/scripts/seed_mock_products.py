import os
import sys
import random
import uuid

# Add the parent directory to the path so we can import 'app'
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models.category import Category
from app.models.product import Product

def create_mock_data():
    db = SessionLocal()
    try:
        # 1. Fetch or create categories
        categories_data = [
            ("Electronics", "electronics"),
            ("Clothing", "clothing"),
            ("Home & Kitchen", "home-kitchen"),
            ("Books", "books"),
            ("Sports & Outdoors", "sports-outdoors")
        ]
        
        category_ids = []
        for name, slug in categories_data:
            cat = db.query(Category).filter_by(slug=slug).first()
            if not cat:
                cat = Category(name=name, slug=slug)
                db.add(cat)
                db.commit()
                db.refresh(cat)
            category_ids.append(cat.id)
            
        print(f"Ensured {len(category_ids)} categories exist.")

        # 2. Add 100 products
        products_to_add = []
        
        adjectives = ["Amazing", "Premium", "Basic", "Deluxe", "Ergonomic", "Sleek", "Rustic", "Modern", "Classic", "Vintage"]
        nouns = ["Widget", "Device", "Gadget", "Thingamajig", "Tool", "Doohickey", "Contraption", "Item", "Product", "Artifact"]
        
        for i in range(1, 101):
            category_id = random.choice(category_ids)
            title = f"{random.choice(adjectives)} {random.choice(nouns)} {i}"
            description = f"This is a fantastic {title.lower()} that solves all your problems. High quality and versatile."
            price = round(random.uniform(9.99, 999.99), 2)
            stock = random.randint(10, 500)
            
            product = Product(
                id=str(uuid.uuid4()),
                title=title,
                description=description,
                price=price,
                stock=stock,
                category_id=category_id,
                attributes={"brand": "MockBrand", "color": random.choice(["Red", "Blue", "Green", "Black", "White"])},
                is_active=True,
                seller_type="SUPER_ADMIN",
                partner_id=None
            )
            products_to_add.append(product)
            
        db.bulk_save_objects(products_to_add)
        db.commit()
        
        print(f"Successfully added 100 mock products.")

    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    create_mock_data()
