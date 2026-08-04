import os
import sys
import uuid
import random

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models.category import Category
from app.models.product import Product
from app.models.product_image import ProductImage

# Real product data lists by category slug
REAL_PRODUCTS = {
    "electronics": [
        {"title": "Apple iPhone 15 Pro, 256GB - Titanium", "price": 1099.00, "brand": "Apple"},
        {"title": "Samsung Galaxy S24 Ultra, 512GB", "price": 1299.99, "brand": "Samsung"},
        {"title": "Sony WH-1000XM5 Wireless Noise Canceling Headphones", "price": 398.00, "brand": "Sony"},
        {"title": "Dell XPS 15 Laptop, 13th Gen Intel Core i7", "price": 1899.00, "brand": "Dell"},
        {"title": "Apple MacBook Pro 14-inch, M3 Pro", "price": 1999.00, "brand": "Apple"},
        {"title": "LG C3 Series 65-Inch OLED 4K Smart TV", "price": 1596.99, "brand": "LG"},
        {"title": "Nintendo Switch OLED Model", "price": 349.99, "brand": "Nintendo"},
        {"title": "Sony PlayStation 5 Console", "price": 499.00, "brand": "Sony"},
        {"title": "Microsoft Xbox Series X", "price": 499.99, "brand": "Microsoft"},
        {"title": "GoPro HERO12 Black Action Camera", "price": 349.00, "brand": "GoPro"},
        {"title": "Bose QuietComfort Earbuds II", "price": 279.00, "brand": "Bose"},
        {"title": "Apple Watch Series 9 (GPS, 45mm)", "price": 429.00, "brand": "Apple"},
        {"title": "Samsung Galaxy Watch 6 Classic", "price": 399.99, "brand": "Samsung"},
        {"title": "Keychron Q1 Pro Mechanical Keyboard", "price": 199.00, "brand": "Keychron"},
        {"title": "Logitech MX Master 3S Wireless Mouse", "price": 99.99, "brand": "Logitech"},
        {"title": "ASUS ROG Swift 27” 1440p Gaming Monitor", "price": 549.00, "brand": "ASUS"},
        {"title": "SanDisk 2TB Extreme Portable SSD", "price": 149.99, "brand": "SanDisk"},
        {"title": "Razer DeathAdder V3 Pro Gaming Mouse", "price": 149.99, "brand": "Razer"},
        {"title": "Bose SoundLink Flex Bluetooth Portable Speaker", "price": 149.00, "brand": "Bose"},
        {"title": "Kindle Paperwhite (8GB)", "price": 139.99, "brand": "Amazon"},
    ],
    "clothing": [
        {"title": "Nike Air Force 1 '07 Men's Shoes", "price": 115.00, "brand": "Nike"},
        {"title": "Levi's Men's 501 Original Fit Jeans", "price": 69.50, "brand": "Levi's"},
        {"title": "Adidas Ultraboost 1.0 Running Shoes", "price": 190.00, "brand": "Adidas"},
        {"title": "Patagonia Men's Better Sweater Fleece Jacket", "price": 139.00, "brand": "Patagonia"},
        {"title": "Lululemon Align High-Rise Pant 25\"", "price": 98.00, "brand": "Lululemon"},
        {"title": "The North Face Men's McMurdo Parka", "price": 400.00, "brand": "The North Face"},
        {"title": "Carhartt Men's Knit Cuffed Beanie", "price": 19.99, "brand": "Carhartt"},
        {"title": "Hanes Men's Ecosmart Fleece Hoodie", "price": 14.00, "brand": "Hanes"},
        {"title": "Converse Chuck Taylor All Star High Top", "price": 65.00, "brand": "Converse"},
        {"title": "Vans Old Skool Classic Skate Shoes", "price": 70.00, "brand": "Vans"},
        {"title": "Columbia Women's Benton Springs Full Zip Fleece", "price": 45.00, "brand": "Columbia"},
        {"title": "Under Armour Men's Tech 2.0 Short-Sleeve T-Shirt", "price": 25.00, "brand": "Under Armour"},
        {"title": "Champion Men's Powerblend Fleece Crew", "price": 35.00, "brand": "Champion"},
        {"title": "Nike Sportswear Club Fleece Joggers", "price": 55.00, "brand": "Nike"},
        {"title": "Ralph Lauren Men's Classic Fit Polo Shirt", "price": 110.00, "brand": "Ralph Lauren"},
        {"title": "Calvin Klein Men's Classic Straight Fit Jeans", "price": 59.50, "brand": "Calvin Klein"},
        {"title": "Tommy Hilfiger Men's Core Flag Crewneck T-Shirt", "price": 35.00, "brand": "Tommy Hilfiger"},
        {"title": "Dr. Martens 1460 Smooth Leather Lace Up Boots", "price": 170.00, "brand": "Dr. Martens"},
        {"title": "Timberland Men's 6-Inch Premium Waterproof Boots", "price": 210.00, "brand": "Timberland"},
        {"title": "Gucci GG Marmont Leather Belt", "price": 490.00, "brand": "Gucci"},
    ],
    "home-kitchen": [
        {"title": "Ninja Creami Ice Cream Maker", "price": 199.99, "brand": "Ninja"},
        {"title": "Dyson V8 Absolute Cordless Stick Vacuum", "price": 469.99, "brand": "Dyson"},
        {"title": "Instant Pot Duo 7-in-1 Electric Pressure Cooker", "price": 99.99, "brand": "Instant Pot"},
        {"title": "KitchenAid Artisan Series 5-Quart Stand Mixer", "price": 449.99, "brand": "KitchenAid"},
        {"title": "Keurig K-Elite Single-Serve K-Cup Pod Coffee Maker", "price": 189.99, "brand": "Keurig"},
        {"title": "Vitamix 5200 Blender Professional-Grade", "price": 499.95, "brand": "Vitamix"},
        {"title": "Breville Barista Express Espresso Machine", "price": 749.95, "brand": "Breville"},
        {"title": "Le Creuset Enameled Cast Iron Signature Round Dutch Oven", "price": 419.95, "brand": "Le Creuset"},
        {"title": "iRobot Roomba 694 Robot Vacuum", "price": 274.99, "brand": "iRobot"},
        {"title": "Philips Sonicare ProtectiveClean 5100 Electric Toothbrush", "price": 89.99, "brand": "Philips"},
        {"title": "OXO Good Grips 10-Piece POP Container Set", "price": 112.99, "brand": "OXO"},
        {"title": "Cuisinart 14-Cup Food Processor", "price": 249.95, "brand": "Cuisinart"},
        {"title": "YETI Rambler 20 oz Tumbler", "price": 35.00, "brand": "YETI"},
        {"title": "Lodge Cast Iron Skillet, 10.25-inch", "price": 19.90, "brand": "Lodge"},
        {"title": "COSORI Air Fryer Max XL (5.8 QT)", "price": 119.99, "brand": "COSORI"},
        {"title": "Herman Miller Aeron Ergonomic Chair", "price": 1195.00, "brand": "Herman Miller"},
        {"title": "Brooklinen Luxe Core Sheet Set", "price": 195.00, "brand": "Brooklinen"},
        {"title": "Traeger Pro 575 Wood Pellet Grill and Smoker", "price": 799.00, "brand": "Traeger"},
        {"title": "Ring Video Doorbell Plus", "price": 149.99, "brand": "Ring"},
        {"title": "Google Nest Learning Thermostat", "price": 249.00, "brand": "Google"},
    ],
    "books": [
        {"title": "Atomic Habits by James Clear (Hardcover)", "price": 13.79, "brand": "Penguin"},
        {"title": "The Psychology of Money by Morgan Housel", "price": 11.23, "brand": "Harriman House"},
        {"title": "Dune by Frank Herbert (Paperback)", "price": 9.99, "brand": "Ace"},
        {"title": "1984 by George Orwell", "price": 8.99, "brand": "Signet"},
        {"title": "The Midnight Library by Matt Haig", "price": 13.25, "brand": "Viking"},
        {"title": "Project Hail Mary by Andy Weir", "price": 14.99, "brand": "Ballantine"},
        {"title": "Thinking, Fast and Slow by Daniel Kahneman", "price": 12.99, "brand": "Farrar, Straus and Giroux"},
        {"title": "Sapiens: A Brief History of Humankind", "price": 15.48, "brand": "Harper"},
        {"title": "The Subtle Art of Not Giving a F*ck by Mark Manson", "price": 14.99, "brand": "Harper"},
        {"title": "Meditations by Marcus Aurelius", "price": 6.99, "brand": "Modern Library"},
        {"title": "A Game of Thrones (A Song of Ice and Fire, Book 1)", "price": 11.99, "brand": "Bantam"},
        {"title": "The Creative Act: A Way of Being by Rick Rubin", "price": 18.00, "brand": "Penguin Press"},
        {"title": "Tomorrow, and Tomorrow, and Tomorrow by Gabrielle Zevin", "price": 15.99, "brand": "Knopf"},
        {"title": "Lessons in Chemistry by Bonnie Garmus", "price": 17.99, "brand": "Doubleday"},
        {"title": "Fourth Wing (The Empyrean, 1) by Rebecca Yarros", "price": 16.99, "brand": "Red Tower Books"},
        {"title": "Iron Flame (The Empyrean, 2) by Rebecca Yarros", "price": 19.99, "brand": "Red Tower Books"},
        {"title": "The Alchemist by Paulo Coelho", "price": 14.00, "brand": "HarperOne"},
        {"title": "Dark Matter by Blake Crouch", "price": 12.99, "brand": "Crown"},
        {"title": "Grit: The Power of Passion and Perseverance", "price": 13.99, "brand": "Scribner"},
        {"title": "Can't Hurt Me: Master Your Mind and Defy the Odds", "price": 17.99, "brand": "Lion's Roar"},
    ],
    "sports-outdoors": [
        {"title": "YETI Tundra 45 Cooler", "price": 325.00, "brand": "YETI"},
        {"title": "Hydro Flask Wide Mouth Water Bottle 32 oz", "price": 44.95, "brand": "Hydro Flask"},
        {"title": "Fitbit Charge 6 Fitness Tracker", "price": 159.95, "brand": "Fitbit"},
        {"title": "Coleman Sundome 4-Person Tent", "price": 69.99, "brand": "Coleman"},
        {"title": "Bowflex SelectTech 552 Adjustable Dumbbells", "price": 429.00, "brand": "Bowflex"},
        {"title": "Osprey Atmos AG 65 Men's Backpacking Backpack", "price": 340.00, "brand": "Osprey"},
        {"title": "Garmin Forerunner 245 Music GPS Running Smartwatch", "price": 349.99, "brand": "Garmin"},
        {"title": "Titleist Pro V1 Golf Balls (Dozen)", "price": 55.00, "brand": "Titleist"},
        {"title": "Theragun Pro Percussive Massager", "price": 599.00, "brand": "Therabody"},
        {"title": "Schwinn Fitness IC4 Indoor Cycling Bike", "price": 999.00, "brand": "Schwinn"},
        {"title": "Black Diamond Spot 400 Headlamp", "price": 49.95, "brand": "Black Diamond"},
        {"title": "Manduka PRO Yoga Mat", "price": 138.00, "brand": "Manduka"},
        {"title": "Spalding NBA Zi/O Excel Indoor/Outdoor Basketball", "price": 39.99, "brand": "Spalding"},
        {"title": "Babolat Pure Drive Tennis Racquet", "price": 249.00, "brand": "Babolat"},
        {"title": "Peloton Bike+", "price": 2495.00, "brand": "Peloton"},
        {"title": "ENO DoubleNest Hammock", "price": 74.95, "brand": "ENO"},
        {"title": "Concept2 RowErg Rower", "price": 990.00, "brand": "Concept2"},
        {"title": "Stanley Quencher H2.0 FlowState Tumbler 40 oz", "price": 45.00, "brand": "Stanley"},
        {"title": "Wilson NFL Duke Replica Football", "price": 34.95, "brand": "Wilson"},
        {"title": "CamelBak Lobo 9 Hydration Backpack", "price": 100.00, "brand": "CamelBak"},
    ]
}

