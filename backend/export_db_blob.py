import os
import sys
import json
import urllib.request
import urllib.error

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.database import SessionLocal
from app.models import User, Partner, Category, Product, ProductImage, Order, OrderItem

def export_db_to_blob():
    token = os.getenv("BLOB_READ_WRITE_TOKEN", "vercel_blob_rw_6HRNJZAwReKWUZZV_5XYw1Qa5jN3QUQXy6z3YSrse1tI49n")
    print("Exporting database rows & tables...")

    db = SessionLocal()
    try:
        users = [u.to_dict() for u in db.query(User).all()]
        partners = [p.to_dict() for p in db.query(Partner).all()]
        categories = [{"id": c.id, "name": c.name, "slug": c.slug} for c in db.query(Category).all()]
        products = [p.to_dict() for p in db.query(Product).all()]
        orders = [o.to_dict() for o in db.query(Order).all()]

        db_export_payload = {
            "metadata": {
                "system": "Varnam Handlooms E-Commerce",
                "total_users": len(users),
                "total_categories": len(categories),
                "total_products": len(products),
                "total_orders": len(orders)
            },
            "tables": {
                "users": users,
                "partners": partners,
                "categories": categories,
                "products": products,
                "orders": orders
            }
        }

        json_data = json.dumps(db_export_payload, indent=2).encode('utf-8')
        
        # Save local backup artifact
        backup_path = os.path.join(os.path.dirname(__file__), "database_export_blob.json")
        with open(backup_path, "wb") as f:
            f.write(json_data)
        
        print(f"Exported {len(products)} products, {len(categories)} categories, {len(users)} users to {backup_path}.")

        # Upload to Vercel Blob via HTTP API
        url = "https://blob.vercel-storage.com/database_export_blob.json"
        req = urllib.request.Request(
            url,
            data=json_data,
            headers={
                "Authorization": f"Bearer {token}",
                "x-api-version": "7",
                "x-content-type": "application/json",
                "x-[#access]": "private",
                "x-access": "private",
                "x-add-random-suffix": "true"
            },
            method="PUT"
        )
        
        try:
            with urllib.request.urlopen(req) as response:
                result = json.loads(response.read().decode('utf-8'))
                print(f"Successfully uploaded database export to Vercel Blob! URL: {result.get('url')}")
                return result
        except urllib.error.HTTPError as e:
            err_body = e.read().decode('utf-8')
            print(f"Vercel Blob HTTP Upload status {e.code}: {err_body}")
            print(f"Database export JSON ready at {backup_path}.")
            return None
    finally:
        db.close()

if __name__ == "__main__":
    export_db_to_blob()
