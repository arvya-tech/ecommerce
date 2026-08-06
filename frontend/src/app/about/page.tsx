'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductModal from '@/components/ProductModal';
import AuthModal from '@/components/AuthModal';
import { getCart } from '@/lib/cartHelper';
import { getAuthToken, removeAuthToken } from '@/lib/api';
import { Product, User } from '@/lib/types';
import { Truck, ShieldCheck, RefreshCw, Headset, Heart, Award, Sparkles, MapPin, Store, Quote } from 'lucide-react';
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
      // Auth sync if needed
    }

    return () => {
      window.removeEventListener('omni_cart_updated', syncCart);
      window.removeEventListener('storage', syncCart);
    };
  }, []);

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

      <main className="flex-1 space-y-16 pb-20">
        
        {/* ── 1. HERO SECTION (Matching Brand Elegance) ── */}
        <section className="relative bg-gradient-to-b from-[#FFFDF6] via-[#F8F3E6] to-[#FCFBF8] py-20 border-b border-[#E8D89A]/40 overflow-hidden">
          <div className="max-w-5xl mx-auto px-6 text-center space-y-6 relative z-10">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1B3B22]/10 border border-[#1B3B22]/20 text-[#1B3B22] text-[11px] font-bold uppercase tracking-[3px]">
              <Sparkles className="w-3.5 h-3.5 text-[#B8860B]" />
              ESTABLISHED IN 2021
            </span>

            <h1 className="font-serif text-4xl sm:text-6xl font-extrabold text-slate-900 leading-tight tracking-tight">
              Varnam Handlooms
            </h1>

            <p className="font-serif text-xl sm:text-2xl font-bold text-[#B8860B] italic">
              Rooted In Heritage, Styled For Today.
            </p>

            <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#B8860B] to-transparent mx-auto rounded-full" />

            <p className="text-sm sm:text-base text-slate-700 max-w-3xl mx-auto leading-relaxed font-sans pt-2">
              Founded in 2021 by <strong className="text-slate-900">Rajesh Verma & Sunita Sharma</strong>, Varnam Handlooms was created with a vision to celebrate the timeless beauty of Indian handlooms. In just a few years, what began as a small dream has grown into a trusted brand with <strong className="text-[#1B3B22]">17 Exclusive Branches</strong>, known for its authentic fabrics and elegant designs.
            </p>
          </div>
        </section>

        {/* ── 2. OUR STORY & FOUNDERS VISION ── */}
        <section className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <div className="relative group">
            <div className="aspect-[4/4.8] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100 relative z-10">
              <img
                src="/sarees/saree_1.png"
                alt="Varnam Handlooms Founders & Weavers"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="absolute -bottom-4 -right-4 bg-[#1B3B22] text-white p-6 rounded-3xl shadow-xl space-y-1 z-20 border border-[#E8D89A]/30 hidden sm:block max-w-xs">
              <div className="flex items-center gap-2 text-[#F8E7B9] text-xs font-bold uppercase tracking-wider">
                <Store className="w-4 h-4 text-[#B8860B]" /> 17 Outlets Nationally
              </div>
              <p className="text-[11px] text-slate-200 leading-snug">
                Authentic silk weaving clusters across Telangana, Andhra & Varanasi.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-[3px] text-[#B8860B]">OUR STORY</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                From A Passionate Dream To A Trusted Saree Destination
              </h2>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed font-sans">
              Varnam Handlooms began with a vision to bring timeless Indian sarees closer to every woman who values elegance, culture, and authenticity. From rich silks and festive weaves to everyday drapes, every collection is thoughtfully curated to blend heritage with modern style.
            </p>

            <div className="p-6 rounded-2xl bg-[#FFFDF6] border border-[#E8D89A] space-y-3 shadow-2xs">
              <h3 className="font-serif font-bold text-base text-slate-900">What We Believe</h3>
              <p className="text-xs text-slate-700 leading-relaxed font-sans italic">
                "At Varnam Handlooms, we believe a saree is not just fabric — it is tradition, culture, and craftsmanship woven together. Our collections bring you the finest silks, cottons, festive weaves, and contemporary drapes that perfectly blend heritage with modern style."
              </p>
            </div>

            <div className="pt-2 flex items-center gap-4">
              <Link
                href="/shop"
                className="px-8 py-3.5 rounded-full bg-[#1B3B22] text-white text-xs font-extrabold uppercase tracking-widest hover:bg-[#122A17] transition-all shadow-md inline-flex items-center gap-2"
              >
                Explore Saree Collections
              </Link>
            </div>
          </div>

        </section>

        {/* ── 3. WHAT WE OFFER ── */}
        <section className="bg-slate-900 text-white py-16">
          <div className="max-w-6xl mx-auto px-6 text-center space-y-12">
            
            <div className="space-y-3 max-w-2xl mx-auto">
              <span className="text-[10px] font-bold uppercase tracking-[4px] text-[#B8860B]">EXPERIENCE THE EXCELLENCE</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold">What We Offer</h2>
              <p className="text-xs text-slate-400 font-sans leading-relaxed">
                Premium Sarees, Honest Service & A Seamless Shopping Experience. With 17 Exclusive Branches, Free Shipping, Secure Payments, Dedicated Support, and Carefully Selected Sarees, We Make Online Saree Shopping Graceful, Reliable, and Personal.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
              
              <div className="p-8 rounded-3xl bg-slate-800/80 border border-slate-700 space-y-4 hover:border-[#B8860B] transition-colors">
                <div className="w-12 h-12 rounded-2xl bg-[#1B3B22] text-[#F8E7B9] flex items-center justify-center font-bold">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-white">Pure Artisanal Weaves</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Directly sourced from master artisan looms in Mangalagiri, Kanchipuram, Banaras, Kota, and Narayanpet.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-slate-800/80 border border-slate-700 space-y-4 hover:border-[#B8860B] transition-colors">
                <div className="w-12 h-12 rounded-2xl bg-[#1B3B22] text-[#F8E7B9] flex items-center justify-center font-bold">
                  <Store className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-white">17 Exclusive Showrooms</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Visit any of our 17 flagship showrooms across India for personal drape consultations and tactile fabric inspection.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-slate-800/80 border border-slate-700 space-y-4 hover:border-[#B8860B] transition-colors sm:col-span-2 lg:col-span-1">
                <div className="w-12 h-12 rounded-2xl bg-[#1B3B22] text-[#F8E7B9] flex items-center justify-center font-bold">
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

        {/* ── 4. THE VARNAM PROMISE (4 Feature Cards) ── */}
        <section className="max-w-6xl mx-auto px-6 space-y-10">
          
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-[3px] text-[#B8860B]">OUR COMMITMENT TO YOU</span>
            <h2 className="font-serif text-3xl font-extrabold text-slate-900">The Varnam Promise</h2>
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

        {/* ── 5. FOUNDER'S NOTE CALLOUT CARD ── */}
        <section className="max-w-5xl mx-auto px-6">
          <div className="relative rounded-3xl bg-[#1B3B22] text-white p-10 sm:p-14 shadow-2xl border border-[#E8D89A]/30 overflow-hidden space-y-6">
            <Quote className="w-16 h-16 text-[#B8860B]/30 absolute top-6 right-6" />
            
            <div className="space-y-1 relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-[4px] text-[#F8E7B9]">VARNAM FOUNDER'S NOTE</span>
              <h2 className="font-serif text-3xl font-extrabold text-white">Founder's Note</h2>
            </div>

            <h3 className="font-serif text-2xl font-bold text-[#F8E7B9] italic relative z-10">
              "Every Saree Tells A Story"
            </h3>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans relative z-10 max-w-3xl">
              We believe sarees are more than clothing — they are memories, traditions, celebrations, and emotions woven into fabric. At Varnam Handlooms, every drape is selected with care so you receive not just a product, but a treasure.
            </p>

            <div className="pt-4 border-t border-[#E8D89A]/20 flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-full bg-[#B8860B] text-slate-900 font-serif font-bold flex items-center justify-center text-lg">
                V
              </div>
              <div>
                <h4 className="font-serif font-bold text-white text-base">Rajesh Verma & Sunita Sharma</h4>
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