def seed_realistic_products():
    db = SessionLocal()
    try:
        # First, find and delete all "MockBrand" products
        all_products = db.query(Product).all()
        mock_products = [p for p in all_products if p.attributes and p.attributes.get('brand') == 'MockBrand']
        
        deleted_count = 0
        for p in mock_products:
            db.delete(p)
            deleted_count += 1
        db.commit()
        print(f"Deleted {deleted_count} previous mock products.")

        # Ensure our categories exist
        category_ids = {}
        for category_slug in REAL_PRODUCTS.keys():
            # Get the display name by capitalizing
            name = category_slug.replace("-", " ").title()
            cat = db.query(Category).filter_by(slug=category_slug).first()
            if not cat:
                cat = Category(name=name, slug=category_slug)
                db.add(cat)
                db.commit()
                db.refresh(cat)
            category_ids[category_slug] = cat.id
            
        print(f"Ensured {len(category_ids)} categories exist.")

        # Create new realistic products
        new_products = []
        image_inserts = []
        
        for category_slug, products_list in REAL_PRODUCTS.items():
            cat_id = category_ids[category_slug]
            for idx, p_info in enumerate(products_list):
                product_id = str(uuid.uuid4())
                
                # Make slightly unique descriptions based on category
                desc = f"Experience premium quality with the {p_info['title']}. Brought to you by {p_info['brand']}, this item delivers exceptional performance and durability for everyday use. Ideal for anyone looking for reliability and top-tier design."
                
                # Stock should be random but realistic
                stock = random.randint(5, 120)

                product = Product(
                    id=product_id,
                    title=p_info['title'],
                    description=desc,
                    price=p_info['price'],
                    stock=stock,
                    category_id=cat_id,
                    attributes={
                        "brand": p_info['brand'],
                        "color": random.choice(["Black", "White", "Silver", "Gray", "Red", "Blue"]),
                        "condition": "New"
                    },
                    is_active=True,
                    seller_type="SUPER_ADMIN",
                    partner_id=None
                )
                db.add(product)
                new_products.append(product)
                
                # Create 1-3 images for this realistic product (still using picsum for now)
                # But we will use the brand name as the seed to make the images static over runs
                num_images = random.randint(1, 3)
                for i in range(num_images):
                    image = ProductImage(
                        id=str(uuid.uuid4()),
                        product_id=product_id,
                        image_url=f"https://picsum.photos/seed/{p_info['brand'].replace(' ', '')}{idx}_{i}/800/800",
                        is_primary=(i == 0),
                        display_order=i
                    )
                    db.add(image)

        db.commit()
        print(f"Successfully added {len(new_products)} realistic products with images.")

    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_realistic_products()
