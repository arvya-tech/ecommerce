'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductModal from '@/components/ProductModal';
import AuthModal from '@/components/AuthModal';
import { getCart } from '@/lib/cartHelper';
import { getAuthToken, removeAuthToken } from '@/lib/api';
import { Product, User } from '@/lib/types';
import { Truck, ShieldCheck, RefreshCw, Headset, Heart, Award, Sparkles, MapPin, Store, Quote, ArrowRight, Layers } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(() => {
    const syncCart = () => {
      const c = getCart();
      setCartCount(c.reduce((sum, item) => sum + item.quantity, 0));
      setCartTotal(c.reduce((sum, item) => {
        const p = typeof item.product.price === 'number' ? item.product.price : parseFloat(item.product.price || '0');
        return sum + (p * item.quantity);
      }, 0));
    };
    syncCart();
    window.addEventListener('omni_cart_updated', syncCart);
    window.addEventListener('storage', syncCart);

    const token = getAuthToken();
    if (token) {
      // Auth check if token exists
    }

    return () => {
      window.removeEventListener('omni_cart_updated', syncCart);
      window.removeEventListener('storage', syncCart);
    };
  }, []);

  const clusters = [
    {
      title: "Mangalagiri Pattu",
      region: "Andhra Pradesh",
      desc: "Famous for crisp Nizam borders and micro-gold zari weave technique.",
      image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop"
    },
    {
      title: "Kanchi Pure Silk",
      region: "Tamil Nadu",
      desc: "Heavy temple borders and mulberry silk woven by master hereditary artisans.",
      image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=800&auto=format&fit=crop"
    },
    {
      title: "Banarasi Katan",
      region: "Varanasi, UP",
      desc: "Intricate silver & gold Kadwa brocades fit for royal celebration wardrobes.",
      image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=800&auto=format&fit=crop"
    },
    {
      title: "Kota Doria & Organza",
      region: "Rajasthan",
      desc: "Lightweight square-weave drapes engineered for summer luxury.",
      image: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=800&auto=format&fit=crop"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF8] text-slate-900 font-sans">
      
      {/* ── HEADER ────────────────────────────────────────────────────────── */}
      <Navbar
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
        onLogout={() => { removeAuthToken(); setCurrentUser(null); }}
      />

      <main className="flex-1 space-y-16 sm:space-y-24 pb-24">
        
        {/* ── 1. HERO SECTION (Matching Brand Elegance) ── */}
        <section className="relative bg-gradient-to-b from-[#FFFDF6] via-[#F8F3E6] to-[#FCFBF8] py-16 sm:py-24 border-b border-[#E8D89A]/40 overflow-hidden">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6 relative z-10">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1B3B22]/10 border border-[#1B3B22]/20 text-[#1B3B22] text-[10px] sm:text-[11px] font-bold uppercase tracking-[3px]">
              <Sparkles className="w-3.5 h-3.5 text-[#B8860B]" />
              ESTABLISHED IN 2021
            </span>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight tracking-tight">
              Varnam Handlooms
            </h1>

            <p className="font-serif text-lg sm:text-2xl font-bold text-[#B8860B] italic">
              Rooted In Heritage, Styled For Today.
            </p>

            <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#B8860B] to-transparent mx-auto rounded-full" />

            <p className="text-xs sm:text-base text-slate-700 max-w-3xl mx-auto leading-relaxed font-sans pt-2">
              Founded in 2021 by <strong className="text-slate-900">Rajesh Verma & Sunita Sharma</strong>, Varnam Handlooms was created with a vision to celebrate the timeless beauty of Indian handlooms. In just a few years, what began as a small dream has grown into a trusted brand with <strong className="text-[#1B3B22]">17 Exclusive Branches</strong>, known for authentic fabrics, artisanal precision, and elegant designs.
            </p>
          </div>
        </section>

        {/* ── 2. OUR STORY & COMPOSITE IMAGE CARDS ── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
          
          {/* Dual Composite Image Card Grid */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-12 gap-4 items-center">
              {/* Main Image */}
              <div className="col-span-8 aspect-[4/5] rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-slate-100 relative z-10 group">
                <img
                  src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop"
                  alt="Varnam Handlooms Artisanal Saree Weave"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#F8E7B9]">AUTHENTIC WEAVE</span>
                  <h4 className="font-serif text-sm font-bold">Handcrafted Grace</h4>
                </div>
              </div>

              {/* Secondary Overlapping Card */}
              <div className="col-span-4 aspect-[3/4] rounded-2xl overflow-hidden shadow-lg border-2 border-white bg-slate-100 relative z-20 transform -translate-x-3 translate-y-6 group">
                <img
                  src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=600&auto=format&fit=crop"
                  alt="Varnam Saree Detail"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>

            {/* Outlets Pill Badge */}
            <div className="mt-6 sm:mt-0 sm:absolute sm:-bottom-4 sm:right-2 bg-[#1B3B22] text-white p-4 sm:p-5 rounded-2xl shadow-xl space-y-1 z-30 border border-[#E8D89A]/30 w-full sm:max-w-xs">
              <div className="flex items-center gap-2 text-[#F8E7B9] text-xs font-bold uppercase tracking-wider">
                <Store className="w-4 h-4 text-[#B8860B]" /> 17 Outlets Nationally
              </div>
              <p className="text-[11px] text-slate-200 leading-snug">
                Authentic silk weaving clusters across Telangana, Andhra Pradesh & Varanasi.
              </p>
            </div>
          </div>

          {/* Story Text Column */}
          <div className="lg:col-span-6 space-y-6 pt-4 lg:pt-0">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-[3px] text-[#B8860B]">OUR STORY</span>
              <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                From A Passionate Dream To A Trusted Saree Destination
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-sans">
              Varnam Handlooms began with a vision to bring timeless Indian sarees closer to every woman who values elegance, culture, and authenticity. From rich silks and festive weaves to everyday drapes, every collection is thoughtfully curated to blend heritage with modern style.
            </p>

            <div className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF6] border border-[#E8D89A] space-y-3 shadow-2xs">
              <h3 className="font-serif font-bold text-sm sm:text-base text-slate-900">What We Believe</h3>
              <p className="text-xs text-slate-700 leading-relaxed font-sans italic">
                "At Varnam Handlooms, we believe a saree is not just fabric — it is tradition, culture, and craftsmanship woven together. Our collections bring you the finest silks, cottons, festive weaves, and contemporary drapes that perfectly blend heritage with modern style."
              </p>
            </div>

            <div className="pt-2 flex items-center gap-4">
              <Link
                href="/shop"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#1B3B22] text-white text-xs font-extrabold uppercase tracking-widest hover:bg-[#122A17] transition-all shadow-md inline-flex items-center justify-center gap-2"
              >
                <span>Explore Saree Collections</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </section>

        {/* ── 3. HANDLOOM CLUSTERS & ARTISAN GALLERY (Clean Responsive Cards) ── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-[3px] text-[#B8860B]">WEAVING HERITAGE</span>
            <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-slate-900">Artisan Weaving Clusters</h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
              Every drape in our collection originates from iconic handloom regions, crafted by master artisan families.
            </p>
            <div className="w-16 h-1 bg-[#B8860B] mx-auto rounded-full mt-2" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {clusters.map((item, idx) => (
              <div
                key={idx}
                className="group rounded-3xl overflow-hidden bg-white border border-[#E8D89A]/50 shadow-2xs hover:shadow-xl transition-all duration-300 flex flex-col h-full"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-[#1B3B22] text-[#F8E7B9] text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <MapPin className="w-3 h-3 text-[#B8860B]" />
                    {item.region}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-serif font-bold text-base text-slate-900 group-hover:text-[#B8860B] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1 font-sans">
                      {item.desc}
                    </p>
                  </div>

                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B8860B] uppercase tracking-wider hover:underline pt-2 border-t border-slate-100"
                  >
                    <span>Browse Collection</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 4. WHAT WE OFFER (Dark Premium Card Section) ── */}
        <section className="bg-slate-950 text-white py-16 sm:py-20 border-y border-slate-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center space-y-12">
            
            <div className="space-y-3 max-w-2xl mx-auto">
              <span className="text-[10px] font-bold uppercase tracking-[4px] text-[#B8860B]">EXPERIENCE THE EXCELLENCE</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold">What We Offer</h2>
              <p className="text-xs sm:text-sm text-slate-400 font-sans leading-relaxed">
                Premium Sarees, Honest Service & A Seamless Shopping Experience. With 17 Exclusive Branches, Free Shipping, Secure Payments, Dedicated Support, and Carefully Selected Sarees, We Make Online Saree Shopping Graceful, Reliable, and Personal.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 text-left">
              
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4 hover:border-[#B8860B]/60 transition-all shadow-md">
                <div className="w-12 h-12 rounded-2xl bg-[#1B3B22] text-[#F8E7B9] flex items-center justify-center font-bold shadow-xs">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-white">Pure Artisanal Weaves</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Directly sourced from master artisan looms in Mangalagiri, Kanchipuram, Banaras, Kota, and Narayanpet.
                </p>
              </div>

              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4 hover:border-[#B8860B]/60 transition-all shadow-md">
                <div className="w-12 h-12 rounded-2xl bg-[#1B3B22] text-[#F8E7B9] flex items-center justify-center font-bold shadow-xs">
                  <Store className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-white">17 Exclusive Showrooms</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Visit any of our 17 flagship showrooms across India for personal drape consultations and tactile fabric inspection.
                </p>
              </div>

              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4 hover:border-[#B8860B]/60 transition-all shadow-md sm:col-span-2 lg:col-span-1">
                <div className="w-12 h-12 rounded-2xl bg-[#1B3B22] text-[#F8E7B9] flex items-center justify-center font-bold shadow-xs">
                  <Heart className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-white">Curated For Every Moment</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  From regal bridal pattu sarees to light organza and organic linen drapes, every saree is selected with love.
                </p>
              </div>

            </div>

          </div>
        </section>

        {/* ── 5. THE VARNAM PROMISE (4 Feature Cards) ── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-[3px] text-[#B8860B]">OUR COMMITMENT TO YOU</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-slate-900">The Varnam Promise</h2>
            <div className="w-16 h-1 bg-[#B8860B] mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* 1. Free Shipping */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-2xs text-center space-y-4 hover:shadow-md transition-all group">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto group-hover:bg-[#1B3B22] group-hover:text-white transition-colors">
                <Truck className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900">Free Shipping</h3>
              <p className="text-xs text-slate-600 font-sans leading-relaxed">
                Enjoy Free Shipping Across India for A Smooth and Convenient Shopping Experience.
              </p>
            </div>

            {/* 2. Secure Payments */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-2xs text-center space-y-4 hover:shadow-md transition-all group">
              <div className="w-14 h-14 rounded-full bg-amber-50 text-[#B8860B] flex items-center justify-center mx-auto group-hover:bg-[#1B3B22] group-hover:text-white transition-colors">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900">Secure Payments</h3>
              <p className="text-xs text-slate-600 font-sans leading-relaxed">
                Shop Confidently with Safe, Quick, and Reliable Payment Options via Razorpay & Encryption.
              </p>
            </div>

            {/* 3. Exchange Policy */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-2xs text-center space-y-4 hover:shadow-md transition-all group">
              <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto group-hover:bg-[#1B3B22] group-hover:text-white transition-colors">
                <RefreshCw className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900">Exchange Policy</h3>
              <p className="text-xs text-slate-600 font-sans leading-relaxed">
                Exchange Available Within 7 Working Days for Damaged Products Only.
              </p>
            </div>

            {/* 4. Customer Support */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-2xs text-center space-y-4 hover:shadow-md transition-all group">
              <div className="w-14 h-14 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center mx-auto group-hover:bg-[#1B3B22] group-hover:text-white transition-colors">
                <Headset className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900">Customer Support</h3>
              <p className="text-xs text-slate-600 font-sans leading-relaxed">
                Our Team Is Available Monday to Saturday, 10 Am to 7 Pm.
              </p>
            </div>

          </div>

        </section>

        {/* ── 6. FOUNDER'S NOTE CALLOUT CARD ── */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="relative rounded-3xl bg-[#1B3B22] text-white p-8 sm:p-14 shadow-2xl border border-[#E8D89A]/30 overflow-hidden space-y-6">
            <Quote className="w-16 h-16 text-[#B8860B]/20 absolute top-6 right-6 pointer-events-none hidden sm:block" />
            
            <div className="space-y-1 relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-[4px] text-[#F8E7B9]">VARNAM FOUNDER'S NOTE</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-white">Founder's Note</h2>
            </div>

            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#F8E7B9] italic relative z-10">
              "Every Saree Tells A Story"
            </h3>

            <p className="text-xs sm:text-base text-slate-200 leading-relaxed font-sans relative z-10 max-w-3xl">
              We believe sarees are more than clothing — they are memories, traditions, celebrations, and emotions woven into fabric. At Varnam Handlooms, every drape is selected with care so you receive not just a product, but a treasure.
            </p>

            <div className="pt-4 border-t border-[#E8D89A]/20 flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-full bg-[#B8860B] text-slate-900 font-serif font-bold flex items-center justify-center text-lg shadow-sm">
                V
              </div>
              <div>
                <h4 className="font-serif font-bold text-white text-sm sm:text-base">Rajesh Verma & Sunita Sharma</h4>
                <p className="text-xs text-[#F8E7B9]">Founders, Varnam Handlooms</p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* ── FOOTER ── */}
      <Footer />

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(user) => setCurrentUser(user)}
      />

    </div>
  );
}
