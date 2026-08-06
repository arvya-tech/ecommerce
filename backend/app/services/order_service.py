import uuid
from datetime import datetime
from app.database import SessionLocal
from app.models import (
    Order, OrderItem, OrderTrackingLog, Product, OrderStatus, PaymentStatus, User, Notification, UserRole
)
from app.services.razorpay_service import razorpay_service
from app.config import Config

def create_order_checkout(user, items, shipping_info):
    """
    Items format: [{"product_id": "...", "quantity": 2}, ...]
    Shipping info: {"name": "...", "phone": "...", "address": "..."}
    """
    db = SessionLocal()
    try:
        if not items:
            return None, "Cart items are required."

        total_amount = 0.0
        order_items_to_create = []

        for item in items:
            product = db.query(Product).filter(Product.id == item["product_id"]).first()
            if not product:
                return None, f"Product ID {item['product_id']} not found."
            
            qty = int(item.get("quantity", 1))
            subtotal = float(product.price) * qty
            total_amount += subtotal

            order_items_to_create.append({
                "product": product,
                "quantity": qty,
                "price": product.price
            })

        order_number = f"ORD-{datetime.utcnow().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"

        # Create Razorpay Order
        rzp_order_id, err = razorpay_service.create_order(
            amount=total_amount,
            receipt=order_number
        )
        if err:
            return None, f"Razorpay order creation failed: {err}"

        order = Order(
            id=str(uuid.uuid4()),
            order_number=order_number,
            user_id=user.id if user else "guest",
            total_amount=total_amount,
            payment_status=PaymentStatus.PENDING,
            order_status=OrderStatus.ORDER_RECEIVED,
            razorpay_order_id=rzp_order_id,
            shipping_name=shipping_info.get("name", user.full_name if user else "Valued Customer"),
            shipping_phone=shipping_info.get("phone", ""),
            shipping_address=shipping_info.get("address", "")
        )
        db.add(order)
        db.commit()
        db.refresh(order)

        # Create Order Items
        for o_item in order_items_to_create:
            p = o_item["product"]
            item_record = OrderItem(
                id=str(uuid.uuid4()),
                order_id=order.id,
                product_id=p.id,
                partner_id=p.partner_id,
                product_title=p.title,
                price=p.price,
                quantity=o_item["quantity"]
            )
            db.add(item_record)
        
        # Add initial tracking event
        log = OrderTrackingLog(
            id=str(uuid.uuid4()),
            order_id=order.id,
            status=OrderStatus.ORDER_RECEIVED,
            description="Order created successfully. Pending payment verification.",
            updated_by_role="SYSTEM"
        )
        db.add(log)
        db.commit()
        db.refresh(order)

        return {
            "order": order.to_dict(),
            "key_id": Config.RAZORPAY_KEY_ID or "rzp_test_SxYlFVaDta2RsO",
            "razorpay_key_id": Config.RAZORPAY_KEY_ID or "rzp_test_SxYlFVaDta2RsO",
            "razorpay_order_id": rzp_order_id,
            "amount_paise": int(total_amount * 100)
        }, None

    finally:
        db.close()

def verify_and_confirm_payment(razorpay_order_id, razorpay_payment_id, razorpay_signature):
    """Verify Razorpay payment, transition order to PAID, and add tracking log"""
    db = SessionLocal()
    try:
        order = db.query(Order).filter(Order.razorpay_order_id == razorpay_order_id).first()
        if not order:
            return None, "Order not found for given Razorpay Order ID."

        is_valid = razorpay_service.verify_payment_signature(
            razorpay_order_id=razorpay_order_id,
            razorpay_payment_id=razorpay_payment_id,
            razorpay_signature=razorpay_signature
        )

        if not is_valid:
            order.payment_status = PaymentStatus.FAILED
            db.commit()
            return None, "Invalid Razorpay payment signature."

        order.payment_status = PaymentStatus.PAID
        order.razorpay_payment_id = razorpay_payment_id
        order.razorpay_signature = razorpay_signature
        order.order_status = OrderStatus.PAYMENT_VERIFIED

        # Tracking log
        log = OrderTrackingLog(
            id=str(uuid.uuid4()),
            order_id=order.id,
            status=OrderStatus.PAYMENT_VERIFIED,
            description=f"Payment verified via Razorpay ({razorpay_payment_id}). Order confirmed!",
            updated_by_role="RAZORPAY_SYSTEM"
        )
        db.add(log)

        # Notify Customer
        noti_customer = Notification(
            id=str(uuid.uuid4()),
            user_id=order.user_id,
            title="Order Payment Confirmed",
            message=f"Payment received for Order #{order.order_number}. Total: ₹{order.total_amount}",
            link="/orders"
        )
        db.add(noti_customer)

        # Notify Super Admins
        admins = db.query(User).filter(User.role == UserRole.SUPER_ADMIN.value).all()
        for admin in admins:
            db.add(Notification(
                id=str(uuid.uuid4()),
                user_id=admin.id,
                title="New Purchased Order",
                message=f"New Order #{order.order_number} placed for ₹{order.total_amount}.",
                link="/super-admin"
            ))

        db.commit()
        db.refresh(order)
        return order.to_dict(), None

    finally:
        db.close()

def update_order_status_by_admin(order_id, new_status, description, operator_user):
    """Super Admin updates order status (e.g., SHIPPED, DELIVERED)"""
    db = SessionLocal()
    try:
        order = db.query(Order).filter(Order.id == order_id).first()
        if not order:
            return None, "Order not found."

        order.order_status = new_status
        
        log = OrderTrackingLog(
            id=str(uuid.uuid4()),
            order_id=order.id,
            status=new_status,
            description=description or f"Order status updated to {new_status} by Super Admin.",
            updated_by_role=operator_user.role
        )
        db.add(log)

        # Notify Customer of status update
        db.add(Notification(
            id=str(uuid.uuid4()),
            user_id=order.user_id,
            title=f"Order Status Update: {new_status}",
            message=f"Your Order #{order.order_number} status is now: {new_status}. {description or ''}",
            link="/orders"
        ))

        db.commit()
        db.refresh(order)
        return order.to_dict(), None

    finally:
        db.close()
