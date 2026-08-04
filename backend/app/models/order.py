import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Numeric, Integer, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base

class OrderStatus:
    ORDER_RECEIVED = "ORDER_RECEIVED"
    PAYMENT_VERIFIED = "PAYMENT_VERIFIED"
    PROCESSING = "PROCESSING"
    SHIPPED = "SHIPPED"
    OUT_FOR_DELIVERY = "OUT_FOR_DELIVERY"
    DELIVERED = "DELIVERED"
    CANCELLED = "CANCELLED"

class PaymentStatus:
    PENDING = "PENDING"
    PAID = "PAID"
    FAILED = "FAILED"
    REFUNDED = "REFUNDED"

class Order(Base):
    __tablename__ = "orders"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    order_number = Column(String(100), unique=True, nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    total_amount = Column(Numeric(10, 2), nullable=False)
    payment_status = Column(String(50), default=PaymentStatus.PENDING)
    order_status = Column(String(50), default=OrderStatus.ORDER_RECEIVED)
    
    # Razorpay details
    razorpay_order_id = Column(String(100), nullable=True)
    razorpay_payment_id = Column(String(100), nullable=True)
    razorpay_signature = Column(String(255), nullable=True)
    
    # Shipping details
    shipping_name = Column(String(255), nullable=True)
    shipping_phone = Column(String(50), nullable=True)
    shipping_address = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    tracking_logs = relationship("OrderTrackingLog", back_populates="order", cascade="all, delete-orphan", order_by="OrderTrackingLog.timestamp.desc()")

    def to_dict(self):
        return {
            "id": self.id,
            "order_number": self.order_number,
            "user_id": self.user_id,
            "customer_name": self.user.full_name if self.user else "Customer",
            "customer_email": self.user.email if self.user else "",
            "total_amount": float(self.total_amount),
            "payment_status": self.payment_status,
            "order_status": self.order_status,
            "razorpay_order_id": self.razorpay_order_id,
            "razorpay_payment_id": self.razorpay_payment_id,
            "shipping_name": self.shipping_name,
            "shipping_phone": self.shipping_phone,
            "shipping_address": self.shipping_address,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "items": [item.to_dict() for item in self.items],
            "tracking_logs": [log.to_dict() for log in self.tracking_logs]
        }

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    order_id = Column(String(36), ForeignKey("orders.id"), nullable=False)
    product_id = Column(String(36), ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    partner_id = Column(String(36), ForeignKey("partners.id"), nullable=True)
    product_title = Column(String(255), nullable=False)
    price = Column(Numeric(10, 2), nullable=False)
    quantity = Column(Integer, default=1)

    # Relationships
    order = relationship("Order", back_populates="items")
    product = relationship("Product")
    partner = relationship("Partner")

    def to_dict(self):
        return {
            "id": self.id,
            "order_id": self.order_id,
            "product_id": self.product_id,
            "partner_id": self.partner_id,
            "partner_company": self.partner.company_name if self.partner else "Platform",
            "product_title": self.product_title,
            "price": float(self.price),
            "quantity": self.quantity,
            "subtotal": float(self.price) * self.quantity
        }

class OrderTrackingLog(Base):
    __tablename__ = "order_tracking_logs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    order_id = Column(String(36), ForeignKey("orders.id"), nullable=False)
    status = Column(String(50), nullable=False)
    description = Column(Text, nullable=True)
    updated_by_role = Column(String(50), default="SUPER_ADMIN")
    timestamp = Column(DateTime, default=datetime.utcnow)

    # Relationships
    order = relationship("Order", back_populates="tracking_logs")

    def to_dict(self):
        return {
            "id": self.id,
            "order_id": self.order_id,
            "status": self.status,
            "description": self.description,
            "updated_by_role": self.updated_by_role,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None
        }
