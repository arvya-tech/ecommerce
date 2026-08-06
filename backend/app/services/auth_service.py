import jwt
import random
import uuid
from datetime import datetime, timedelta
from werkzeug.security import generate_password_hash, check_password_hash
from app.config import Config
from app.database import SessionLocal
from app.models import User, Partner, UserRole, UserDevice
from app.services.email_service import send_email_via_resend

# In-Memory OTP Store
OTP_STORE = {}

def generate_user_jwt(user):
    payload = {
        "user_id": user.id,
        "email": user.email,
        "role": user.role,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, Config.SECRET_KEY, algorithm="HS256")

def send_otp_email(email, code):
    subject = "Your Verification Code — Varnam Handlooms"
    html_content = f"""
    <div style="font-family: 'Georgia', serif; max-width: 500px; margin: 0 auto; padding: 28px; border: 1px solid #E8D89A; border-radius: 20px; background-color: #FFFDF6;">
        <div style="text-align: center; margin-bottom: 24px;">
            <h2 style="color: #1B3B22; font-size: 24px; margin: 0; font-family: Georgia, serif;">Varnam Handlooms</h2>
            <p style="color: #B8860B; font-size: 11px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; margin-top: 6px;">Pure Handloom Sarees & Heritage Curations</p>
        </div>
        
        <p style="color: #334155; font-size: 14px; line-height: 1.6; font-family: sans-serif;">Your security verification code is:</p>
        
        <div style="background-color: #F8F5E9; border: 1.5px solid #E8D89A; text-align: center; padding: 18px; border-radius: 14px; margin: 24px 0;">
            <span style="font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #1B3B22; font-family: monospace;">{code}</span>
        </div>
        
        <p style="color: #64748b; font-size: 12px; text-align: center; margin-top: 20px; font-family: sans-serif;">This security code will expire shortly. If you did not request this email, please ignore it.</p>
        <div style="text-align: center; margin-top: 24px; padding-top: 16px; border-top: 1px solid #E8D89A; font-size: 11px; color: #94a3b8; font-family: sans-serif;">
            © 2026 Varnam Handlooms. All rights reserved.
        </div>
    </div>
    """
    return send_email_via_resend(email, subject, html_content)

def register_customer(email, password, full_name, phone=None):
    """Register a new customer account, creating the user and sending OTP"""
    db = SessionLocal()
    try:
        email_clean = email.strip().lower()
        super_admin = Config.SUPER_ADMIN_EMAIL.strip().lower()
        
        existing = db.query(User).filter(User.email == email_clean).first()
        if existing:
            return None, "An account with this email address already exists. Please sign in instead."
            
        role = UserRole.SUPER_ADMIN.value if email_clean == super_admin else UserRole.USER.value
        
        user = User(
            id=str(uuid.uuid4()),
            email=email_clean,
            full_name=full_name,
            phone=phone,
            password_hash=generate_password_hash(password),
            role=role,
            supertokens_id=f"st_{uuid.uuid4().hex[:12]}"
        )
        db.add(user)
        db.commit()
        
        # Trigger OTP for validation
        code = f"{random.randint(100000, 999999)}"
        OTP_STORE[email_clean] = code
        send_otp_email(email_clean, code)
        
        return {"message": "Registration created successfully. Please verify OTP.", "email": email_clean}, None
    finally:
        db.close()

