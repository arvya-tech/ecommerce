from app.database import engine
from sqlalchemy import text

def migrate():
    with engine.connect() as conn:
        print("Migrating users table: adding phone column...")
        try:
            conn.execute(text("ALTER TABLE users ADD COLUMN phone VARCHAR(50);"))
            conn.commit()
            print("Successfully added phone to users.")
        except Exception as e:
            if "already exists" in str(e).lower() or "duplicate column" in str(e).lower():
                print("Column phone already exists.")
            else:
                print(f"Error migrating users table: {e}")

if __name__ == "__main__":
    migrate()
