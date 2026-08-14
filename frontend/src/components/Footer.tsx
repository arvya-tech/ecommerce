'use client';

import React from 'react';
import Link from 'next/link';
import { Facebook, Linkedin, Send, MessageCircle, ChevronUp } from 'lucide-react';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#0D0D0D] text-slate-300 font-sans text-xs pt-16 pb-6 relative overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-12">
        
        {/* ── TOP ROW: BRAND EMBLEM + SUBSCRIBE US SOCIAL ICONS ─────────── */}
        <div className="flex flex-wrap items-center justify-between gap-6 pb-8 border-b border-slate-800/80">
          
          {/* Brand Logo Emblem */}
          <Link href="/" className="inline-flex items-center gap-3 p-2.5 bg-[#FFFDF6] border border-[#E8D89A] rounded-2xl shadow-sm hover:scale-105 transition-transform">
            <img
              src="/Logo Varnam Handlooms.svg"
              alt="Varnam Handlooms Logo"
              className="h-12 w-auto object-contain"
            />
          </Link>

          {/* Subscribe us + Social Icons */}
          <div className="flex items-center gap-3">
            <span className="text-white font-extrabold text-base tracking-tight">Subscribe us:</span>
            
            {/* Facebook */}
            <a 
              href="https://facebook.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-8 h-8 rounded-full bg-[#3b5998] text-white flex items-center justify-center hover:opacity-90 transition-opacity"
              aria-label="Facebook"
            >
              <Facebook className="w-4 h-4 fill-white" />
            </a>

            {/* LinkedIn */}
            <a 
              href="https://linkedin.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-8 h-8 rounded-full bg-[#0077b5] text-white flex items-center justify-center hover:opacity-90 transition-opacity font-bold text-xs"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-4 h-4 fill-white" />
            </a>

            {/* WhatsApp */}
            <a 
              href="https://wa.me/919876543210" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:opacity-90 transition-opacity"
              aria-label="WhatsApp"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
            </a>

            {/* Telegram */}
            <a 
              href="https://telegram.org" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-8 h-8 rounded-full bg-[#0088cc] text-white flex items-center justify-center hover:opacity-90 transition-opacity"
              aria-label="Telegram"
            >
              <Send className="w-3.5 h-3.5 fill-white" />
            </a>
          </div>

        </div>

        {/* ── MIDDLE ROW: USEFUL LINKS + CATEGORIES DUAL GRID ──────────── */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 text-slate-400">
          
          {/* Useful Links (4 Cols) */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-white font-extrabold text-lg tracking-tight">Useful Links</h4>
            <ul className="space-y-3 font-medium text-slate-300 text-xs">
              <li><Link href="/about-us" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/shop" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/shop" className="hover:text-white transition-colors">Showrooms</Link></li>
            </ul>
          </div>

          {/* Categories (8 Cols - Dual Column Grid) */}
          <div className="md:col-span-8 space-y-4">
            <h4 className="text-white font-extrabold text-lg tracking-tight">Categories</h4>
            
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 font-medium text-slate-300 text-xs">
              <div><Link href="/collection/kanchi" className="hover:text-white transition-colors">Kanchi Pattu</Link></div>
              <div><Link href="/collection/mangalagiri" className="hover:text-white transition-colors">Venkatagiri Pattu</Link></div>
              
              <div><Link href="/collection/mangalagiri" className="hover:text-white transition-colors">Mangalagiri</Link></div>
              <div><Link href="/collection/kota" className="hover:text-white transition-colors">Gadwal Sarees</Link></div>

              <div><Link href="/collection/kanchi" className="hover:text-white transition-colors">Banarasi</Link></div>
              <div><Link href="/collection/fancy" className="hover:text-white transition-colors">Organza</Link></div>

              <div><Link href="/collection/kanchi" className="hover:text-white transition-colors">Mysore Silk</Link></div>
              <div><Link href="/collection/fancy" className="hover:text-white transition-colors">Ajrakh</Link></div>
            </div>
          </div>

        </div>

        {/* ── BOTTOM STRIP: COPYRIGHT + PAYMENT METHOD BADGES ───────────── */}
        <div className="pt-8 border-t border-slate-900 flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-400">
          
          {/* Left Copyright */}
          <div className="font-sans font-medium text-slate-300">
            2026 <span className="font-bold text-white">Varnam Handlooms.</span>
          </div>

          {/* Right Payment Provider Badges */}
          <div className="flex items-center gap-2">
            {/* Visa */}
            <div className="px-2 py-1 bg-[#1A1F2C] border border-slate-800 rounded-md font-extrabold italic text-blue-400 text-[10px]">
              VISA
            </div>

            {/* Mastercard */}
            <div className="px-2 py-1 bg-[#1A1F2C] border border-slate-800 rounded-md font-bold text-amber-500 text-[10px] flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
              <span className="w-2 h-2 rounded-full bg-amber-500 -ml-1.5 inline-block" />
            </div>

            {/* PayPal */}
            <div className="px-2 py-1 bg-[#1A1F2C] border border-slate-800 rounded-md font-bold italic text-sky-400 text-[10px]">
              PayPal
            </div>

            {/* Amex */}
            <div className="px-2 py-1 bg-[#1A1F2C] border border-slate-800 rounded-md font-bold text-cyan-400 text-[10px]">
              AMEX
            </div>

            {/* Electron */}
            <div className="px-2 py-1 bg-[#1A1F2C] border border-slate-800 rounded-md font-bold text-slate-300 text-[10px]">
              Electron
            </div>
          </div>

        </div>

      </div>

      {/* Floating Back To Top Circle Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 w-11 h-11 rounded-full bg-white/95 text-slate-800 shadow-xl flex items-center justify-center hover:bg-white hover:scale-110 transition-all z-40 border border-slate-200"
        title="Scroll to Top"
        aria-label="Scroll to top"
      >
        <ChevronUp className="w-5 h-5 text-slate-800" />
      </button>

    </footer>
  );
}