def login_user(email, password, device_token=None):
    """
    Login user. If valid device token, return JWT immediately.
    If not, trigger OTP and return requires_otp.
    """
    db = SessionLocal()
    try:
        email_clean = email.strip().lower()
        
        user = db.query(User).filter(User.email == email_clean).first()
        
        # Super Admin Special Handling: auto-create if configured in .env but missing in DB
        if email_clean == Config.SUPER_ADMIN_EMAIL.strip().lower() and not user:
            user = User(
                id=str(uuid.uuid4()),
                email=email_clean,
                full_name="Super Admin",
                password_hash=generate_password_hash(password) if password else None,
                role=UserRole.SUPER_ADMIN.value,
                supertokens_id=f"st_{uuid.uuid4().hex[:12]}"
            )
            db.add(user)
            db.commit()
            db.refresh(user)

        if not user:
            return None, "No account found with this email"
            
        # Verify Password (auto-set password on first login if missing)
        if not user.password_hash:
            user.password_hash = generate_password_hash(password)
            db.commit()
        elif not check_password_hash(user.password_hash, password):
            return None, "Invalid password"

        # Device Trust Verification
        requires_otp = True
        device_valid = False
        
        if device_token:
            device_record = db.query(UserDevice).filter(
                UserDevice.device_token == device_token, 
                UserDevice.user_id == user.id
            ).first()
            if device_record:
                # Check 30 days validity
                if datetime.utcnow() < device_record.expires_at:
                    requires_otp = False
                    device_valid = True
                    # Refresh expiry
                    device_record.expires_at = datetime.utcnow() + timedelta(days=30)
                    device_record.last_verified_at = datetime.utcnow()
                    db.commit()
        
        if not requires_otp:
            # Grant full access
            jwt_token = generate_user_jwt(user)
            user_dict = user.to_dict()
            if user.role == UserRole.PARTNER.value:
                partner = db.query(Partner).filter(Partner.user_id == user.id).first()
                if partner:
                    user_dict["partner_profile"] = partner.to_dict()
                    
            return {
                "requires_otp": False,
                "token": jwt_token,
                "device_token": device_token,
                "user": user_dict
            }, None
        else:
            # Generate and Send OTP
            code = f"{random.randint(100000, 999999)}"
            OTP_STORE[email_clean] = code
            send_otp_email(email_clean, code)
            
            return {
                "requires_otp": True,
                "message": "OTP Sent"
            }, None
    finally:
        db.close()

def verify_login_otp(email, code):
    """Verify OTP and issue JWT & New Device Token"""
    db = SessionLocal()
    try:
        email_clean = email.strip().lower()
        code_clean = str(code).strip()
        stored_code = OTP_STORE.get(email_clean)

        if not stored_code or code_clean != stored_code:
            return None, "Invalid or expired verification code."

        # Accept OTP
        OTP_STORE.pop(email_clean, None)
        
        user = db.query(User).filter(User.email == email_clean).first()
        if not user:
            return None, "User not found"
            
        # Create New Trusted Device
        new_device_token = str(uuid.uuid4())
        device = UserDevice(
            id=str(uuid.uuid4()),
            user_id=user.id,
            device_token=new_device_token,
            expires_at=datetime.utcnow() + timedelta(days=30)
        )
        db.add(device)
        db.commit()
        
        # Grant access
        jwt_token = generate_user_jwt(user)
        user_dict = user.to_dict()
        if user.role == UserRole.PARTNER.value:
            partner = db.query(Partner).filter(Partner.user_id == user.id).first()
            if partner:
                user_dict["partner_profile"] = partner.to_dict()
                
        return {
            "token": jwt_token,
            "device_token": new_device_token,
            "user": user_dict
        }, None
    finally:
        db.close()

def request_password_reset(email):
    """Trigger OTP email for password reset."""
    db = SessionLocal()
    try:
        email_clean = email.strip().lower()
        user = db.query(User).filter(User.email == email_clean).first()
        if not user:
            return None, "No account found with this email"
            
        code = f"{random.randint(100000, 999999)}"
        OTP_STORE[email_clean] = code
        send_otp_email(email_clean, code)
        
        return {"message": "OTP sent to email for password reset.", "email": email_clean}, None
    finally:
        db.close()

def confirm_password_reset(email, code, new_password):
    """Verify OTP and update user's password."""
    db = SessionLocal()
    try:
        email_clean = email.strip().lower()
        code_clean = str(code).strip()
        stored_code = OTP_STORE.get(email_clean)

        if not stored_code or code_clean != stored_code:
            return None, "Invalid or expired verification code."

        OTP_STORE.pop(email_clean, None)
        
        user = db.query(User).filter(User.email == email_clean).first()
        if not user:
            return None, "User not found."
            
        user.password_hash = generate_password_hash(new_password)
        db.commit()
        
        return {"message": "Password reset successfully. You can now sign in."}, None
    finally:
        db.close()

