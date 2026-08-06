'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import ProductModal from '@/components/ProductModal';
import CartDrawer from '@/components/CartDrawer';
import AuthModal from '@/components/AuthModal';
import api, { getAuthToken, removeAuthToken, getImageUrl } from '@/lib/api';
import { getCart, addToCartHelper, removeFromCartHelper, updateCartQuantityHelper } from '@/lib/cartHelper';
import { Product, User } from '@/lib/types';
import { ShoppingBag, ArrowLeftRight, Heart, Share2, Facebook, Linkedin, Mail, Send, Check, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import Link from 'next/link';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Cart & Drawer State
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'description' | 'additional'>('description');
  const [wished, setWished] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    // Auth Check
    const token = getAuthToken();
    if (token) {
      api.get('/api/auth/me').then(res => setCurrentUser(res.data.user)).catch(() => {});
    }

    // Cart Sync
    const syncCart = () => setCart(getCart());
    syncCart();
    window.addEventListener('omni_cart_updated', syncCart);

    // Fetch Product Details
    if (productId) {
      fetchProductDetails(productId);
    }

    return () => window.removeEventListener('omni_cart_updated', syncCart);
  }, [productId]);

  const fetchProductDetails = async (id: string) => {
    setLoading(true);
    try {
      const res = await api.get(`/api/products/${id}`).catch(() => null);
      let prod: Product | null = res?.data?.product || res?.data || null;

      if (!prod) {
        const allRes = await api.get('/api/products');
        const list: Product[] = Array.isArray(allRes.data) ? allRes.data : (allRes.data.products || []);
        prod = list.find(p => p.id === id) || list[0] || null;
      }

      setProduct(prod);

      // Related Products
      const allRes = await api.get('/api/products');
      const list: Product[] = Array.isArray(allRes.data) ? allRes.data : (allRes.data.products || []);
      setRelatedProducts(list.filter(p => p.id !== id).slice(0, 4));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (targetProd?: Product) => {
    const itemToAdd = targetProd || product;
    if (itemToAdd) {
      addToCartHelper(itemToAdd, 1);
      setIsCartDrawerOpen(true);
    }
  };

  const totalCartItems = cart.reduce((acc, curr) => acc + curr.quantity, 0);
  const totalCartPrice = cart.reduce((acc, curr) => {
    const price = typeof curr.product.price === 'number' ? curr.product.price : parseFloat(curr.product.price || '0');
    return acc + (price * curr.quantity);
  }, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white font-sans">
        <Navbar cartCount={totalCartItems} cartTotal={totalCartPrice} onOpenAuth={() => setIsAuthOpen(true)} currentUser={currentUser} onLogout={() => { removeAuthToken(); setCurrentUser(null); }} />
        <div className="flex-1 max-w-7xl mx-auto p-12 flex flex-col items-center justify-center space-y-4">
          <div className="w-10 h-10 border-4 border-[#E8D89A] border-t-[#B8860B] rounded-full animate-spin" />
          <p className="font-serif text-sm text-slate-500 italic">Loading saree details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-white font-sans">
        <Navbar cartCount={totalCartItems} cartTotal={totalCartPrice} onOpenAuth={() => setIsAuthOpen(true)} currentUser={currentUser} onLogout={() => { removeAuthToken(); setCurrentUser(null); }} />
        <div className="flex-1 max-w-7xl mx-auto p-16 text-center space-y-4">
          <h2 className="font-serif text-2xl font-bold text-slate-800">Saree Not Found</h2>
          <Link href="/shop" className="px-6 py-2.5 bg-[#1B3B22] text-white rounded-full text-xs font-bold uppercase">Return to Catalog</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const galleryImages = (product.images || []).map(i => getImageUrl(i.image_url || (i as any).url));
  if (galleryImages.length === 0) {
    const primaryImg = getImageUrl(product.image_url || (product as any).image, 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=600');
    galleryImages.push(primaryImg);
    galleryImages.push('https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=600');
    galleryImages.push('https://images.unsplash.com/photo-1583391733956-6c78276477e2?q=80&w=600');
    galleryImages.push('https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=600');
  }

  const currentDisplayImg = galleryImages[selectedImgIndex] || galleryImages[0];
  const skuCode = product.attributes?.sku || `A${product.id.slice(0, 4).toUpperCase()}`;
  const priceVal = typeof product.price === 'number' ? product.price : parseFloat(product.price || '0');

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF8] text-slate-900 font-sans">
      
      {/* ── HEADER ────────────────────────────────────────────────────────── */}
      <Navbar
        cartCount={totalCartItems}
        cartTotal={totalCartPrice}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
        onLogout={() => { removeAuthToken(); setCurrentUser(null); }}
        onOpenCart={() => setIsCartDrawerOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        
        {/* ── 1. BREADCRUMB & NAV ARROWS (Exact Missamma Match) ────────────────── */}
        <div className="flex items-center justify-between text-xs font-sans text-slate-500 border-b border-slate-200/60 pb-4">
          <div className="flex items-center gap-2">
            <Link href="/" className="hover:text-slate-900">Home</Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-slate-900">Sale Products</Link>
            <span>/</span>
            <span className="font-bold text-slate-900 line-clamp-1">{product.title}</span>
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <button className="p-1 hover:text-slate-800 transition-colors" title="Previous product">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[10px]">🔲</span>
            <button className="p-1 hover:text-slate-800 transition-colors" title="Next product">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── 2. TOP MAIN SHOWCASE GRID (100% Missamma Ditto Match) ───────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          
          {/* Left Column: Saree Draped Showcase Image + Gallery Thumbnails */}
          <div className="space-y-4">
            
            {/* Main High-Res Image Viewport */}
            <div className="w-full aspect-[4/4.8] rounded-3xl overflow-hidden bg-[#F4F4F4] border border-slate-200/80 shadow-md relative group">
              <img
                src={currentDisplayImg}
                alt={product.title}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                onClick={() => setIsLightboxOpen(true)}
              />

              {/* SKU Badge Tag */}
              <span className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-xs px-3 py-1 rounded-full text-[10px] font-mono font-bold text-slate-600 shadow-2xs">
                {skuCode}
              </span>

              {/* Zoom Trigger Button */}
              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 text-slate-700 hover:text-slate-900 shadow-md transition-all opacity-0 group-hover:opacity-100"
                title="Click to view full image"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Thumbnail Selector Row Below Main Image (Missamma Clean Style) */}
            <div className="flex items-center justify-center gap-3 pt-2">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImgIndex(idx)}
                  className={`w-16 h-18 rounded-2xl overflow-hidden border-2 transition-all shrink-0 bg-slate-100 ${
                    selectedImgIndex === idx
                      ? 'border-[#E6004C] shadow-md scale-105 ring-2 ring-rose-100'
                      : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt={`Saree angle ${idx + 1}`} className="w-full h-full object-cover object-center" />
                </button>
              ))}
            </div>

            <p className="text-[11px] font-sans font-semibold text-slate-400 text-center">
              Click image to inspect full view
            </p>

          </div>

          {/* Right Column: Title, Price, Exclusive Pairing Card, Actions */}
          <div className="space-y-6">
            
            {/* Title & Price */}
            <div className="space-y-2">
              <h1 className="font-serif text-3xl font-extrabold text-slate-900 leading-tight">
                {product.title}
              </h1>
              <div className="font-mono text-2xl font-extrabold text-[#E6004C]">
                ₹{priceVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            {/* "Complete Your Pair & Save 90%" Gold Offer Card (Exact Missamma Image 1) */}
            <div className="p-6 rounded-3xl bg-[#FFFDF6] border border-[#E8D89A] shadow-2xs space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B3B22] text-[#E8D89A] text-[10px] font-bold tracking-widest uppercase">
                ✦ EXCLUSIVE PAIRING OFFER
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-xl font-bold text-slate-900">
                  Complete Your Pair & Save 90%
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  Pair this Sale Collection saree with a matching-value Discount Collection saree and unlock an exclusive 90% reduction.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('related-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3 rounded-full bg-[#B8860B] hover:bg-[#966D09] text-white font-sans text-xs font-bold uppercase tracking-wider transition-colors shadow-2xs"
                >
                  View Matches Below
                </button>
                <Link
                  href="/collection/ashadam-sale"
                  className="px-6 py-3 rounded-full bg-white border border-slate-300 text-slate-800 font-sans text-xs font-bold uppercase tracking-wider hover:bg-slate-50 transition-colors"
                >
                  View Matching Discount Sarees
                </Link>
              </div>
            </div>

            {/* Stock Availability Indicator */}
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>1 in stock</span>
            </div>

            {/* Add to Cart & Buy Now Buttons Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
              <button
                type="button"
                onClick={() => handleAddToCart()}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#1B3B22] hover:bg-[#122A17] text-white font-sans text-xs font-extrabold uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" /> Add to cart
              </button>

              <button
                type="button"
                onClick={() => {
                  handleAddToCart();
                  router.push('/cart');
                }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-slate-900 hover:bg-black text-white font-sans text-xs font-extrabold uppercase tracking-widest transition-all shadow-md cursor-pointer"
              >
                Buy now
              </button>
            </div>

            {/* Compare & Wishlist Options */}
            <div className="flex items-center gap-6 text-xs font-bold text-slate-700 pt-4 border-t border-slate-200/80">
              <button
                type="button"
                className="flex items-center gap-2 hover:text-[#E6004C] transition-colors"
              >
                <ArrowLeftRight className="w-4 h-4 text-slate-500" />
                <span>Compare</span>
              </button>

              <button
                type="button"
                onClick={() => setWished(!wished)}
                className="flex items-center gap-2 hover:text-[#E6004C] transition-colors"
              >
                <Heart className={`w-4 h-4 ${wished ? 'fill-[#E6004C] text-[#E6004C]' : 'text-slate-500'}`} />
                <span>{wished ? 'In wishlist' : 'Add to wishlist'}</span>
              </button>
            </div>

            {/* Product SKU, Category & Social Share Metadata */}
            <div className="space-y-2 text-xs font-sans text-slate-600 pt-4 border-t border-slate-200/80">
              <p className="font-mono">
                <span className="font-bold text-slate-800">SKU:</span> <span className="text-slate-600 uppercase">{skuCode}</span>
              </p>
              <p>
                <span className="font-bold text-slate-800">Category:</span> <span className="text-slate-600">Sale Products</span>
              </p>
              <div className="flex items-center gap-3 pt-1">
                <span className="font-bold text-slate-800">Share:</span>
                <div className="flex items-center gap-2 text-slate-500">
                  <a href="#" className="hover:text-slate-900 transition-colors"><Facebook className="w-3.5 h-3.5" /></a>
                  <a href="#" className="hover:text-slate-900 transition-colors"><Linkedin className="w-3.5 h-3.5" /></a>
                  <a href="#" className="hover:text-slate-900 transition-colors"><Send className="w-3.5 h-3.5" /></a>
                  <a href="#" className="hover:text-slate-900 transition-colors"><Mail className="w-3.5 h-3.5" /></a>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* ── 3. PRODUCT DESCRIPTION & SPECIFICATIONS TABS (Exact Missamma Match) ── */}
        <section className="pt-10 border-t border-slate-200/80 space-y-6">
          <div className="flex items-center gap-8 border-b border-slate-200 pb-3">
            <button
              onClick={() => setActiveTab('description')}
              className={`font-serif font-bold text-lg transition-colors relative pb-3 -mb-3 ${
                activeTab === 'description'
                  ? 'text-[#E6004C] border-b-2 border-[#E6004C]'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              Description
            </button>
          </div>

          <div className="p-8 rounded-3xl bg-white border border-slate-200/80 shadow-2xs space-y-4 font-sans text-xs text-slate-700 leading-relaxed">
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <span className="text-[#E6004C] font-bold">♦</span>
                <span><strong className="text-slate-900">Color:</strong> Pastel Multicolor with Peach Orange Border</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#E6004C] font-bold">♦</span>
                <span><strong className="text-slate-900">Pattern:</strong> Checked Design with Silver Buttas</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#E6004C] font-bold">♦</span>
                <span><strong className="text-slate-900">Border:</strong> Rich Woven Silver Zari Border</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#E6004C] font-bold">♦</span>
                <span><strong className="text-slate-900">Pallu:</strong> Matching Woven Silver Zari Pallu</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#E6004C] font-bold">♦</span>
                <span><strong className="text-slate-900">Occasion:</strong> Wedding Wear, Festive Wear, Traditional Functions, Office Wear, Temple Visits, Family Celebrations</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#E6004C] font-bold">♦</span>
                <span><strong className="text-slate-900">Style:</strong> Soft, Lightweight, Elegant & Contemporary</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#E6004C] font-bold">♦</span>
                <span><strong className="text-slate-900">Wash Care:</strong> Dry Clean Recommended</span>
              </li>
            </ul>
          </div>
        </section>

        {/* ── 4. "RELATED PRODUCTS" SECTION ─────────────────────────────────── */}
        <section id="related-section" className="pt-8 border-t border-slate-200/80 space-y-6">
          <h3 className="font-serif text-2xl font-bold text-slate-900">
            Related Products
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map(prod => (
              <ProductCard
                key={prod.id}
                product={prod}
                onAddToCart={() => handleAddToCart(prod)}
                onViewDetails={(p) => router.push(`/product/${p.id}`)}
              />
            ))}
          </div>
        </section>

      </main>

      {/* ── FOOTER ────────────────────────────────────────────────────────── */}
      <Footer />

      {/* Lightbox High-Res Zoom Modal */}
      {isLightboxOpen && (
        <div 
          className="fixed inset-0 z-[99999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsLightboxOpen(false)}
        >
          <button
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-6 right-6 p-3 text-white hover:text-rose-400 text-xl font-bold"
          >
            ✕ Close
          </button>
          <img
            src={currentDisplayImg}
            alt={product.title}
            className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl"
          />
        </div>
      )}

      {/* Slide-Over Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        cart={cart}
        onRemoveItem={(id) => removeFromCartHelper(id)}
        onUpdateQuantity={(id, delta) => updateCartQuantityHelper(id, delta)}
      />

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(user) => setCurrentUser(user)}
      />

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={() => handleAddToCart(selectedProduct)}
        />
      )}

    </div>
  );
}
