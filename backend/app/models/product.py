import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Numeric, Integer, DateTime, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship
from app.database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    price = Column(Numeric(10, 2), nullable=False)
    stock = Column(Integer, default=100)
    category_id = Column(String(36), ForeignKey("categories.id"), nullable=True)
    attributes = Column(JSON, default=dict)
    is_active = Column(Boolean, default=True)
    seller_type = Column(String(50), nullable=False) # SUPER_ADMIN or PARTNER
    partner_id = Column(String(36), ForeignKey("partners.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    partner = relationship("Partner", back_populates="products")
    category_rel = relationship("Category", back_populates="products")
    images = relationship("ProductImage", back_populates="product", cascade="all, delete-orphan", order_by="ProductImage.display_order")
    variants = relationship("ProductVariant", back_populates="product", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "price": float(self.price),
            "stock": self.stock,
            "category_id": self.category_id,
            "category_name": self.category_rel.name if self.category_rel else None,
            "attributes": self.attributes,
            "is_active": self.is_active,
            "images": [img.to_dict() for img in self.images],
            "variants": [variant.to_dict() for variant in self.variants],
            "seller_type": self.seller_type,
            "partner_id": self.partner_id,
            "partner_company": self.partner.company_name if self.partner else "Platform (Super Admin)",
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
