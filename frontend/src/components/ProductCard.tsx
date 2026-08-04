'use client';

import React from 'react';
import { Product } from '@/lib/types';
import { ShoppingCart, ShieldCheck, UserCheck, CheckCircle2 } from 'lucide-react';
import { getImageUrl } from '@/lib/api';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewDetails?: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart, onViewDetails }: ProductCardProps) {
  const displayImage = getImageUrl(product.images?.[0]?.image_url || product.image_url, "https://images.unsplash.com/photo-1583391733959-b1411e8c7512?w=800");
  const displayCategory = product.category_name || product.category || "General";

  return (
    <div 
      onClick={() => onViewDetails && onViewDetails(product)}
      className={`glass-panel glass-panel-hover p-4 flex flex-col justify-between h-full group bg-[#fafaf9] border-stone-200 flex-1 ${onViewDetails ? 'cursor-pointer' : ''}`}
    >
      <div>
        {/* Product Image */}
        <div className="relative w-full aspect-square rounded-sm overflow-hidden bg-[#fafaf9] mb-4 border border-stone-200">
          <img
            src={displayImage}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          
          {/* Curated Tag */}
          <div className="absolute top-2 left-2">
            {product.seller_type === 'SUPER_ADMIN' ? (
              <span className="badge bg-[#fafaf9] text-emerald-800 border border-emerald-800/20 shadow-sm text-[9px]">
                <ShieldCheck className="w-3 h-3 text-emerald-800" /> House Collection
              </span>
            ) : (
              <span className="badge bg-[#fafaf9] text-stone-700 border border-stone-200 shadow-sm text-[9px]">
                <UserCheck className="w-3 h-3 text-emerald-700" /> {product.partner_company || 'Artisan Partner'}
              </span>
            )}
          </div>
        </div>

        {/* Product Meta */}
        <div className="flex items-center justify-between text-[9px] text-stone-400 uppercase tracking-widest mb-2">
          <span className="font-semibold text-emerald-600">{displayCategory}</span>
          <span className="text-emerald-800 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-800" /> In Stock
          </span>
        </div>

        <h3 className="font-lora font-bold text-base leading-tight text-stone-800 line-clamp-2 group-hover:text-emerald-800 transition-colors text-center min-h-[2.5rem] mb-1.5">
          {product.title}
        </h3>

        <p className="text-xs font-light text-stone-500 mt-1 line-clamp-2 leading-relaxed text-center">
          {product.description}
        </p>
      </div>

      {/* Footer Price & Add Button */}
      <div className="mt-4 pt-4 border-t border-stone-200 flex flex-col gap-3">
        <div className="text-center">
          <span className="text-xl font-lora font-bold text-stone-900">₹{product.price.toLocaleString('en-IN')}</span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product);
          }}
          className="w-full px-3 py-2 border border-emerald-800 text-emerald-800 hover:bg-emerald-800 hover:text-[#fafaf9] transition-all text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 rounded-sm"
        >
          <ShoppingCart className="w-4 h-4" /> Add to Cart
        </button>
      </div>
    </div>
  );
}
