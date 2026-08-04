import os
import sys
import uuid
import random

# Add the parent directory to the path so we can import 'app'
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models.product import Product
from app.models.product_image import ProductImage

def add_images():
    db = SessionLocal()
    try:
        products = db.query(Product).all()
        count = 0
        for product in products:
            if not product.images:
                # Add 1 to 3 images per product using Picsum Photos with fixed seeds based on product ID
                num_images = random.randint(1, 3)
                for i in range(num_images):
                    image = ProductImage(
                        id=str(uuid.uuid4()),
                        product_id=product.id,
                        image_url=f"https://picsum.photos/seed/{product.id}_{i}/800/800",
                        is_primary=(i == 0),
                        display_order=i
                    )
                    db.add(image)
                count += 1
        
        db.commit()
        print(f"Successfully added images to {count} products.")
        
    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    add_images()
