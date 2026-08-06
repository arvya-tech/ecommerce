'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import AuthModal from '@/components/AuthModal';
import ProductModal from '@/components/ProductModal';
import CartDrawer from '@/components/CartDrawer';
import OfferCalculator from '@/components/OfferCalculator';
import api, { getAuthToken, removeAuthToken } from '@/lib/api';
import { getCart, addToCartHelper, removeFromCartHelper, updateCartQuantityHelper } from '@/lib/cartHelper';
import { Product, User, Category } from '@/lib/types';
import { ChevronRight, Phone, Mail, MapPin, Facebook, Instagram, Youtube } from 'lucide-react';

/* ─── Static data ─────────────────────────────────────── */
const MARQUEE = [
  'NEW ARRIVALS', 'PURE HANDLOOM', 'VERIFIED ARTISANS',
  'ASHADAM SALE — 90% OFF', 'FREE SHIPPING ABOVE ₹999',
  'MANGALAGIRI PATTU', 'KANCHI SILK', 'KOTA SAREES',
  'GADWAL PATTU', 'BANARASI SILK', 'HANDCRAFTED WITH LOVE',
];

const COLLECTION_CARDS = [
  {
    slug:'kanchi', label:'Grandeur', title:'Wedding Wardrobe',
    img:'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop',
    pos:'center 30%',
  },
  {
    slug:'fancy', label:'Luminous', title:'Festive Collection',
    img:'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop',
    pos:'center 20%',
  },
  {
    slug:'mangalagiri', label:'Avant Garde', title:'New Arrivals',
    img:'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop',
    pos:'55% 25%',
  },
];

const FABRIC_TILES = [
  { slug:'banarasi',   label:'BANARASI',    img:'/tiles/banarasi.png', icon:'✦' },
  { slug:'mangalagiri',label:'MANGALAGIRI', img:'/tiles/mangalagiri.png', icon:'◷' },
  { slug:'organza',    label:'ORGANZA',     img:'/tiles/organza.png', icon:'◔' },
  { slug:'linen',      label:'LINEN',       img:'/tiles/linen.png', icon:'▱' },
  { slug:'narayanpet', label:'NARAYANPET',  img:'/tiles/narayanpet.png', icon:'♧' },
  { slug:'kanchi',     label:'RAW SILK',    img:'/tiles/raw_silk.png', icon:'☆' },
  { slug:'bridal',     label:'BRIDAL',      img:'/tiles/bridal.png', icon:'♡' },
  { slug:'kota',       label:'KOTA',        img:'/tiles/kota.png', icon:'▣' },
];

const BEST_SELLER_CATEGORIES = [
  { id: 'All', label: 'All' },
  { id: 'mangalagiri', label: 'Mangalagiri Pattu' },
  { id: 'kanchi', label: 'Kanchi Pattu' },
  { id: 'kota', label: 'Kota Sarees' },
  { id: 'banarasi', label: 'Banarasi Silk' },
  { id: 'organza', label: 'Organza Sarees' },
  { id: 'linen', label: 'Linen Sarees' },
  { id: 'narayanpet', label: 'Narayanpet Handlooms' },
  { id: 'bridal', label: 'Bridal Wear' },
  { id: 'fancy', label: 'Fancy & Designer' },
];

/* ─── Page Component ──────────────────────────────────── */
export default function StorefrontPage() {
  const router = useRouter();

  const [products, setProducts]                 = useState<Product[]>([]);
  const [loading, setLoading]                   = useState(true);
  const [categories, setCategories]             = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart]                         = useState<{product:Product;quantity:number}[]>([]);
  const [currentUser, setCurrentUser]           = useState<User|null>(null);

  // Drag-to-Scroll State for Saree Product Track
  const [isDragActive, setIsDragActive] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragScrollLeft, setDragScrollLeft] = useState(0);

  const handleTrackMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragActive(true);
    setDragStartX(e.pageX - e.currentTarget.offsetLeft);
    setDragScrollLeft(e.currentTarget.scrollLeft);
  };

  const handleTrackMouseUp = () => {
    setIsDragActive(false);
  };

  const handleTrackMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragActive) return;
    e.preventDefault();
    const x = e.pageX - e.currentTarget.offsetLeft;
    const walk = (x - dragStartX) * 1.8;
    e.currentTarget.scrollLeft = dragScrollLeft - walk;
  };
  const [isAuthOpen, setIsAuthOpen]             = useState(false);
  const [selectedProduct, setSelectedProduct]   = useState<Product|null>(null);
  const [isCheckingAuth, setIsCheckingAuth]     = useState(true);

  /* ── Auth ─────────────────────────────────────────── */
  const checkAuthAndRoute = useCallback(async () => {
    const token = getAuthToken();
    if (!token) { setCurrentUser(null); setIsCheckingAuth(false); fetchProducts('All'); return; }
    try {
      const res = await api.get('/api/auth/me');
      const user: User = res.data.user;
      setCurrentUser(user);
      if (user.role === 'SUPER_ADMIN') { router.push('/super-admin'); return; }
      if (user.role === 'PARTNER')     { router.push('/partner');     return; }
      setIsCheckingAuth(false);
      fetchProducts('All');
    } catch {
      removeAuthToken(); setCurrentUser(null); setIsCheckingAuth(false); fetchProducts('All');
    }
  }, [router]);

