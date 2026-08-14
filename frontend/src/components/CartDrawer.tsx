'use client';

import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { Product } from '@/lib/types';
import { getImageUrl } from '@/lib/api';
import Link from 'next/link';

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onRemoveItem: (productId: string) => void;
  onUpdateQuantity?: (productId: string, delta: number) => void;
}

export default function CartDrawer({ 
  isOpen, 
  onClose, 
  cart, 
  onRemoveItem,
  onUpdateQuantity 
}: CartDrawerProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const subtotal = cart.reduce((sum, item) => {
    const price = typeof item.product.price === 'number' ? item.product.price : parseFloat(item.product.price || '0');
    return sum + (price * item.quantity);
  }, 0);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const freeShippingThreshold = 999;
  const isFreeShipping = subtotal >= freeShippingThreshold;

  const drawerContent = (
    <div className="fixed inset-0 z-[99999] overflow-hidden font-sans">
      
      {/* Dark Overlay Backdrop with Smooth Fade */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300 animate-fade-in"
        onClick={onClose}
      />

      {/* Executive Slide-Over Drawer (Right Side) */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between animate-slide-left border-l border-slate-200 relative z-[100000]">
          
          {/* ── HEADER ──────────────────────────────────────────────────────── */}
          <div className="p-6 border-b border-slate-200/80 flex items-center justify-between bg-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FFFDF6] border border-[#E8D89A] text-[#B8860B] flex items-center justify-center shadow-2xs">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif font-extrabold text-lg text-slate-900 leading-tight">
                  Shopping Cart
                </h2>
                <span className="text-[11px] font-sans font-bold text-slate-400">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2.5 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* ── CART ITEMS LIST ─────────────────────────────────────────────── */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
            {cart.length === 0 ? (
              <div className="text-center py-20 space-y-4">
                <div className="w-20 h-20 rounded-full bg-[#FFF5F8] border border-rose-100 text-[#E6004C] flex items-center justify-center mx-auto text-3xl shadow-2xs">
                  🛍️
                </div>
                <h3 className="font-serif text-xl font-bold text-slate-900">Your cart is empty</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto font-sans leading-relaxed">
                  Discover our pure handloom sarees and add your favorite drapes to your cart.
                </p>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-full bg-slate-900 text-white font-sans text-xs font-bold uppercase tracking-wider hover:bg-[#B8860B] transition-colors"
                >
                  Explore Sarees
                </button>
              </div>
            ) : (
              cart.map(({ product, quantity }) => {
                const img = getImageUrl(
                  product.images?.[0]?.image_url || product.image_url || (product as any).image,
                  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=600'
                );
                const skuCode = product.attributes?.sku || `A${product.id.slice(0, 4).toUpperCase()}`;
                const priceVal = typeof product.price === 'number' ? product.price : parseFloat(product.price || '0');

                return (
                  <div key={product.id} className="flex gap-4 pb-6 border-b border-slate-100 relative group items-center">
                    
                    {/* Saree Thumbnail Image */}
                    <div className="w-20 h-24 rounded-2xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200/80 shadow-2xs">
                      <img src={img} alt={product.title} className="w-full h-full object-cover object-center" />
                    </div>

                    {/* Item Details */}
                    <div className="flex-1 space-y-1.5">
                      <h4 className="font-serif text-sm font-bold text-slate-900 line-clamp-1 pr-6">
                        {product.title}
                      </h4>
                      <p className="text-[10px] font-mono font-bold text-slate-400 tracking-wider">
                        SKU: <span className="text-slate-600 uppercase">{skuCode}</span>
                      </p>

                      <div className="flex items-center justify-between pt-1">
                        {/* Price Badge */}
                        <div className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-100 text-xs font-extrabold text-[#E6004C]">
                          ₹{priceVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>

                        {/* Inline Quantity Controls */}
                        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg border border-slate-200">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity?.(product.id, -1)}
                            className="w-5 h-5 rounded-md bg-white flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors"
                            title="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold text-slate-800 px-1 font-mono">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity?.(product.id, 1)}
                            className="w-5 h-5 rounded-md bg-white flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors"
                            title="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Delete Trash Button */}
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      className="absolute top-0 right-0 text-slate-300 hover:text-rose-600 transition-colors p-1"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                  </div>
                );
              })
            )}
          </div>

          {/* ── FOOTER: SUBTOTAL, FREE SHIPPING & CHECKOUT ────────────────────── */}
          {cart.length > 0 && (
            <div className="p-6 border-t border-slate-200 bg-[#FFFDF6] space-y-4 shadow-lg">
              
              {/* Subtotal Row */}
              <div className="flex items-center justify-between pb-2 border-b border-[#F4E3C5]">
                <span className="font-sans text-sm font-bold text-slate-800 uppercase tracking-wider">Subtotal:</span>
                <span className="font-sans font-numeric text-xl font-extrabold text-[#E6004C] tracking-tight">
                  ₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              {/* Free Shipping Progress Indicator (Matching Reference Image) */}
              <div className="space-y-2 p-3.5 rounded-2xl bg-white border border-[#F3E0BD] shadow-2xs">
                <p className="text-[11px] font-bold text-slate-800 text-center flex items-center justify-center gap-1.5">
                  {isFreeShipping ? (
                    <><span>🎉</span> <span>Your order qualifies for FREE shipping!</span></>
                  ) : (
                    <><span>🚚</span> <span>Add ₹{(freeShippingThreshold - subtotal).toLocaleString()} more for FREE shipping!</span></>
                  )}
                </p>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                  <div 
                    className="h-full bg-gradient-to-r from-[#E6004C] via-[#B8860B] to-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Executive Action Buttons */}
              <div className="space-y-2.5 pt-1">
                <Link
                  href="/cart"
                  onClick={onClose}
                  className="w-full py-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-center font-sans text-xs font-extrabold block transition-colors uppercase tracking-wider shadow-2xs"
                >
                  View cart
                </Link>

                <Link
                  href="/cart"
                  onClick={onClose}
                  className="w-full py-4 rounded-full bg-[#1B3B22] hover:bg-[#122A17] text-white text-center font-sans text-xs font-extrabold flex items-center justify-center gap-2 shadow-md transition-all uppercase tracking-widest"
                >
                  <span>Checkout</span> <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

            </div>
          )}

        </div>
      </div>

    </div>
  );

  return ReactDOM.createPortal(drawerContent, document.body);
}
