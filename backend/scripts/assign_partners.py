import os
import sys
import random

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models.product import Product
from app.models import Partner

def assign_partners_randomly():
    db = SessionLocal()
    try:
        partners = db.query(Partner).all()
        if not partners:
            print("No partners found to assign.")
            return

        products = db.query(Product).all()
        updated_count = 0
        
        # Assign roughly half of the products to a random partner
        for p in products:
            if random.random() < 0.5:
                partner = random.choice(partners)
                p.seller_type = "PARTNER"
                p.partner_id = partner.id
                updated_count += 1
            else:
                p.seller_type = "SUPER_ADMIN"
                p.partner_id = None
                
        db.commit()
        print(f"Successfully reassigned {updated_count} products to Partners.")
        
    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    assign_partners_randomly()