const FALLBACK_SAREES: Product[] = [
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

  const fetchProducts = async (catId: string) => {
    setLoading(true);
    try {
      const params: Record<string,string> = {};
      if (catId !== 'All') params.category_id = catId;
      const res = await api.get('/api/products', { params });
      const fetched = res.data.products || [];
      setProducts(fetched.length > 0 ? fetched : FALLBACK_SAREES);
    } catch {
      setProducts(FALLBACK_SAREES);
    }
    finally { setLoading(false); }
  };

  const syncCart = useCallback(() => {
    setCart(getCart());
  }, []);

  useEffect(() => {
    checkAuthAndRoute();
    syncCart();
    window.addEventListener('omni_cart_updated', syncCart);
    api.get('/api/v1/categories').then(r => setCategories(r.data)).catch(()=>{});
    return () => window.removeEventListener('omni_cart_updated', syncCart);
  }, [checkAuthAndRoute, syncCart]);

  useEffect(() => {
    if (!isCheckingAuth) fetchProducts(selectedCategory);
  }, [selectedCategory, isCheckingAuth]);

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  /* ── Cart ─────────────────────────────────────────── */
  const handleAddToCart = (product: Product) => {
    addToCartHelper(product, 1);
    setIsCartDrawerOpen(true);
  };

  const handleLogout = () => { removeAuthToken(); setCurrentUser(null); router.push('/sign-in'); };
  const cartCount    = cart.reduce((s, i) => s + i.quantity, 0);
  const cartTotal    = cart.reduce((s, i) => {
    const p = typeof i.product.price === 'number' ? i.product.price : parseFloat(i.product.price || '0');
    return s + (p * i.quantity);
  }, 0);

  const handleCategorySelect = (slug: string) => {
    const cat = categories.find(c => c.slug === slug);
    const id  = cat ? cat.id : 'All';
    setSelectedCategory(id);
    setTimeout(() => document.getElementById('shop')?.scrollIntoView({behavior:'smooth'}), 80);
  };

  /* ── Loading screen ───────────────────────────────── */
  if (isCheckingAuth) {
    return (
      <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'#fff'}}>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'14px'}}>
          <div style={{width:'40px',height:'40px',border:'2px solid #e0d4b0',borderTopColor:'#B8860B',borderRadius:'50%',animation:'spin .8s linear infinite'}} />
          <span style={{fontFamily:'Georgia,serif',fontSize:'12px',color:'#9b948d',letterSpacing:'2px',textTransform:'uppercase'}}>Loading…</span>
        </div>
      </div>
    );
  }

  /* ════════════════════════════════════════════════════ */
  return (
    <div style={{minHeight:'100vh',display:'flex',flexDirection:'column',background:'#fff'}}>

      <Navbar
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
        onCategorySelect={handleCategorySelect}
        onOpenCart={() => setIsCartDrawerOpen(true)}
      />

      {/* ═══════════════ ALL CSS ═══════════════════════ */}
      <style>{`

        /* ── Marquee ──────────────────────────── */
        @keyframes marqueeScroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        .ms-marquee{display:flex;animation:marqueeScroll 32s linear infinite;white-space:nowrap}

        /* ── Shimmer ──────────────────────────── */
        @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
        .ms-skel{background:linear-gradient(90deg,#f5f0e8,#fffaf5,#f5f0e8);background-size:200% 100%;animation:shimmer 1.5s infinite}

        /* ── HERO — Missamma style: padded container + rounded corners ── */
        .ms-hero-wrap{
          background:#fff;
          padding:24px clamp(36px,4.5vw,68px) 0;
          margin-top: 12px;
          width:100%;box-sizing:border-box;
        }
        .ms-hero-banner{
          border-radius:14px;
          overflow:hidden;
          line-height:0;
          box-shadow:0 4px 24px rgba(0,0,0,0.10);
        }
        .ms-hero-bg{
          width:100%;
          min-height:520px;
          max-height:620px;
          display:block;
          object-fit:cover;
        }
        @media(max-width:600px){
          .ms-hero-wrap{padding:10px 12px 0}
          .ms-hero-banner{border-radius:10px}
        }
        .ms-hero-left{max-width:560px;flex:0 1 560px}
        .ms-hero-pill{
          display:inline-flex;align-items:center;gap:8px;
          background:rgba(248,231,185,.12);border:1px solid rgba(248,231,185,.35);
          border-radius:999px;padding:6px 14px;margin-bottom:22px;
        }
        .ms-hero-pill span{font-size:9px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#F8E7B9;font-family:Arial,sans-serif}
        .ms-hero-h1{
          font-family:Georgia,'Times New Roman',serif;
          font-size:clamp(32px,5vw,64px);font-weight:400;
          color:#fff;line-height:1.06;margin:0 0 22px;letter-spacing:-1px;
        }
        .ms-hero-h1 em{color:#F8E7B9;font-style:normal}
        .ms-hero-sub{
          font-family:Arial,sans-serif;font-size:clamp(12px,1.4vw,14px);
          color:rgba(255,255,255,.80);max-width:420px;line-height:1.85;margin:0 0 32px;
        }
        .ms-hero-btns{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
        .ms-hero-btn-primary{
          display:inline-flex;align-items:center;gap:8px;
          padding:14px 30px;background:#B8860B;color:#fff;
          font-family:Arial,sans-serif;font-weight:800;font-size:11px;
          letter-spacing:1.2px;text-transform:uppercase;text-decoration:none;
          box-shadow:0 8px 28px rgba(184,134,11,.40);transition:all .25s ease;
        }
        .ms-hero-btn-primary:hover{background:#a07609;transform:translateY(-2px)}
        .ms-hero-btn-outline{
          display:inline-flex;align-items:center;gap:8px;
          padding:13px 28px;background:transparent;color:#fff;
          font-family:Arial,sans-serif;font-weight:800;font-size:11px;
          letter-spacing:1.2px;text-transform:uppercase;text-decoration:none;
          border:1px solid rgba(255,255,255,.55);transition:all .25s ease;
        }
        .ms-hero-btn-outline:hover{border-color:#F8E7B9;color:#F8E7B9}
        .ms-hero-stats{display:flex;flex-direction:column;gap:12px;flex:0 0 auto}
        .ms-stat-card{
          display:flex;align-items:center;gap:14px;padding:14px 18px;
          background:rgba(255,255,255,.10);backdrop-filter:blur(10px);
          border:1px solid rgba(255,255,255,.20);min-width:190px;
        }
        .ms-stat-icon{
          width:36px;height:36px;border-radius:50%;flex-shrink:0;
          background:rgba(184,134,11,.25);border:1px solid rgba(184,134,11,.45);
          display:flex;align-items:center;justify-content:center;
          color:#F8E7B9;font-size:14px;
        }
        .ms-stat-num{font-family:Georgia,serif;font-size:20px;font-weight:400;color:#fff;line-height:1;margin-bottom:3px}
        .ms-stat-lbl{font-family:Arial,sans-serif;font-size:10px;font-weight:600;color:rgba(255,255,255,.65);text-transform:uppercase;letter-spacing:1px}
        .ms-hero-scroll{
          position:absolute;bottom:28px;left:50%;transform:translateX(-50%);z-index:3;
          display:flex;flex-direction:column;align-items:center;gap:6px;opacity:.55;
        }
        .ms-hero-scroll span{font-family:Arial,sans-serif;font-size:9px;letter-spacing:2px;color:#fff;text-transform:uppercase}
        .ms-hero-scroll-line{width:1px;height:36px;background:linear-gradient(to bottom,rgba(255,255,255,.8),rgba(255,255,255,0))}
        @media(max-width:900px){.ms-hero-stats{display:none!important}}

        /* ── MARQUEE BAR ──────────────────────── */
        .ms-ticker{background:#1f1f1f;padding:13px 0;overflow:hidden}
        .ms-ticker-item{
          display:inline-flex;align-items:center;gap:10px;margin-right:44px;
          color:rgba(248,231,185,.88);font-family:Arial,sans-serif;
          font-weight:700;text-transform:uppercase;letter-spacing:2px;font-size:10px;
        }
        .ms-ticker-dot{color:#B8860B;font-size:10px}

        /* ── SECTION SHARED ───────────────────── */
        .ms-section{width:100%;overflow:hidden}
        .ms-container{max-width:1140px;margin:0 auto}
        .ms-sec-head{text-align:center;margin-bottom:40px}
        .ms-sec-eye{
          font-family:Arial,sans-serif;font-size:9px;font-weight:800;
          letter-spacing:3.5px;text-transform:uppercase;color:#B8860B;
          margin-bottom:10px;display:block;
        }
        .ms-sec-h2{
          font-family:Georgia,'Times New Roman',serif;
          font-size:clamp(22px,3vw,32px);font-weight:400;color:#171717;
          margin:0 0 12px;letter-spacing:-.5px;
        }
        .ms-ornament{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:8px}
        .ms-ornament-line{height:1px;width:36px;background:#B8860B}
        .ms-ornament-star{color:#B8860B;font-size:12px}

        /* ── WEAVE OF THE MONTH ───────────────── */
        .sp-weave-month{background:#fff;padding:62px 20px 72px}
        .sp-weave-wrap{display:grid;grid-template-columns:1fr 1fr 1.15fr;gap:16px;align-items:center}
        .sp-weave-img{overflow:hidden;background:#F8E7B9;box-shadow:0 18px 45px rgba(0,0,0,.08)}
        .sp-weave-img img{width:100%;height:100%;display:block;object-fit:cover;transition:transform .7s ease}
        .sp-weave-img:hover img{transform:scale(1.06)}
        .sp-img-one{height:285px}
        .sp-img-two{height:285px;margin-top:38px}
        .sp-weave-content{padding-left:55px}
        .sp-weave-content h3{
          margin:0 0 22px;font-family:Georgia,'Times New Roman',serif;
          font-size:26px;line-height:1.08;font-weight:400;color:#221818;
        }
        .sp-weave-content p{
          max-width:390px;margin:0 0 26px;
          font-family:Arial,sans-serif;font-size:12px;line-height:2;color:#4d4d4d;
        }
        .sp-weave-links{display:flex;flex-direction:column;gap:14px}
        .sp-weave-link{
          position:relative;display:inline-flex;align-items:center;gap:12px;
          width:max-content;font-family:Arial,sans-serif;font-size:9px;font-weight:800;
          letter-spacing:.7px;text-transform:uppercase;color:#111;
          text-decoration:none;background:none;border:none;cursor:pointer;padding:0;transition:.3s ease;
        }
        .sp-weave-link::before{content:'';width:34px;height:1px;background:#B8860B;transition:.3s ease}
        .sp-weave-link:hover{color:#F60944}
        .sp-weave-link:hover::before{width:48px;background:#F60944}
        @media(max-width:991px){
          .sp-weave-wrap{grid-template-columns:1fr 1fr}
          .sp-weave-content{grid-column:1/-1;padding-left:0;text-align:center;margin-top:24px}
          .sp-weave-links{align-items:center}
        }
        @media(max-width:600px){
          .sp-weave-wrap{grid-template-columns:1fr}
          .sp-img-two{display:none}
          .sp-img-one{height:240px;margin-top:0}
        }

        /* ── COLLECTION CARDS ─────────────────── */
        .sp-collection-cards{background:#fff;padding:0 20px 68px}
        .sp-card-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
        .sp-lux-card{
          position:relative;display:block;height:405px;overflow:hidden;
          text-decoration:none;background:#F8E7B9;
          box-shadow:0 18px 45px rgba(0,0,0,.08);border:none;padding:0;cursor:pointer;
          text-align:left;width:100%;
        }
        .sp-lux-card img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .8s ease}
        .sp-lux-card:hover img{transform:scale(1.08)}
        .sp-card-overlay{
          position:absolute;inset:0;z-index:1;
          background:linear-gradient(to top,rgba(0,0,0,.78),rgba(0,0,0,.28) 46%,rgba(0,0,0,.04));
          transition:background .4s ease;
        }
        .sp-lux-card:hover .sp-card-overlay{
          background:linear-gradient(to top,rgba(184,134,11,.74),rgba(0,0,0,.26) 48%,rgba(0,0,0,.05));
        }
        .sp-card-text{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:28px 28px 32px;color:#fff}
        .sp-card-text span{
          display:block;margin-bottom:8px;
          font-family:Arial,sans-serif;font-size:9px;font-weight:800;
          letter-spacing:3.5px;text-transform:uppercase;color:rgba(248,231,185,.9);
        }
        .sp-card-text h3{
          margin:0 0 14px;font-family:Georgia,'Times New Roman',serif;
          font-size:clamp(20px,2.4vw,28px);font-weight:400;color:#fff;line-height:1.08;
        }
        .sp-card-text p{
          margin:0;font-family:Arial,sans-serif;font-size:10px;font-weight:800;
          letter-spacing:.8px;text-transform:uppercase;color:rgba(255,255,255,.9);
        }
        @media(max-width:900px){.sp-card-grid{grid-template-columns:1fr 1fr}}
        @media(max-width:600px){.sp-card-grid{grid-template-columns:1fr}.sp-lux-card{height:300px}}

        /* ── FABRIC CURATIONS ─────────────────── */
        .sp-fabric-curations{background:#fff;padding:0 20px 68px}
        .sp-fab-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
        .sp-fab-tile{
          position:relative;overflow:hidden;cursor:pointer;background:#f5ede2;
          border:none;padding:0;display:block;aspect-ratio:1;width:100%;
        }
        .sp-fab-tile img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .65s ease,filter .65s ease}
        .sp-fab-tile:hover img{transform:scale(1.1);filter:saturate(1.08)}
        .sp-fab-overlay{position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,.1),rgba(0,0,0,.55));transition:background .3s}
        .sp-fab-tile:hover .sp-fab-overlay{background:linear-gradient(to bottom,rgba(184,134,11,.18),rgba(184,134,11,.65))}
        .sp-fab-inner{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center}
        .sp-fab-icon{
          width:34px;height:34px;border-radius:50%;border:1.5px solid rgba(255,255,255,.85);
          display:flex;align-items:center;justify-content:center;
          font-size:15px;color:#fff;margin-bottom:9px;transition:.3s;
        }
        .sp-fab-tile:hover .sp-fab-icon{background:#F8E7B9;color:#B8860B;border-color:#F8E7B9}
        .sp-fab-label{font-family:Georgia,'Times New Roman',serif;font-size:clamp(12px,1.2vw,15px);font-weight:400;color:#fff;letter-spacing:1.5px;text-shadow:0 2px 10px rgba(0,0,0,.4)}
        @media(max-width:900px){.sp-fab-grid{grid-template-columns:repeat(3,1fr)}}
        @media(max-width:600px){.sp-fab-grid{grid-template-columns:repeat(2,1fr)}}

        /* ── BEST SELLERS ─────────────────────── */
        .ms-bs-section{background:#fff;padding:56px 20px 80px}
        .ms-ru-section{background:#FFFDF8;padding:64px 20px 80px;border-top:1px solid #F4E3C5;border-bottom:1px solid #F4E3C5;margin:48px 0}
        .classy-horizontal-slider::-webkit-scrollbar { height: 6px; }
        .classy-horizontal-slider::-webkit-scrollbar-track { background: #F7F3E9; border-radius: 999px; }
        .classy-horizontal-slider::-webkit-scrollbar-thumb { background: #B8860B; border-radius: 999px; }
        .classy-horizontal-slider::-webkit-scrollbar-thumb:hover { background: #966D09; }
        .ms-bs-head{
          display:flex;align-items:flex-end;justify-content:space-between;gap:20px;
          padding-bottom:20px;border-bottom:1px solid #ececec;margin-bottom:24px;
        }
        .ms-bs-left span{
          display:block;margin-bottom:10px;font-family:Arial,sans-serif;
          font-size:9px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#B8860B;
        }
        .ms-bs-left h2{
          font-family:Georgia,'Times New Roman',serif;
          font-size:clamp(26px,3vw,42px);font-weight:400;color:#171717;margin:0;letter-spacing:-1px;
        }
        .ms-bs-viewall{
          font-family:Arial,sans-serif;font-size:11px;font-weight:700;color:#1f1f1f;
          background:none;border:none;border-bottom:1px solid #1f1f1f;
          padding-bottom:2px;cursor:pointer;transition:all .2s;white-space:nowrap;
        }
        .ms-bs-viewall:hover{color:#F60944;border-bottom-color:#F60944}
        .ms-cat-chips{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:28px}
        .ms-chip{
          background:none;border:1px solid #e0e0e0;font-family:Arial,sans-serif;
          font-size:11px;font-weight:600;color:#555;padding:7px 16px;
          cursor:pointer;transition:all .2s;text-transform:uppercase;letter-spacing:.5px;
        }
        .ms-chip:hover{border-color:#B8860B;color:#B8860B}
        .ms-chip.active{background:#1f1f1f;border-color:#1f1f1f;color:#fff}
        .ms-prod-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}
        @media(max-width:1100px){.ms-prod-grid{grid-template-columns:repeat(3,1fr)}}
        @media(max-width:768px){.ms-prod-grid{grid-template-columns:repeat(2,1fr);gap:14px}}
        @media(max-width:480px){.ms-prod-grid{grid-template-columns:1fr}}

        /* ── TRUST STRIP ──────────────────────── */
        .ms-trust{background:#fffaf5;border-top:1px solid rgba(184,134,11,.1);border-bottom:1px solid rgba(184,134,11,.1);padding:44px 20px}
        .ms-trust-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;max-width:1000px;margin:0 auto;text-align:center}
        .ms-trust-icon{font-size:22px;color:#B8860B;margin-bottom:12px}
        .ms-trust-title{font-family:Georgia,serif;font-size:15px;font-weight:400;color:#1a1a1a;margin:0 0 8px}
        .ms-trust-desc{font-family:Arial,sans-serif;font-size:12px;color:#7a7265;line-height:1.65;margin:0}
        @media(max-width:768px){.ms-trust-grid{grid-template-columns:repeat(2,1fr)}}

        /* ── FOOTER ───────────────────────────── */
        .ms-footer{background:#171717;color:#ccc}
        .ms-footer-main{max-width:1200px;margin:0 auto;padding:64px 20px 48px}
        .ms-footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1.4fr;gap:48px;padding-bottom:48px;border-bottom:1px solid rgba(255,255,255,.07)}
        .ms-footer-brand-name{font-family:Georgia,serif;font-size:20px;font-weight:400;color:#fff;letter-spacing:3px;text-transform:uppercase;margin:0 0 3px}
        .ms-footer-brand-sub{font-family:Arial,sans-serif;font-size:7px;font-weight:700;color:#B8860B;letter-spacing:4px;text-transform:uppercase;margin:0 0 20px}
        .ms-footer-about{font-family:Arial,sans-serif;font-size:12px;color:rgba(255,255,255,.5);line-height:1.8;max-width:270px;margin:0 0 24px}
        .ms-footer-socials{display:flex;gap:10px}
        .ms-footer-social{
          width:36px;height:36px;border-radius:50%;
          background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.1);
          display:flex;align-items:center;justify-content:center;
          color:#aaa;transition:all .2s;text-decoration:none;
        }
        .ms-footer-social:hover{background:#B8860B;border-color:#B8860B;color:#fff}
        .ms-footer-col-title{font-family:Arial,sans-serif;font-size:10px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#B8860B;margin:0 0 20px}
        .ms-footer-links{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
        .ms-footer-link-btn{
          font-family:Arial,sans-serif;font-size:12px;color:rgba(255,255,255,.55);
          background:none;border:none;cursor:pointer;padding:0;text-align:left;transition:color .2s;text-decoration:none;display:block;
        }
        .ms-footer-link-btn:hover{color:#B8860B}
        .ms-footer-contact-row{display:flex;align-items:flex-start;gap:10px;margin-bottom:14px}
        .ms-footer-contact-icon{width:14px;height:14px;color:#B8860B;flex-shrink:0;margin-top:2px}
        .ms-footer-contact-text{font-family:Arial,sans-serif;font-size:12px;color:rgba(255,255,255,.55);line-height:1.55}
        .ms-footer-wa{
          display:inline-flex;align-items:center;gap:8px;margin-top:20px;
          padding:10px 18px;background:#25D366;color:#fff;border-radius:2px;
          font-family:Arial,sans-serif;font-size:11px;font-weight:800;
          letter-spacing:.5px;text-decoration:none;
        }
        .ms-footer-bottom{max-width:1200px;margin:0 auto;padding:20px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px}
        .ms-footer-copy{font-family:Arial,sans-serif;font-size:11px;color:rgba(255,255,255,.3);margin:0}
        .ms-footer-legal{display:flex;gap:20px}
        .ms-footer-legal a{font-family:Arial,sans-serif;font-size:11px;color:rgba(255,255,255,.3);text-decoration:none;transition:color .2s}
        .ms-footer-legal a:hover{color:rgba(255,255,255,.65)}
        @media(max-width:900px){.ms-footer-grid{grid-template-columns:1fr 1fr}}
        @media(max-width:600px){.ms-footer-grid{grid-template-columns:1fr;gap:32px}}

        @keyframes fadeInRight{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:translateX(0)}}

        /* ── BRIDAL TROUSSEAU BANNER ────────────── */
        .ms-bridal-banner{position:relative;width:100%;max-width:1140px;margin:56px auto;height:420px;border-radius:12px;overflow:hidden;border:1px solid rgba(212,175,55,.35);box-shadow:0 20px 50px rgba(0,0,0,.16)}
        .ms-bridal-bg{width:100%;height:100%;object-fit:cover;object-position:center 30%;display:block;transition:transform .8s ease}
        .ms-bridal-banner:hover .ms-bridal-bg{transform:scale(1.04)}
        .ms-bridal-overlay{position:absolute;inset:0;background:radial-gradient(circle,rgba(20,5,5,.35) 0%,rgba(15,3,3,.72) 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;padding:32px}
        .ms-bridal-title{font-family:Georgia,'Times New Roman',serif;font-size:clamp(36px,5vw,60px);font-weight:300;color:#FFFDF6;margin:0 0 10px;letter-spacing:-.5px;text-shadow:0 4px 16px rgba(0,0,0,.4)}
        .ms-bridal-sub{font-family:Arial,sans-serif;font-size:11px;font-weight:800;letter-spacing:4px;text-transform:uppercase;color:#D4AF37;margin:0;text-shadow:0 2px 10px rgba(0,0,0,.5)}
        .ms-bridal-line{width:56px;height:2px;background:linear-gradient(to right,#B8860B,#F8E7B9,#B8860B);margin-top:16px}

        /* ── RECENTLY UNVEILED ──────────────────── */
        .ms-ru-section{background:#fff;padding:48px 20px 64px}
        .ms-ru-head{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:28px}
        .ms-ru-left span{display:block;margin-bottom:8px;font-family:Arial,sans-serif;font-size:9px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#B8860B}
        .ms-ru-left h2{font-family:Georgia,serif;font-size:clamp(26px,3vw,40px);font-weight:400;color:#171717;margin:0}
        .ms-ru-link{font-family:Arial,sans-serif;font-size:11px;font-weight:700;color:#1f1f1f;border:none;background:none;border-bottom:1px solid #1f1f1f;padding-bottom:2px;text-decoration:none;cursor:pointer;transition:all .2s}
        .ms-ru-link:hover{color:#F60944;border-color:#F60944}

        /* ── THE MONSOON EDIT ────────────────────── */
        .ms-monsoon-section{background:#faf9f5;padding:64px 20px}
        .ms-monsoon-grid{display:grid;grid-template-columns:1fr 1fr;gap:28px;max-width:1140px;margin:0 auto}
        .ms-monsoon-card{position:relative;height:380px;border-radius:4px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.08)}
        .ms-monsoon-card img{width:100%;height:100%;object-fit:cover;transition:transform .7s ease}
        .ms-monsoon-card:hover img{transform:scale(1.06)}
        .ms-monsoon-overlay{position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.75),rgba(0,0,0,.2));display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;padding:32px}
        @media(max-width:768px){.ms-monsoon-grid{grid-template-columns:1fr}}

      `}</style>

      <main style={{flex:1}}>

        {/* ══ 1. HERO — Aashadam Sale banner, rounded corners ══ */}
        <div className="ms-hero-wrap">
          <div className="ms-hero-banner">
            <img
              className="ms-hero-bg"
              src="/aashadam-hero.png"
              alt="Missamma Aashadam Sale — Flat 90% OFF on 2nd Saree"
            />
          </div>
        </div>



        {/* ══ 3. ASHADAM OFFER ══════════════════════════ */}
        <section id="sale" style={{background:'#fff',padding:'56px 20px 8px'}}>
          <div style={{maxWidth:'1180px',margin:'0 auto'}}>
            <OfferCalculator />
          </div>
        </section>

        {/* ══ 4. WEAVE OF THE MONTH ═════════════════════ */}
        <section className="sp-weave-month ms-section">
          <div className="ms-container">
            {/* Section header */}
            <div className="ms-sec-head">
              <span className="ms-sec-eye">FEATURED</span>
              <h2 className="ms-sec-h2">WEAVE OF THE MONTH</h2>
              <div className="ms-ornament">
                <div className="ms-ornament-line" style={{background:'linear-gradient(to right,transparent,#B8860B)'}} />
                <span className="ms-ornament-star">✦</span>
                <div className="ms-ornament-line" style={{background:'linear-gradient(to left,transparent,#B8860B)'}} />
              </div>
              <p style={{fontFamily:'Arial,sans-serif',fontSize:'8px',fontWeight:600,letterSpacing:'4px',textTransform:'uppercase',color:'#7A6A48',marginTop:'10px'}}>
                THE ROYAL MANGALAGIRI PATTU
              </p>
            </div>

            <div className="sp-weave-wrap">
              <div className="sp-weave-img sp-img-one">
                <img src="/weave-cloth-1.png" alt="Mangalagiri Pattu Saree Cloth Material" loading="lazy" />
              </div>
              <div className="sp-weave-img sp-img-two">
                <img src="/weave-cloth-2.png" alt="Handwoven Silk Zari Pallu Cloth Texture" loading="lazy" />
              </div>
              <div className="sp-weave-content">
                <h3>Tradition in every weave:<br />The Mangalagiri Pattu Legacy</h3>
                <p>
                  Celebrated for its timeless elegance, our featured Mangalagiri Pattu is handwoven by skilled artisans using the finest cotton and silk yarns, adorned with its signature zari borders and distinctive Nizam-inspired craftsmanship. Every saree is a testament to generations of weaving heritage, taking days of meticulous handcrafting to bring its understated beauty to life.
                </p>
                <div className="sp-weave-links">
                  <button className="sp-weave-link" onClick={() => handleCategorySelect('mangalagiri')}>
                    Shop Mangalagiri Pattu
                  </button>
                  <button className="sp-weave-link" onClick={() => handleCategorySelect('kanchi')}>
                    Shop Kanchi Silk
                  </button>
                  <button className="sp-weave-link" onClick={() => handleCategorySelect('kota')}>
                    Shop Kota Sarees
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══ 5. COLLECTION CARDS ═══════════════════════ */}
        <section className="sp-collection-cards ms-section">
          <div className="ms-container">
            <div className="ms-sec-head">
              <span className="ms-sec-eye">CURATED FOR YOU</span>
              <h2 className="ms-sec-h2">OUR COLLECTIONS</h2>
              <div className="ms-ornament">
                <div className="ms-ornament-line" style={{background:'linear-gradient(to right,transparent,#B8860B)'}} />
                <span className="ms-ornament-star">✦</span>
                <div className="ms-ornament-line" style={{background:'linear-gradient(to left,transparent,#B8860B)'}} />
              </div>
            </div>

            <div className="sp-card-grid">
              {COLLECTION_CARDS.map(card => (
                <button
                  key={card.slug}
                  className="sp-lux-card"
                  onClick={() => router.push(`/collection/${card.slug}`)}
                >
                  <img
                    src={card.img}
                    alt={card.title}
                    loading="lazy"
                    style={{ objectPosition: card.pos || 'center center' }}
                  />
                  <div className="sp-card-overlay" />
                  <div className="sp-card-text">
                    <span>{card.label}</span>
                    <h3>{card.title}</h3>
                    <p>Explore Now →</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ══ 6. FABRIC CURATIONS ═══════════════════════ */}
        <section className="sp-fabric-curations ms-section">
          <div className="ms-container">
            <div className="ms-sec-head">
              <span className="ms-sec-eye">BROWSE BY FABRIC</span>
              <h2 className="ms-sec-h2">FABRIC CURATIONS</h2>
              <div className="ms-ornament">
                <div className="ms-ornament-line" style={{background:'linear-gradient(to right,transparent,#B8860B)'}} />
                <span className="ms-ornament-star">✦</span>
                <div className="ms-ornament-line" style={{background:'linear-gradient(to left,transparent,#B8860B)'}} />
              </div>
            </div>

            <div className="sp-fab-grid">
              {FABRIC_TILES.map(tile => (
                <button key={tile.slug} className="sp-fab-tile" onClick={() => router.push(`/collection/${tile.slug}`)}>
                  <img 
                    src={tile.img} 
                    alt={tile.label} 
                    loading="lazy" 
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=600&auto=format&fit=crop';
                    }}
                  />
                  <div className="sp-fab-overlay" />
                  <div className="sp-fab-inner">
                    <div className="sp-fab-icon">{tile.icon}</div>
                    <h3 className="sp-fab-label">{tile.label}</h3>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ══ 7. BEST SELLERS ═══════════════════════════ */}
        <section id="shop" className="ms-bs-section">
          <div className="ms-container">
            {/* Heading row with Scroll Control Arrows */}
            <div className="ms-bs-head flex items-center justify-between">
              <div className="ms-bs-left space-y-1">
                <span className="text-[10px] font-sans font-bold tracking-[4px] uppercase text-[#B8860B]">MOST COVETED</span>
                <h2 className="font-serif text-3xl font-bold text-slate-900">Best Sellers</h2>
              </div>

              <div className="flex items-center gap-4">
                <button 
                  className="ms-bs-viewall text-xs font-bold text-slate-600 hover:text-[#E6004C] transition-colors cursor-pointer flex items-center gap-1" 
                  onClick={() => handleCategorySelect('All')}
                >
                  <span>View all best sellers</span>
                  <span>→</span>
                </button>

                {/* Left / Right Scroll Control Buttons */}
                <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      const track = document.getElementById('bs-scroll-track');
                      if (track) track.scrollBy({ left: -340, behavior: 'smooth' });
                    }}
                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700 font-bold flex items-center justify-center transition-all shadow-2xs cursor-pointer text-sm"
                    title="Scroll Left"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const track = document.getElementById('bs-scroll-track');
                      if (track) track.scrollBy({ left: 340, behavior: 'smooth' });
                    }}
                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700 font-bold flex items-center justify-center transition-all shadow-2xs cursor-pointer text-sm"
                    title="Scroll Right"
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>

            {/* Category chips (Fully visible responsive wrap layout) */}
            <div className="flex flex-wrap items-center gap-2 pb-2 pt-2 max-w-full my-4">
              {BEST_SELLER_CATEGORIES.map(cat => {
                const isActive = selectedCategory === cat.id || (selectedCategory === 'All' && cat.id === 'All');
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full font-sans text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#1B3B22] text-white shadow-sm scale-105'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200/80'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Products Horizontal Slider (Edge-Peeking 100% Match) */}
            {loading ? (
              <div className="flex gap-6 overflow-hidden">
                {[1,2,3,4].map(i => (
                  <div key={i} className="min-w-[270px] h-[400px] bg-slate-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div style={{textAlign:'center',padding:'60px 0'}}>
                <p style={{fontFamily:'Georgia,serif',fontSize:'18px',color:'#9b948d',fontStyle:'italic',marginBottom:'16px'}}>
                  No sarees found in this collection.
                </p>
                <button
                  onClick={() => setSelectedCategory('All')}
                  style={{padding:'10px 24px',background:'#1f1f1f',color:'#fff',border:'none',cursor:'pointer',fontFamily:'Arial,sans-serif',fontSize:'11px',fontWeight:800,letterSpacing:'1px',textTransform:'uppercase'}}
                >View All</button>
              </div>
            ) : (
              <div className="relative group/bs">
                {/* Scroll Track with Drag-to-Scroll Support */}
                <div 
                  id="bs-scroll-track"
                  onMouseDown={handleTrackMouseDown}
                  onMouseLeave={handleTrackMouseUp}
                  onMouseUp={handleTrackMouseUp}
                  onMouseMove={handleTrackMouseMove}
                  className="flex gap-6 overflow-x-auto pb-10 pt-2 scroll-smooth select-none cursor-grab active:cursor-grabbing classy-horizontal-slider"
                >
                  {products.map(product => (
                    <div key={product.id} className="min-w-[260px] sm:min-w-[280px] max-w-[290px] shrink-0">
                      <ProductCard
                        product={product}
                        onAddToCart={handleAddToCart}
                        onViewDetails={setSelectedProduct}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ══ 8. THE BRIDAL TROUSSEAU BANNER (Reference Image 1) ═════════ */}
        <section className="ms-section" style={{ padding: '0 20px' }}>
          <div className="ms-bridal-banner">
            <img
              src="/bridal-trousseau.png"
              alt="The Bridal Trousseau — Curated Excellence for Your Special Day"
              className="ms-bridal-bg"
            />
            <div className="ms-bridal-overlay">
              <h2 className="ms-bridal-title">The Bridal Trousseau</h2>
              <p className="ms-bridal-sub">Curated Excellence for Your Special Day</p>
              <div className="ms-bridal-line" />
            </div>
          </div>
        </section>

        {/* ══ 9. RECENTLY UNVEILED (Reference Image 2) ═══════════════════ */}
        <section className="ms-ru-section ms-section">
          <div className="ms-container">
            <div className="ms-ru-head">
              <div className="ms-ru-left">
                <span>MOST COVETED</span>
                <h2>Recently Unveiled</h2>
              </div>
              <button className="ms-ru-link" onClick={() => setSelectedCategory('All')}>
                View All Recently Added →
              </button>
            </div>

            {loading ? (
              <div className="flex gap-6 overflow-hidden">
                {[1,2,3,4].map(i => (
                  <div key={i} className="min-w-[270px] h-[380px] bg-slate-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div 
                className="flex gap-6 overflow-x-auto pb-10 pt-2 scroll-smooth select-none cursor-grab active:cursor-grabbing classy-horizontal-slider"
              >
                {products.map(product => (
                  <div key={product.id} className="min-w-[260px] sm:min-w-[280px] max-w-[290px] shrink-0">
                    <ProductCard
                      product={product}
                      onAddToCart={handleAddToCart}
                      onViewDetails={setSelectedProduct}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ══ 10. THE MONSOON EDIT (Reference Image 3) ═══════════════════ */}
        <section className="ms-monsoon-section ms-section">
          <div className="ms-container">
            <div className="ms-sec-head">
              <span className="ms-sec-eye">SEASONAL HUES</span>
              <h2 className="ms-sec-h2">The Monsoon Edit</h2>
              <div className="ms-ornament">
                <div className="ms-ornament-line" style={{background:'linear-gradient(to right,transparent,#B8860B)'}} />
                <span className="ms-ornament-star">✦</span>
                <div className="ms-ornament-line" style={{background:'linear-gradient(to left,transparent,#B8860B)'}} />
              </div>
            </div>

            <div className="ms-monsoon-grid">
              <div className="ms-monsoon-card group">
                <img src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=800&auto=format&fit=crop" alt="Kalamkari Sarees" />
                <div className="ms-monsoon-overlay">
                  <span className="text-2xl mb-2">🎨</span>
                  <h3 className="font-serif text-3xl font-light mb-2">Kalamkari</h3>
                  <p className="text-xs max-w-xs text-slate-200 uppercase tracking-widest leading-relaxed mb-6">
                    PAINTED HERITAGE A BEAUTIFUL EXPRESSION OF CULTURE AND CREATIVITY, OUR KALAMKARI SAREES BLEND ARTISTIC TRADITION WITH GRACEFUL ELEGANCE.
                  </p>
                  <button onClick={() => handleCategorySelect('mangalagiri')} className="px-6 py-2.5 bg-[#FFFDF6] text-black font-semibold text-xs rounded-sm hover:bg-white transition-all shadow-md">
                    Shop Now
                  </button>
                </div>
              </div>

              <div className="ms-monsoon-card group">
                <img src="https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=800&auto=format&fit=crop" alt="Mul Mul Sarees" />
                <div className="ms-monsoon-overlay">
                  <span className="text-2xl mb-2">🌸</span>
                  <h3 className="font-serif text-3xl font-light mb-2">Mul Mul</h3>
                  <p className="text-xs max-w-xs text-slate-200 uppercase tracking-widest leading-relaxed mb-6">
                    CLOUD-LIGHT ELEGANCE DELICATELY WOVEN FOR ALL-DAY COMFORT, THESE SOFT DRAPES MOVE WITH EASE AND CELEBRATE SIMPLE SOPHISTICATION.
                  </p>
                  <button onClick={() => handleCategorySelect('mangalagiri')} className="px-6 py-2.5 bg-[#FFFDF6] text-black font-semibold text-xs rounded-sm hover:bg-white transition-all shadow-md">
                    Shop Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══ 11. WORDS OF APPRECIATION (Reference Image 4) ══════════════ */}
        <section className="ms-ru-section ms-section" style={{ background: '#fff' }}>
          <div className="ms-container text-center">
            <div className="ms-sec-head">
              <span className="ms-sec-eye">CONNOISSEUR VOICES</span>
              <h2 className="ms-sec-h2">Words Of Appreciation</h2>
              <div className="ms-ornament">
                <div className="ms-ornament-line" style={{background:'linear-gradient(to right,transparent,#B8860B)'}} />
                <span className="ms-ornament-star">✦</span>
                <div className="ms-ornament-line" style={{background:'linear-gradient(to left,transparent,#B8860B)'}} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 my-10 max-w-5xl mx-auto">
              <div className="p-6 rounded-2xl bg-[#FFFDF8] border border-[#FAF5E8] shadow-xs">
                <div className="text-[#D4AF37] text-sm tracking-widest mb-4">★★★★★</div>
                <p className="font-serif text-sm italic text-slate-700 leading-relaxed">
                  "The Kanjivaram I Ordered Was Not Just A Saree, It Felt Like A Piece of History. The Gold Zari Has A Unique, Regal Luster."
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#FFFDF8] border border-[#FAF5E8] shadow-xs">
                <div className="text-[#D4AF37] text-sm tracking-widest mb-4">★★★★★</div>
                <p className="font-serif text-sm italic text-slate-700 leading-relaxed">
                  "Varnam's Attention to Detail Is Unparalleled. From the Packaging to the Fabric Weight, Everything Screams Luxury."
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#FFFDF8] border border-[#FAF5E8] shadow-xs">
                <div className="text-[#D4AF37] text-sm tracking-widest mb-4">★★★★★</div>
                <p className="font-serif text-sm italic text-slate-700 leading-relaxed">
                  "As A Collector, I Find Their Curated Bridal Collections to Be the Most Authentic Representation of Indian Handloom."
                </p>
              </div>
            </div>

            {/* Join The Inner Circle */}
            <div className="max-w-3xl mx-auto p-10 rounded-2xl bg-[#FFFDF8] border border-[#E8D89A] shadow-md my-8">
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#B8860B] block mb-2">PRIVILEGED ACCESS</span>
              <h3 className="font-serif text-3xl font-normal text-black mb-3">Join The Inner Circle</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">
                Subscribe to Receive Early Access to Limited Collection Drops, Heritage Weaving Stories, and Private Trunk Show Invitations.
              </p>

              <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed to Varnam Inner Circle!'); }} className="flex max-w-md mx-auto gap-2">
                <input
                  type="email"
                  placeholder="Enter your email address..."
                  required
                  className="flex-1 px-4 py-3 text-xs bg-white border border-slate-300 rounded-xl outline-none focus:border-[#B8860B]"
                />
                <button type="submit" className="px-6 py-3 bg-[#B8860B] text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-[#966D09] transition-all">
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* ══ 12. TRUST STRIP ════════════════════════════ */}
        <section className="ms-trust">
          <div className="ms-trust-grid">
            {[
              {icon:'✦', title:'Pure Handloom',   desc:'Authentic handwoven sarees from skilled artisans'},
              {icon:'◆', title:'100% Authentic',   desc:'Genuine fabrics with quality guarantee'},
              {icon:'◷', title:'Free Shipping',    desc:'On all orders above ₹999 across India'},
              {icon:'♡', title:'7-Day Returns',    desc:'Hassle-free return & exchange policy'},
            ].map((b,i) => (
              <div key={i}>
                <div className="ms-trust-icon">{b.icon}</div>
                <h4 className="ms-trust-title">{b.title}</h4>
                <p className="ms-trust-desc">{b.desc}</p>
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* ══ FOOTER ════════════════════════════════════ */}
      <footer className="ms-footer">
        <div className="ms-footer-main">
          <div className="ms-footer-grid">

            {/* Brand */}
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', marginBottom: '16px', background: '#FFFDF6', padding: '6px 14px', borderRadius: '12px', border: '1px solid #E8D89A' }}>
                <img
                  src="/varnam-peacock-logo.png"
                  alt="Varnam Handlooms Logo"
                  style={{ height: '64px', width: 'auto', objectFit: 'contain' }}
                />
              </div>
              <p className="ms-footer-about">
                Curating heritage handloom sarees from the finest weavers across Andhra Pradesh, Telangana, and beyond. Every saree tells a story.
              </p>
              <div className="ms-footer-socials">
                {[Facebook, Instagram, Youtube].map((Icon, i) => (
                  <a key={i} href="#" className="ms-footer-social">
                    <Icon style={{width:'15px',height:'15px'}} />
                  </a>
                ))}
              </div>
            </div>

            {/* Collections */}
            <div>
              <h5 className="ms-footer-col-title">Collections</h5>
              <ul className="ms-footer-links">
                {['Mangalagiri Pattu','Kanchi Silk','Kota Sarees','Banarasi Silk','Gadwal Pattu','Organza Sarees'].map(name => (
                  <li key={name}>
                    <button className="ms-footer-link-btn" onClick={() => handleCategorySelect(name.split(' ')[0].toLowerCase())}>
                      {name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Links */}
            <div>
              <h5 className="ms-footer-col-title">Quick Links</h5>
              <ul className="ms-footer-links">
                {[
                  {label:'About Us',       href:'#'},
                  {label:'Our Showrooms',  href:'#'},
                  {label:'Ashadam Sale',   href:'#sale'},
                  {label:'My Orders',      href:'/orders'},
                  {label:'Privacy Policy', href:'#'},
                  {label:'Refund Policy',  href:'#'},
                ].map(link => (
                  <li key={link.label}><a href={link.href} className="ms-footer-link-btn">{link.label}</a></li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h5 className="ms-footer-col-title">Contact Us</h5>
              <div className="ms-footer-contact-row">
                <Phone className="ms-footer-contact-icon" />
                <span className="ms-footer-contact-text">+91 98765 43210</span>
              </div>
              <div className="ms-footer-contact-row">
                <Mail className="ms-footer-contact-icon" />
                <span className="ms-footer-contact-text">hello@varnamhandlooms.com</span>
              </div>
              <div className="ms-footer-contact-row">
                <MapPin className="ms-footer-contact-icon" />
                <span className="ms-footer-contact-text">Mangalagiri, Andhra Pradesh, India — 522503</span>
              </div>
              <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" className="ms-footer-wa">
                💬 Chat on WhatsApp
              </a>
            </div>

          </div>
        </div>

        <div className="ms-footer-bottom">
          <p className="ms-footer-copy">© {new Date().getFullYear()} Varnam Handlooms Pvt. Ltd. All rights reserved.</p>
          <div className="ms-footer-legal">
            {['Privacy Policy','Terms of Service','Shipping Policy'].map(t => (
              <a key={t} href="#">{t}</a>
            ))}
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={user => {
          setCurrentUser(user);
          if (user.role==='SUPER_ADMIN') router.push('/super-admin');
          else if (user.role==='PARTNER') router.push('/partner');
          else fetchProducts(selectedCategory);
        }}
      />
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      {/* Slide-over Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        cart={cart}
        onRemoveItem={(id) => removeFromCartHelper(id)}
        onUpdateQuantity={(id, delta) => updateCartQuantityHelper(id, delta)}
      />

    </div>
  );
}
