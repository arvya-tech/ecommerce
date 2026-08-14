'use client';

import React, { useState, useEffect } from 'react';
import { Product } from '@/lib/types';
import { ShoppingCart, ShieldCheck, UserCheck, CheckCircle2, X } from 'lucide-react';
import { getImageUrl } from '@/lib/api';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

export default function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  // Lock body scroll when modal is active to prevent background scrolling
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Use product.images if available, otherwise just use product.image_url as a fallback array
  const images = (product.images && product.images.length > 0)
    ? product.images
    : [{ id: 'fallback', image_url: (product.image_url || ''), is_primary: true, display_order: 0 }];

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const displayCategory = product.category_name || product.category || "General";
  
  // Format attributes for easy display
  const renderAttributes = () => {
    if (!product.attributes || Object.keys(product.attributes).length === 0) return null;
    
    return (
      <div className="mt-8">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-3">Specifications</h4>
        <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-sm">
          {Object.entries(product.attributes).map(([key, value]) => (
            <div key={key} className="flex flex-col border-b border-slate-100 pb-2">
              <span className="text-slate-400 capitalize text-[11px] tracking-wider font-medium">{key}</span>
              <span className="text-slate-800 font-medium text-xs sm:text-sm">{String(value)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-0 sm:p-6 md:p-10">
      {/* Heavy Backdrop to completely cover background page */}
      <div 
        className="fixed inset-0 bg-slate-950/85 backdrop-blur-md transition-opacity z-[499]"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className="relative w-full h-full sm:h-auto sm:max-h-[92vh] max-w-5xl bg-white rounded-none sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col z-[500] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-[510] p-2.5 bg-white text-slate-700 hover:text-black rounded-full shadow-lg border border-slate-200/80 transition-all hover:scale-110 cursor-pointer"
          aria-label="Close details"
        >
          <X className="w-5 h-5 stroke-[2.5]" />
        </button>

        <div className="flex flex-col md:flex-row h-full overflow-y-auto w-full">
          
          {/* Left Column - Gallery */}
          <div className="w-full md:w-1/2 p-6 md:p-10 bg-slate-50 flex flex-col border-r border-slate-100">
            {/* Main Image */}
            <div className="relative w-full aspect-square rounded bg-white shadow-sm overflow-hidden mb-4 border border-slate-200 flex items-center justify-center p-4">
              <img
                src={getImageUrl(images[activeImageIndex]?.image_url, "https://images.unsplash.com/photo-1583391733959-b1411e8c7512?w=800")}
                alt={product.title}
                className="max-w-full max-h-full object-contain"
              />
              
              {/* Trust Badge */}
              <div className="absolute top-4 left-4">
                {product.seller_type === 'SUPER_ADMIN' ? (
                  <span className="badge bg-white text-emerald-700 border border-emerald-700/20 shadow-sm text-xs px-3 py-1.5 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" /> House Collection
                  </span>
                ) : (
                  <span className="badge bg-white text-slate-700 border border-slate-200 shadow-sm text-xs px-3 py-1.5 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-emerald-600" /> {product.partner_company || 'Artisan Partner'}
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto py-2 scrollbar-hide">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 h-20 flex-shrink-0 rounded bg-white border-2 overflow-hidden transition-all ${activeImageIndex === idx ? 'border-emerald-600 shadow-md scale-105' : 'border-slate-200 opacity-60 hover:opacity-100'}`}
                  >
                    <img 
                      src={getImageUrl(img.image_url, "https://images.unsplash.com/photo-1583391733959-b1411e8c7512?w=800")}
                      alt={`Thumbnail ${idx}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Details */}
          <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col bg-white">
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs text-slate-400 uppercase tracking-widest mb-4">
                <span className="font-semibold text-emerald-600 border border-emerald-600/20 px-2 py-0.5 rounded-sm bg-emerald-50">
                  {displayCategory}
                </span>
                {product.stock > 0 ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> In Stock
                  </span>
                ) : (
                  <span className="text-rose-600 font-bold flex items-center gap-1.5">
                    <X className="w-4 h-4" /> Out of Stock
                  </span>
                )}
              </div>

              <h2 className="font-lora font-bold text-3xl md:text-4xl text-slate-900 leading-tight mb-4">
                {product.title}
              </h2>
              
              <div className="mb-6">
                <span className="text-3xl font-lora font-medium text-emerald-800">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="text-slate-600 leading-relaxed font-light mb-8">
                {product.description || "No description provided format for this item."}
              </div>

              {renderAttributes()}
              
            </div>

            {/* Sticky/Bottom Actions */}
            <div className="mt-10 pt-6 border-t border-slate-200">
              <button
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
                disabled={product.stock <= 0}
                className="w-full px-6 py-4 bg-emerald-700 text-white hover:bg-emerald-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all text-sm font-bold uppercase tracking-widest flex items-center justify-center gap-3 rounded shadow-md hover:shadow-lg"
              >
                <ShoppingCart className="w-5 h-5" /> 
                {product.stock > 0 ? 'Add to Cart' : 'Currently Unavailable'}
              </button>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
