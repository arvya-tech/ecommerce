'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Product } from '@/lib/types';
import { Heart, Search, ArrowLeftRight, Check, ShoppingCart } from 'lucide-react';
import { getImageUrl } from '@/lib/api';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewDetails?: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart, onViewDetails }: ProductCardProps) {
  const router = useRouter();
  const [wished, setWished] = useState(false);
  const [added, setAdded] = useState(false);
  const [isTouched, setIsTouched] = useState(false);

  const handleCardClick = () => {
    if (onViewDetails) {
      onViewDetails(product);
    } else {
      router.push(`/product/${product.id}`);
    }
  };

  const displayImage = getImageUrl(
    product.images?.[0]?.image_url || product.image_url || (product as any).image || (product as any).imageUrl,
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=600'
  );

  const skuCode = product.attributes?.sku || `A${product.id.slice(0, 4).toUpperCase()}`;
  const priceVal = typeof product.price === 'number' ? product.price : parseFloat(product.price || '0');
  const hasOffer = product.seller_type === 'SUPER_ADMIN' || (product as any).has_offer;

  const handleCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div 
      className="flex flex-col items-center text-center group w-full relative"
      onMouseEnter={() => setIsTouched(true)}
      onMouseLeave={() => setIsTouched(false)}
    >
      
      {/* ── IMAGE CONTAINER WITH HOVER/TOUCH CAPSULE ────────────────────────── */}
      <div 
        className="relative w-full aspect-[4/4.6] rounded-2xl overflow-hidden bg-[#F4F4F4] cursor-pointer shadow-2xs group-hover:shadow-md transition-all duration-300"
        onClick={handleCardClick}
        onTouchStart={(e) => {
          // Toggle capsule on mobile touch specifically for this card
          setIsTouched(prev => !prev);
        }}
      >
        {/* Product Saree Image */}
        <img 
          src={displayImage} 
          alt={product.title} 
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=600';
          }}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />

        {/* Top Right Floating Action Capsule Bar — Appears ONLY when THIS card is hovered or touched */}
        <div 
          className={`absolute top-3 right-3 bg-white rounded-2xl shadow-xl p-1.5 flex flex-col gap-2 text-slate-700 transition-all duration-300 transform z-10 border border-[#E8D89A]/80 ${
            isTouched 
              ? 'opacity-100 pointer-events-auto translate-x-0' 
              : 'opacity-0 pointer-events-none translate-x-2 group-hover:opacity-100 group-hover:pointer-events-auto group-hover:translate-x-0'
          }`}
          onClick={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
        >
          
          {/* Compare Icon */}
          <button 
            type="button"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#FFFDF6] hover:text-[#B8860B] hover:scale-110 transition-all cursor-pointer"
            title="Compare Saree"
            onClick={(e) => { e.stopPropagation(); }}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </button>

          {/* Quick View Search Icon */}
          <button 
            type="button"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#FFF5F8] hover:text-[#E6004C] hover:scale-110 transition-all cursor-pointer"
            title="Quick View Modal"
            onClick={(e) => { 
              e.stopPropagation(); 
              if (onViewDetails) onViewDetails(product); 
              else router.push(`/product/${product.id}`); 
            }}
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          {/* Wishlist Heart Icon */}
          <button 
            type="button"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#FFF5F8] hover:scale-110 transition-all cursor-pointer"
            title="Add to Wishlist"
            onClick={(e) => { e.stopPropagation(); setWished(!wished); }}
          >
            <Heart className={`w-3.5 h-3.5 ${wished ? 'fill-[#E6004C] text-[#E6004C]' : 'text-slate-700 hover:text-[#E6004C]'}`} />
          </button>

        </div>
      </div>

      {/* ── CARD BODY (Title, SKU, Offer Box, Price, Add to Cart Hover Button) ─────── */}
      <div className="pt-3 pb-2 flex flex-col items-center text-center space-y-1.5 w-full">
        
        {/* Product Title */}
        <h3 
          className="font-sans text-sm font-medium text-slate-800 hover:text-[#B8860B] transition-colors cursor-pointer line-clamp-1"
          onClick={() => router.push(`/product/${product.id}`)}
        >
          {product.title}
        </h3>

        {/* SKU Code */}
        <p className="text-[11px] font-sans font-bold text-slate-400 tracking-wider">
          Sku: <span className="text-slate-500 uppercase">{skuCode}</span>
        </p>

        {/* Match with Sale Collection Gold Banner (Reference Image 2) */}
        {hasOffer && (
          <div className="w-full my-1 p-2.5 rounded-xl bg-[#FFFDF6] border border-[#E8D89A] flex items-center gap-2 text-left">
            <div className="w-6 h-6 rounded-full bg-[#B8860B] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
              ✦
            </div>
            <div>
              <div className="text-[11px] font-extrabold text-slate-800 leading-tight">Match with Sale Collection</div>
              <div className="text-[9px] text-[#7A6A3A] leading-tight">Get 90% Off When Paired with Same-value Sale Saree</div>
            </div>
          </div>
        )}

        {/* Price */}
        <div className="pt-1 pb-1 font-sans text-sm font-extrabold text-[#E6004C]">
          ₹{priceVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>

        {/* Modern Premium Add to Cart Button */}
        <div 
          className="w-full max-w-[155px] pt-1 flex items-center justify-center cursor-pointer"
          onClick={handleCartClick}
        >
          <button
            type="button"
            className={`w-full py-2.5 px-4 rounded-full transition-all duration-300 shadow-sm hover:shadow-md flex items-center justify-center gap-2 font-sans text-xs font-extrabold uppercase tracking-wider ${
              added
                ? 'bg-[#E6004C] text-white'
                : 'bg-[#1B3B22] text-white hover:bg-[#E6004C] hover:scale-[1.03]'
            }`}
            title="Add to Cart"
          >
            {added ? (
              <span className="flex items-center gap-1.5 font-sans text-xs font-bold">
                <Check className="w-3.5 h-3.5" /> Added
              </span>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5 text-white shrink-0" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>

      </div>

    </div>
  );
}
