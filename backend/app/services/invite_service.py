import uuid
from datetime import datetime, timedelta
from app.config import Config
from app.database import SessionLocal
from app.models import Invitation, User, Partner, UserRole, Notification
from app.services.auth_service import generate_user_jwt
from app.services.email_service import send_email_via_resend

def create_partner_invitation(email, company_name):
    """Generate tokenized invitation link for a partner/broker and send email via Resend"""
    db = SessionLocal()
    try:
        email_clean = email.strip().lower()

        # Check if already invited or active
        existing_user = db.query(User).filter(User.email == email_clean).first()
        if existing_user and existing_user.role == UserRole.PARTNER.value:
            return None, "Partner user with this email already exists."

        # Check existing pending invitation
        existing_invite = db.query(Invitation).filter(
            Invitation.email == email_clean,
            Invitation.status == "PENDING"
        ).first()

        if existing_invite:
            # Refresh token and expiration
            existing_invite.token = f"inv_{uuid.uuid4().hex}"
            existing_invite.expires_at = datetime.utcnow() + timedelta(hours=72)
            db.commit()
            db.refresh(existing_invite)
            invite = existing_invite
        else:
            token = f"inv_{uuid.uuid4().hex}"
            invite = Invitation(
                id=str(uuid.uuid4()),
                email=email_clean,
                company_name=company_name,
                role=UserRole.PARTNER.value,
                token=token,
                status="PENDING",
                expires_at=datetime.utcnow() + timedelta(hours=72)
            )
            db.add(invite)
            db.commit()
            db.refresh(invite)

        invite_link = f"{Config.FRONTEND_URL}/accept-invite?token={invite.token}"

        # Send Partner Invitation Email via Resend
        subject = f"Partner Invitation — Join Varnam Handlooms Marketplace ({company_name})"
        html_content = f"""
        <div style="font-family: Georgia, serif; max-width: 540px; margin: 0 auto; padding: 28px; border: 1px solid #E8D89A; border-radius: 20px; background-color: #FFFDF6;">
            <div style="text-align: center; margin-bottom: 20px;">
                <h2 style="color: #1B3B22; font-size: 24px; margin: 0;">Varnam Handlooms</h2>
                <p style="color: #B8860B; font-size: 11px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; margin-top: 4px;">Official Partner & Broker Invitation</p>
            </div>
            
            <p style="color: #334155; font-size: 14px; line-height: 1.6; font-family: sans-serif;">You have been invited by the Super Admin to join Varnam Handlooms Marketplace as an official Partner for <strong>{company_name}</strong>.</p>
            
            <p style="color: #334155; font-size: 14px; line-height: 1.6; font-family: sans-serif;">Click the button below to set up your account, choose your unique partner code, and activate your portal:</p>
            
            <div style="text-align: center; margin: 28px 0;">
                <a href="{invite_link}" style="background-color: #1B3B22; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 999px; font-weight: bold; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; display: inline-block;">Accept Partner Invitation</a>
            </div>
            
            <p style="color: #64748b; font-size: 12px; line-height: 1.5; font-family: sans-serif;">Or copy and paste this link into your browser:<br/><span style="color: #B8860B; word-break: break-all;">{invite_link}</span></p>
        </div>
        """
        
        email_sent = send_email_via_resend(email_clean, subject, html_content)

        return {
            "invitation": invite.to_dict(),
            "invite_link": invite_link,
            "email_sent": email_sent
        }, None
    finally:
        db.close()

def get_invitation_by_token(token):
    """Fetch and validate invitation token details"""
    db = SessionLocal()
    try:
        invite = db.query(Invitation).filter(Invitation.token == token).first()
        if not invite:
            return None, "Invalid invitation token."

        if invite.status != "PENDING" or invite.expires_at < datetime.utcnow():
            return None, "Invitation link has expired or has already been used."

        return invite.to_dict(), None
    finally:
        db.close()

def accept_partner_invitation(token, full_name, phone, broker_code):
    """Onboard partner, convert invitation to ACCEPTED, create Partner profile"""
    db = SessionLocal()
    try:
        invite = db.query(Invitation).filter(Invitation.token == token).first()
        if not invite or invite.status != "PENDING" or invite.expires_at < datetime.utcnow():
            return None, "Invalid or expired invitation token."

        # Check broker code uniqueness
        existing_broker = db.query(Partner).filter(Partner.broker_code == broker_code).first()
        if existing_broker:
            return None, f"Broker code '{broker_code}' is already taken. Please choose another."

        # Create or update User
        user = db.query(User).filter(User.email == invite.email).first()
        if not user:
            user = User(
                id=str(uuid.uuid4()),
                email=invite.email,
                full_name=full_name,
                role=UserRole.PARTNER.value,
                supertokens_id=f"partner_{uuid.uuid4().hex[:12]}"
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            user.role = UserRole.PARTNER.value
            user.full_name = full_name
            db.commit()

        # Create Partner Profile
        partner_profile = db.query(Partner).filter(Partner.user_id == user.id).first()
        if not partner_profile:
            partner_profile = Partner(
                id=str(uuid.uuid4()),
                user_id=user.id,
                company_name=invite.company_name,
                broker_code=broker_code,
                phone=phone,
                status="ACTIVE"
            )
            db.add(partner_profile)
            db.commit()
            db.refresh(partner_profile)

        # Mark Invitation ACCEPTED
        invite.status = "ACCEPTED"
        db.commit()

        # Notify Super Admin
        admin_users = db.query(User).filter(User.role == UserRole.SUPER_ADMIN.value).all()
        for admin in admin_users:
            noti = Notification(
                id=str(uuid.uuid4()),
                user_id=admin.id,
                title="Partner Joined",
                message=f"Partner {invite.company_name} ({full_name}) accepted invitation and activated account.",
                link="/super-admin"
            )
            db.add(noti)
        db.commit()

        # Generate JWT Auth Token
        jwt_token = generate_user_jwt(user)
        user_dict = user.to_dict()
        user_dict["partner_profile"] = partner_profile.to_dict()

        return {
            "token": jwt_token,
            "user": user_dict,
            "message": "Partner account activated successfully!"
        }, None

    finally:
        db.close()
