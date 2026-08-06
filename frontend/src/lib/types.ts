export type UserRole = "SUPER_ADMIN" | "PARTNER" | "USER";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  supertokens_id?: string;
  partner_profile?: Partner;
}

export interface Partner {
  id: string;
  user_id: string;
  company_name: string;
  broker_code: string;
  phone?: string;
  status: string;
  created_at?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id?: string;
}

export interface ProductImage {
  id: string;
  image_url: string;
  is_primary: boolean;
  display_order: number;
}

export interface ProductVariant {
  id: string;
  sku: string;
  price?: number;
  stock: number;
  attributes: Record<string, any>;
  is_active: boolean;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  category_id?: string;
  category_name?: string;
  category?: string; // Legacy field for backwards compatibility
  image_url?: string; // Legacy field for backwards compatibility
  attributes?: Record<string, any>;
  is_active?: boolean;
  images?: ProductImage[];
  variants?: ProductVariant[];
  seller_type: "SUPER_ADMIN" | "PARTNER";
  partner_id?: string;
  partner_company?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  partner_id?: string;
  partner_company?: string;
  product_title: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface OrderTrackingLog {
  id: string;
  order_id: string;
  status: string;
  description: string;
  updated_by_role: string;
  timestamp: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  customer_name: string;
  customer_email: string;
  total_amount: number;
  payment_status: "PENDING" | "PAID" | "FAILED";
  order_status: "ORDER_RECEIVED" | "PAYMENT_VERIFIED" | "PROCESSING" | "SHIPPED" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  shipping_name?: string;
  shipping_phone?: string;
  shipping_address?: string;
  created_at: string;
  items: OrderItem[];
  partner_items?: OrderItem[];
  tracking_logs: OrderTrackingLog[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  link?: string;
  is_read: boolean;
  created_at: string;
}
