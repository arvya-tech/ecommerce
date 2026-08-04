import os
import sys
import uuid
import re

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models.product import Product
from app.models.product_image import ProductImage

def get_keyword(title):
    # Dictionary mapping brand or title keywords to good flickr searches
    title_lower = title.lower()
    if 'iphone' in title_lower: return 'iphone,smartphone'
    if 'galaxy s' in title_lower: return 'samsung,smartphone'
    if 'headphones' in title_lower: return 'headphones,audio'
    if 'laptop' in title_lower or 'macbook' in title_lower: return 'laptop,computer'
    if 'tv' in title_lower: return 'tv,television'
    if 'switch' in title_lower or 'playstation' in title_lower or 'xbox' in title_lower: return 'gaming,console'
    if 'camera' in title_lower: return 'camera,photography'
    if 'earbuds' in title_lower: return 'earbuds,wireless'
    if 'watch' in title_lower: return 'smartwatch,watch'
    if 'keyboard' in title_lower: return 'keyboard,mechanical'
    if 'mouse' in title_lower: return 'computer,mouse'
    if 'monitor' in title_lower: return 'pc,monitor'
    if 'ssd' in title_lower: return 'harddrive,ssd'
    if 'speaker' in title_lower: return 'speaker,audio'
    if 'kindle' in title_lower: return 'kindle,ereader'

    if 'shoes' in title_lower or 'sneaker' in title_lower or 'air force' in title_lower or 'old skool' in title_lower: return 'shoes,sneakers'
    if 'jeans' in title_lower: return 'jeans,denim'
    if 'jacket' in title_lower or 'fleece' in title_lower: return 'jacket,clothing'
    if 'pant' in title_lower or 'jogger' in title_lower: return 'pants,clothing'
    if 'beanie' in title_lower: return 'beanie,hat'
    if 'hoodie' in title_lower: return 'hoodie,sweatshirt'
    if 'shirt' in title_lower: return 'shirt,clothing'
    if 'boots' in title_lower or '1460' in title_lower: return 'boots,shoes'
    if 'belt' in title_lower: return 'belt,leather'

    if 'ice cream' in title_lower: return 'icecream,dessert'
    if 'vacuum' in title_lower: return 'vacuum,cleaner'
    if 'cooker' in title_lower: return 'pressurecooker,kitchen'
    if 'mixer' in title_lower: return 'standmixer,baking'
    if 'coffee' in title_lower: return 'coffeemaker,coffee'
    if 'blender' in title_lower: return 'blender,smoothie'
    if 'espresso' in title_lower: return 'espressomachine,coffee'
    if 'dutch oven' in title_lower: return 'dutchoven,cooking'
    if 'toothbrush' in title_lower: return 'toothbrush,dental'
    if 'container' in title_lower: return 'kitchen,container'
    if 'food processor' in title_lower: return 'foodprocessor,kitchen'
    if 'tumbler' in title_lower: return 'tumbler,mug'
    if 'skillet' in title_lower: return 'skillet,castiron'
    if 'air fryer' in title_lower: return 'airfryer,kitchen'
    if 'chair' in title_lower: return 'officechair,furniture'
    if 'sheet' in title_lower: return 'bedsheets,bed'
    if 'grill' in title_lower: return 'bbq,grill'
    if 'doorbell' in title_lower: return 'smartdoorbell,home'
    if 'thermostat' in title_lower: return 'thermostat,smarthome'

    # Books - just search book + title keyword
    # The title text before 'by' usually contains the book name
    if 'book' in title_lower or 'by ' in title_lower:
        book_title = re.sub(r'[^a-zA-Z0-9\s]', '', title_lower.split(' by ')[0])
        words = book_title.split()[:2]
        return 'book,' + ','.join(words)

    if 'cooler' in title_lower: return 'cooler,outdoor'
    if 'water bottle' in title_lower: return 'waterbottle,flask'
    if 'tracker' in title_lower: return 'fitnesstracker,wearable'
    if 'tent' in title_lower: return 'tent,camping'
    if 'dumbbells' in title_lower: return 'dumbbells,fitness'
    if 'backpack' in title_lower: return 'backpack,hiking'
    if 'golf' in title_lower: return 'golfballs,sports'
    if 'massager' in title_lower: return 'massagegun,recovery'
    if 'bike' in title_lower: return 'stationarybike,fitness'
    if 'headlamp' in title_lower: return 'headlamp,camping'
    if 'yoga' in title_lower: return 'yogamat,yoga'
    if 'basketball' in title_lower: return 'basketball,sports'
    if 'tennis' in title_lower: return 'tennisracquet,sports'
    if 'hammock' in title_lower: return 'hammock,outdoor'
    if 'rower' in title_lower: return 'rowingmachine,fitness'
    if 'football' in title_lower: return 'football,sports'

    # Fallback: take first two words
    words = re.sub(r'[^a-zA-Z0-9\s]', '', title_lower).split()[:2]
    return ','.join(words)

def update_images_to_real():
    db = SessionLocal()
    try:
        products = db.query(Product).all()
        updated_count = 0
        
        for p in products:
            if not p.attributes or p.attributes.get('brand') == 'MockBrand': continue
            
            # Delete old images for this product
            db.query(ProductImage).filter_by(product_id=p.id).delete()
            
            # Create a relevant keyword based on title, taking only the first if comma-separated
            keyword = get_keyword(p.title).split(',')[0]
            
            image_url = f"https://loremflickr.com/800/800/{keyword}?lock={hash(p.id) % 1000 + 1}"
            
            image = ProductImage(
                id=str(uuid.uuid4()),
                product_id=p.id,
                image_url=image_url,
                is_primary=True,
                display_order=0
            )
            db.add(image)
            updated_count += 1
            
        db.commit()
        print(f"Successfully updated images for {updated_count} products.")
        
    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    update_images_to_real()
