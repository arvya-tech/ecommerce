import { NextResponse } from 'next/server';

const PRODUCTS_DATA = [
  { id: "fb-1", title: "Pure Mangalagiri Pattu Saree", description: "Handwoven pure Mangalagiri Silk Saree featuring traditional Nizam zari border.", price: 4500, stock: 25, seller_type: "SUPER_ADMIN", images: [{ id: "img-1", image_url: "/sarees/saree_1.png", is_primary: true, display_order: 1 }] },
  { id: "fb-2", title: "Premium Kanchi Pattu Saree", description: "Gorgeous handloom Kanchipuram Silk Saree with elaborate gold zari brocade.", price: 18500, stock: 10, seller_type: "SUPER_ADMIN", images: [{ id: "img-2", image_url: "/sarees/saree_2.png", is_primary: true, display_order: 1 }] },
  { id: "fb-3", title: "Traditional Narayanpet Saree", description: "Authentic Narayanpet cotton saree with signature check pattern and temple border.", price: 1800, stock: 40, seller_type: "SUPER_ADMIN", images: [{ id: "img-3", image_url: "/sarees/saree_3.png", is_primary: true, display_order: 1 }] },
  { id: "fb-4", title: "Elegant Kota Doria Saree", description: "Lightweight and breathable Kota Doria saree, ideal for daily wear.", price: 2200, stock: 35, seller_type: "SUPER_ADMIN", images: [{ id: "img-4", image_url: "/sarees/saree_4.png", is_primary: true, display_order: 1 }] },
  { id: "fb-5", title: "Exquisite Banarasi Katan Silk", description: "Classic Banarasi Katan Silk Saree with stunning floral jaal work in gold zari.", price: 12500, stock: 12, seller_type: "SUPER_ADMIN", images: [{ id: "img-5", image_url: "/sarees/saree_5.png", is_primary: true, display_order: 1 }] },
  { id: "fb-6", title: "Vibrant Organza Floral Saree", description: "Flowy Organza saree with delicate floral print and fine silver embroidery border.", price: 3200, stock: 20, seller_type: "SUPER_ADMIN", images: [{ id: "img-6", image_url: "/sarees/saree_6.png", is_primary: true, display_order: 1 }] },
  { id: "fb-7", title: "Classic Linen Checks Saree", description: "Pure linen saree with stylish metallic border and checks pattern.", price: 2800, stock: 30, seller_type: "SUPER_ADMIN", images: [{ id: "img-7", image_url: "/sarees/saree_7.png", is_primary: true, display_order: 1 }] },
  { id: "fb-8", title: "Fancy Party Wear Georgette", description: "Designer georgette saree embellished with sequence work.", price: 3800, stock: 25, seller_type: "SUPER_ADMIN", images: [{ id: "img-8", image_url: "/sarees/saree_8.png", is_primary: true, display_order: 1 }] },
  { id: "fb-9", title: "Royal Magenta Banarasi Zari", description: "Stunning Royal Magenta Banarasi Silk Saree featuring golden zari pallu.", price: 15400, stock: 8, seller_type: "SUPER_ADMIN", images: [{ id: "img-9", image_url: "/sarees/saree_9.png", is_primary: true, display_order: 1 }] },
  { id: "fb-10", title: "Emerald Green Nizam Mangalagiri", description: "Handwoven emerald green Mangalagiri Pattu saree accented with Nizam silver zari.", price: 5200, stock: 18, seller_type: "SUPER_ADMIN", images: [{ id: "fb-10", image_url: "/sarees/saree_10.png", is_primary: true, display_order: 1 }] },
  { id: "fb-11", title: "Soft Pastel Organza Embroidery", description: "Romantic soft pastel pink organza silk saree adorned with intricate hand embroidery.", price: 4100, stock: 15, seller_type: "SUPER_ADMIN", images: [{ id: "fb-11", image_url: "/sarees/saree_11.png", is_primary: true, display_order: 1 }] },
  { id: "fb-12", title: "Peacock Blue Kanchipuram Gold", description: "Traditional Peacock Blue Kanchipuram Silk Saree with grand peacock motif zari pallu.", price: 19800, stock: 7, seller_type: "SUPER_ADMIN", images: [{ id: "fb-12", image_url: "/sarees/saree_12.png", is_primary: true, display_order: 1 }] }
];

export async function GET() {
  return NextResponse.json({ products: PRODUCTS_DATA });
}
