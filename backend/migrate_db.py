from app.database import engine
from sqlalchemy import text

def migrate():
    with engine.connect() as conn:
        print("Migrating users table: adding password_hash...")
        try:
            conn.execute(text("ALTER TABLE users ADD COLUMN password_hash VARCHAR(255);"))
            conn.commit()
            print("Successfully added password_hash to users.")
        except Exception as e:
            if "already exists" in str(e).lower() or "duplicate column" in str(e).lower():
                print("Column password_hash already exists.")
            else:
                print(f"Error migrating users table: {e}")
                
        print("Migrating user_devices table...")
        try:
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS user_devices (
                    id VARCHAR(36) PRIMARY KEY,
                    user_id VARCHAR(36) NOT NULL,
                    device_token VARCHAR(36) NOT NULL UNIQUE,
                    ip_address VARCHAR(50),
                    user_agent VARCHAR(255),
                    last_verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    expires_at TIMESTAMP NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
                );
            """))
            conn.execute(text("CREATE INDEX IF NOT EXISTS ix_user_devices_device_token ON user_devices (device_token);"))
            conn.commit()
            print("Successfully created user_devices table.")
        except Exception as e:
            print(f"Error creating user_devices table: {e}")

if __name__ == "__main__":
    migrate()
