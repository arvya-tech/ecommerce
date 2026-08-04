import uuid
from datetime import datetime, timedelta
from sqlalchemy import Column, String, DateTime
from app.database import Base

class Invitation(Base):
    __tablename__ = "invitations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String(255), nullable=False, index=True)
    company_name = Column(String(255), nullable=False)
    role = Column(String(50), default="PARTNER")
    token = Column(String(255), unique=True, nullable=False, index=True)
    status = Column(String(50), default="PENDING") # PENDING, ACCEPTED, EXPIRED
    expires_at = Column(DateTime, default=lambda: datetime.utcnow() + timedelta(hours=72))
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "company_name": self.company_name,
            "role": self.role,
            "token": self.token,
            "status": self.status,
            "expires_at": self.expires_at.isoformat() if self.expires_at else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "is_valid": self.status == "PENDING" and self.expires_at > datetime.utcnow()
        }
