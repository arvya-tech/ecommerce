from app.database import SessionLocal
from app.models import User
from werkzeug.security import generate_password_hash
from app.config import Config

def set_super_admin_password():
    db = SessionLocal()
    try:
        super_email = Config.SUPER_ADMIN_EMAIL.strip().lower()
        user = db.query(User).filter(User.email == super_email).first()
        
        if user:
            if not user.password_hash:
                print(f"User {super_email} found but has no password hash. Setting default password to 'Admin123!'...")
                user.password_hash = generate_password_hash("Admin123!")
                db.commit()
                print("Success! You can now log in.")
            else:
                print(f"User {super_email} already has a password set. Resetting it to 'Admin123!' for convenience...")
                user.password_hash = generate_password_hash("Admin123!")
                db.commit()
                print("Success! Password reset to 'Admin123!'.")
        else:
            print(f"Super admin user {super_email} does not exist in the DB yet. The app will auto-create it on first login.")
            
    finally:
        db.close()

if __name__ == "__main__":
    set_super_admin_password()
