'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import ProductCard from '@/components/ProductCard';
import ProductModal from '@/components/ProductModal';
import api, { getAuthToken, removeAuthToken } from '@/lib/api';
import { getCart, addToCartHelper, removeFromCartHelper, updateCartQuantityHelper } from '@/lib/cartHelper';
import { Product, User, Category } from '@/lib/types';
import { Grid3X3, Grid2X2, ArrowDown, SlidersHorizontal, X, ChevronDown, Check } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'default',    label: 'Default sorting' },
  { value: 'price-low',  label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'newest',     label: 'Newest Arrivals' },
];

/* ── Category Metadata ────────────────────────────────── */
const META: Record<string, { name: string; desc: string }> = {
  mangalagiri: {
    name: 'Mangalagiri Pattu',
    desc: 'Discover Our Curated Selection of Mangalagiri Pattu Sarees, Chosen for Graceful Drapes, Beautiful Craftsmanship and Memorable Occasions.',
  },
  kanchi: {
    name: 'Kanchi Silk Pattu',
    desc: 'Exquisite Kanchi Silk Sarees Crafted for Weddings & Celebrations. Pure Silk, Real Zari, Timeless Grandeur.',
  },
  kota: {
    name: 'Kota Sarees',
    desc: 'Lightweight & Breathable Kota Doria Sarees — Handwoven for Everyday Elegance and Warm Weather Comfort.',
  },
  fancy: {
    name: 'Fancy Sarees',
    desc: 'Vibrant & Modern Fancy Sarees Crafted for Celebrations, Festive Evenings, and Unforgettable Moments.',
  },
  banarasi: {
    name: 'Banarasi Katan Silk',
    desc: 'Royal Banarasi Silk Sarees Featuring Intricate Zari Weaving, Regal Motifs, and Luxurious Texture.',
  },
  'ashadam-sale': {
    name: 'Discount Products',
    desc: 'Discover Our Curated Selection of Discount Products Sarees, Chosen for Graceful Drapes, Beautiful Craftsmanship and Memorable Occasions.',
  },
  'discount-products': {
    name: 'Discount Products',
    desc: 'Discover Our Curated Selection of Discount Products Sarees, Chosen for Graceful Drapes, Beautiful Craftsmanship and Memorable Occasions.',
  },
};

export default function CollectionPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || '';

  const meta = META[slug] ?? {
    name: slug.split('-').map(w => w[0]?.toUpperCase() + w.slice(1)).join(' ') + ' Saree',
    desc: `Discover Our Curated Selection of ${slug} Sarees, Handwoven for Graceful Drapes and Timeless Style.`,
  };

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Filters State
  const [priceMax, setPriceMax] = useState<number>(37500);
  const [onSaleOnly, setOnSaleOnly] = useState<boolean>(false);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>('default');
  const [perPage, setPerPage] = useState<number>(24);
  const [gridCols, setGridCols] = useState<number>(3); // 3 or 4 cols
  const [catSearch, setCatSearch] = useState<string>('');
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState<boolean>(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [isSortOpen, setIsSortOpen] = useState<boolean>(false);
  const sortRef = useRef<HTMLDivElement>(null);

  // Click outside to close sort dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Modals & Cart
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    // Auth Check
    const token = getAuthToken();
    if (token) {
      api.get('/api/auth/me').then(res => setCurrentUser(res.data.user)).catch(() => {});
    }

    // Load Cart
    const savedCart = localStorage.getItem('omni_cart');
    if (savedCart) {
      try { setCart(JSON.parse(savedCart)); } catch {}
    }

    // Load Categories
    api.get('/api/v1/categories').then(res => setCategories(res.data)).catch(() => {});
  }, []);

  // Fetch Category Products
  useEffect(() => {
    fetchCategoryProducts();
  }, [slug, priceMax, onSaleOnly, inStockOnly, sortBy]);

  const fetchCategoryProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/products');
      let allProds: Product[] = Array.isArray(res.data) ? res.data : (res.data.products || []);

      // Filter by category slug matching
      let prods = allProds.filter(p => {
        const catName = (p.category_name || p.category || '').toLowerCase();
        return catName.includes(slug.toLowerCase()) || slug.toLowerCase().includes(catName);
      });

      if (prods.length === 0) prods = allProds; // Fallback to all if category empty

      // Apply price filter
      prods = prods.filter(p => {
        const itemPrice = p.price ?? (p as any).base_price ?? 0;
        return itemPrice === 0 || itemPrice <= priceMax;
      });

      // Apply stock filter
      if (inStockOnly) {
        prods = prods.filter(p => {
          const itemStock = p.stock ?? (p as any).total_stock ?? 0;
          return itemStock > 0;
        });
      }

      // Apply Sorting
      if (sortBy === 'price-low') {
        prods.sort((a, b) => (a.price ?? (a as any).base_price ?? 0) - (b.price ?? (b as any).base_price ?? 0));
      } else if (sortBy === 'price-high') {
        prods.sort((a, b) => (b.price ?? (b as any).base_price ?? 0) - (a.price ?? (a as any).base_price ?? 0));
      }

      setProducts(prods);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const syncCart = () => setCart(getCart());
    syncCart();
    window.addEventListener('omni_cart_updated', syncCart);
    return () => window.removeEventListener('omni_cart_updated', syncCart);
  }, []);

  // Cart Drawer State
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  const handleAddToCart = (product: Product) => {
    addToCartHelper(product, 1);
    setIsCartDrawerOpen(true);
  };

  const totalCartItems = cart.reduce((acc, curr) => acc + curr.quantity, 0);
  const totalCartPrice = cart.reduce((acc, curr) => {
    const p = typeof curr.product.price === 'number' ? curr.product.price : parseFloat(curr.product.price || '0');
    return acc + (p * curr.quantity);
  }, 0);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      
      {/* ── HEADER ────────────────────────────────────────────────────────── */}
      <Navbar
        cartCount={totalCartItems}
        cartTotal={totalCartPrice}
        onOpenAuth={() => router.push('/login')}
        currentUser={currentUser}
        onLogout={() => { removeAuthToken(); setCurrentUser(null); }}
        onOpenCart={() => setIsCartDrawerOpen(true)}
      />

      <main className="flex-1">
        <style>{`
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
          .animate-shimmer {
            animation: shimmer 1.8s infinite linear;
          }
        `}</style>
        
        {/* ══ 1. CATEGORY HERO BANNER ("CURATED SAREE EDIT" — Reference Image 1) ═ */}
        <section 
          className="w-full min-h-[520px] lg:min-h-[580px] flex flex-col items-center justify-center py-12 px-6 border-b border-[#F4E3C5] text-center relative overflow-hidden"
          style={{
            background: 'radial-gradient(ellipse at 85% 90%, rgba(230,0,76,0.08), transparent 50%), radial-gradient(ellipse at 15% 10%, rgba(255,248,230,1), transparent 60%), #FFFDF6'
          }}
        >
          
          {/* Concentric Double Circle Star Ornaments */}
          <div className="absolute left-8 lg:left-16 top-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-[#F3E2C4] p-2 flex items-center justify-center pointer-events-none hidden md:flex">
            <div className="w-full h-full rounded-full border border-[#F8E7C4] flex items-center justify-center">
              <span className="text-[#D4AF37] text-xs">✦</span>
            </div>
          </div>

          <div className="absolute right-8 lg:right-16 top-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-[#F3E2C4] p-2 flex items-center justify-center pointer-events-none hidden md:flex">
            <div className="w-full h-full rounded-full border border-[#F8E7C4] flex items-center justify-center">
              <span className="text-[#D4AF37] text-xs">✦</span>
            </div>
          </div>

          <div className="max-w-4xl mx-auto space-y-5 lg:space-y-6 relative z-10">
            
            {/* Ornament Subtitle */}
            <div className="inline-flex items-center gap-3 text-[10px] font-mono tracking-[4px] uppercase text-[#B8860B]">
              <span className="w-10 h-[1px] bg-[#B8860B]" />
              CURATED SAREE EDIT
              <span className="w-10 h-[1px] bg-[#B8860B]" />
            </div>

            {/* Main Headline with Yellow Highlight Pill */}
            <h1 className="font-sans text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-none">
              Explore{' '}
              <span className="relative inline-block ml-1">
                <span className="absolute inset-y-1.5 -inset-x-3 bg-[#FFF5D1] rounded-2xl -z-10 transform -rotate-1" />
                <span className="font-serif italic font-light text-[#E6004C]">{meta.name}</span>
              </span>
            </h1>

            {/* Description */}
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto font-sans leading-relaxed">
              {meta.desc}
            </p>

            {/* Real-time Category Stat Counter & Feature Pills */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <div className="px-5 py-3 rounded-xl bg-white border border-[#F3E0BD] shadow-2xs text-center min-w-[140px]">
                <span className="font-sans font-extrabold text-2xl text-[#E6004C] block leading-none mb-1">
                  {products.length > 0 ? products.length : '57'}
                </span>
                <span className="text-[8px] font-bold text-[#B8860B] uppercase tracking-widest block">STYLES TO EXPLORE</span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-700 bg-white px-5 py-3.5 rounded-full border border-[#F3E0BD] shadow-2xs">
                <span className="text-[#E6004C]">♦</span> <span>Handpicked Styles</span>
                <span className="text-[#E6004C]">♦</span> <span>Timeless Craft</span>
                <span className="text-[#E6004C]">♦</span> <span>Easy Shopping</span>
              </div>
            </div>

            {/* Explore Collection Pill Button */}
            <div className="pt-3 flex flex-col items-center">
              <button
                onClick={() => {
                  const el = document.getElementById('catalog-grid');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#E6004C] text-white font-sans text-xs font-extrabold uppercase tracking-wider shadow-lg hover:bg-[#c40040] transition-all"
              >
                EXPLORE COLLECTION <ArrowDown className="w-4 h-4" />
              </button>

              {/* Bottom Ornament Line under Button */}
              <div className="inline-flex items-center gap-2 mt-4 text-[#D4AF37]">
                <span className="w-8 h-[1px] bg-[#D4AF37]" />
                <span className="text-[10px]">◆</span>
                <span className="w-8 h-[1px] bg-[#D4AF37]" />
              </div>
            </div>

          </div>
        </section>

        {/* ══ 2. MAIN CATALOG SECTION (Left Sticky Filter + Product Grid) ══ */}
        <section id="catalog-grid" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* ── LEFT SIDEBAR FILTERS (Desktop Only: Reference Image 2) ────────────────── */}
            <aside className="hidden lg:block lg:sticky lg:top-[92px] self-start space-y-8 bg-[#FFFDF8] p-6 rounded-2xl border border-[#E8D89A]/60 h-fit shadow-xs">
              
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <h3 className="font-serif font-bold text-lg text-slate-900 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#B8860B]" /> Filter Catalog
                </h3>
                <button
                  onClick={() => {
                    setPriceMax(37500);
                    setOnSaleOnly(false);
                    setInStockOnly(false);
                  }}
                  className="text-[11px] text-[#B8860B] hover:underline font-semibold"
                >
                  Reset All
                </button>
              </div>

              {/* 1. Filter By Price */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">Filter By Price</label>
                  <span className="text-[10px] font-mono font-bold text-[#E6004C] bg-[#FFF5F8] px-2 py-0.5 rounded-full border border-rose-200">
                    Max: ₹{priceMax.toLocaleString()}
                  </span>
                </div>

                <div className="pt-1">
                  <input
                    type="range"
                    min={650}
                    max={37500}
                    step={500}
                    value={priceMax}
                    onChange={(e) => setPriceMax(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#E6004C]"
                  />
                </div>

                <div className="flex items-center justify-between pt-1 text-xs font-sans font-bold text-slate-700">
                  <span className="px-3 py-1 rounded-full bg-[#FFFDF6] border border-[#E8D89A] text-[11px] text-slate-800 font-mono">
                    ₹650 — ₹{priceMax.toLocaleString()}
                  </span>
                  <button
                    onClick={fetchCategoryProducts}
                    className="px-3.5 py-1.5 bg-[#E6004C] text-white rounded-lg text-[10px] uppercase font-extrabold hover:bg-[#c40040] transition-colors shadow-2xs"
                  >
                    Filter
                  </button>
                </div>
              </div>

              {/* 2. Searchable Categories Dropdown Menu (Reference Image 3) */}
              <div className="space-y-2 relative">
                <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">Categories</label>
                
                {/* Select Box Header Trigger */}
                <button
                  type="button"
                  onClick={() => setIsCatDropdownOpen(!isCatDropdownOpen)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 flex items-center justify-between font-sans shadow-2xs hover:border-[#B8860B] transition-colors"
                >
                  <span className="truncate">{meta.name}</span>
                  <span className="text-slate-400 text-[10px]">{isCatDropdownOpen ? '▲' : '▼'}</span>
                </button>

                {/* Dropdown Menu List (Matching Reference Image 3) */}
                {isCatDropdownOpen && (
                  <div className="w-full bg-white border border-slate-200 rounded-2xl p-2 space-y-1 shadow-lg z-30 font-sans">
                    
                    {/* Search Input inside Dropdown */}
                    <div className="relative mb-2">
                      <input
                        type="text"
                        placeholder="Select A Category"
                        value={catSearch}
                        onChange={(e) => setCatSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#E6004C]"
                      />
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
                    </div>

                    {/* Category Items List */}
                    <div className="max-h-48 overflow-y-auto space-y-1 pr-1 border-t border-slate-100 pt-2">
                      {[
                        { label: 'Banarasi Saree', slug: 'banarasi' },
                        { label: 'Cotton Sarees', slug: 'cotton' },
                        { label: 'Designer Saree', slug: 'designer' },
                        { label: 'Discount Products', slug: 'ashadam-sale' },
                        { label: 'Fancy Saree', slug: 'fancy' },
                        { label: 'Mangalagiri Pattu Saree', slug: 'mangalagiri' },
                        { label: 'Kanchi Silk Pattu Saree', slug: 'kanchi' },
                        { label: 'Kota Saree', slug: 'kota' }
                      ]
                        .filter(item => item.label.toLowerCase().includes(catSearch.toLowerCase()))
                        .map(item => {
                          const isActive = slug === item.slug || (slug === 'ashadam-sale' && item.slug === 'ashadam-sale') || (slug === 'designer' && item.slug === 'designer');
                          return (
                            <button
                              key={item.slug}
                              type="button"
                              onClick={() => {
                                router.push(`/collection/${item.slug}`);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                                isActive 
                                  ? 'bg-[#E6004C] text-white shadow-xs' 
                                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                    </div>

                  </div>
                )}
              </div>

              {/* 3. Stock Status Checkboxes */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">Stock Status</label>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer font-sans">
                  <input
                    type="checkbox"
                    checked={onSaleOnly}
                    onChange={(e) => setOnSaleOnly(e.target.checked)}
                    className="w-4 h-4 rounded-md accent-[#E6004C]"
                  />
                  <span>On Sale</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer font-sans">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 rounded-md accent-[#E6004C]"
                  />
                  <span>In Stock</span>
                </label>
              </div>

            </aside>

            {/* ── RIGHT MAIN PRODUCT CATALOG ───────────────────────────────── */}
            <div className="lg:col-span-3 space-y-6">
              
              {/* Controls Bar (Results Count, Real-Time Show Per Page, Grid Switcher, Sorting) */}
              <div className="sticky top-[52px] lg:top-[92px] z-30 flex items-center justify-between gap-2 p-2.5 sm:p-4 rounded-none lg:rounded-2xl bg-white border-b border-[#E8D89A]/80 lg:border lg:shadow-sm text-xs font-sans text-slate-600 transition-all">
                
                {/* Result Count & Mobile Filter Trigger */}
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(true)}
                    className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#E6004C] text-white rounded-xl text-xs font-bold shadow-2xs hover:bg-[#c40040] transition-colors"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Filters</span>
                    {(onSaleOnly || inStockOnly || priceMax < 37500) && (
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    )}
                  </button>

                  <div className="text-[11px] sm:text-xs">
                    Showing <span className="font-bold text-slate-900">1–{Math.min(products.length, perPage)}</span> of <span className="font-bold text-slate-900">{products.length}</span> <span className="hidden xs:inline">Results</span>
                  </div>
                </div>

                {/* Right Tools Group */}
                <div className="flex items-center gap-2 sm:gap-6">
                  
                  {/* Real-Time View Per Page Trigger (Hidden on Mobile) */}
                  <div className="hidden lg:flex items-center gap-1.5 sm:gap-2">
                    <span className="font-semibold text-slate-700 hidden sm:inline">Show :</span>
                    {[9, 12, 18, 24].map(num => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setPerPage(num)}
                        className={`px-2 py-1 rounded-lg text-xs font-bold transition-all ${
                          perPage === num 
                            ? 'bg-[#E6004C] text-white shadow-2xs' 
                            : 'text-slate-600 hover:text-black hover:bg-slate-100'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>

                  {/* Grid Column Switcher (Hidden on Mobile) */}
                  <div className="hidden lg:flex items-center gap-1.5 border-l border-slate-200 pl-4">
                    <button
                      type="button"
                      onClick={() => setGridCols(3)}
                      className={`p-1.5 rounded-lg transition-colors ${gridCols === 3 ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-black'}`}
                      aria-label="3 column grid"
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGridCols(4)}
                      className={`p-1.5 rounded-lg transition-colors ${gridCols === 4 ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-black'}`}
                      aria-label="4 column grid"
                    >
                      <Grid2X2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Modern Interactive Sorting Dropdown */}
                  <div className="relative border-l border-slate-200 pl-2 sm:pl-4" ref={sortRef}>
                    <button
                      type="button"
                      onClick={() => setIsSortOpen(!isSortOpen)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:border-[#B8860B] rounded-xl text-[11px] sm:text-xs font-medium text-slate-800 transition-colors shadow-2xs cursor-pointer focus:outline-none"
                    >
                      <span>{SORT_OPTIONS.find(o => o.value === sortBy)?.label || 'Default sorting'}</span>
                      <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${isSortOpen ? 'rotate-180 text-[#E6004C]' : ''}`} />
                    </button>

                    {isSortOpen && (
                      <div className="absolute right-0 top-[calc(100%+6px)] w-48 sm:w-52 bg-white border border-[#E8D89A]/80 rounded-2xl shadow-xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                        <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 px-3 py-1 border-b border-slate-100 mb-1">
                          Sort Products By
                        </div>
                        {SORT_OPTIONS.map(opt => {
                          const isSelected = sortBy === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                setSortBy(opt.value);
                                setIsSortOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                                isSelected 
                                  ? 'bg-rose-50 text-[#E6004C]' 
                                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                              }`}
                            >
                              <span>{opt.label}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-[#E6004C]" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                </div>

              </div>

              {/* Product Grid */}
              {loading ? (
                <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${gridCols === 4 ? '4' : '3'} gap-6`}>
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className="flex flex-col items-center text-center space-y-3 w-full animate-pulse">
                      {/* Image Shimmer Box */}
                      <div className="w-full aspect-[4/4.6] rounded-2xl bg-gradient-to-r from-slate-100 via-slate-200/70 to-slate-100 bg-[length:200%_100%] animate-shimmer" />
                      <div className="h-4 w-3/4 bg-slate-200 rounded-full" />
                      <div className="h-3 w-1/3 bg-slate-200/80 rounded-full" />
                      <div className="h-4 w-2/5 bg-rose-100/70 rounded-full" />
                      <div className="h-9 w-28 bg-[#1B3B22]/20 rounded-full" />
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-16 space-y-3 bg-[#FFFDF8] rounded-2xl border border-slate-200">
                  <p className="font-serif text-lg text-slate-500 italic">No sarees match your selected filters.</p>
                  <button
                    onClick={() => { setPriceMax(37500); }}
                    className="px-6 py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-[#B8860B] transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className={`grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-${gridCols === 4 ? '4' : '3'} gap-3 sm:gap-6`}>
                  {products.slice(0, perPage).map(product => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={handleAddToCart}
                      onViewDetails={setSelectedProduct}
                    />
                  ))}
                </div>
              )}

            </div>

          </div>

        </section>

      </main>

      {/* ── FOOTER ────────────────────────────────────────────────────────── */}
      <Footer />

      {/* Product Details Modal */}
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

      {/* ── MOBILE FILTER DRAWER MODAL ────────────────────────────────────── */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200 lg:hidden">
          <div className="w-full max-w-sm bg-[#FFFDF8] h-full overflow-y-auto p-6 flex flex-col justify-between space-y-6 shadow-2xl">
            
            {/* Drawer Header */}
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <h3 className="font-serif font-bold text-lg text-slate-900 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#B8860B]" /> Filter Catalog
                </h3>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setPriceMax(37500);
                      setOnSaleOnly(false);
                      setInStockOnly(false);
                    }}
                    className="text-[11px] text-[#B8860B] hover:underline font-semibold"
                  >
                    Reset All
                  </button>
                  <button
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="p-1 rounded-full text-slate-400 hover:text-black hover:bg-slate-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Price Filter */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">Filter By Price</label>
                  <span className="text-[10px] font-mono font-bold text-[#E6004C] bg-[#FFF5F8] px-2 py-0.5 rounded-full border border-rose-200">
                    Max: ₹{priceMax.toLocaleString()}
                  </span>
                </div>

                <input
                  type="range"
                  min={650}
                  max={37500}
                  step={500}
                  value={priceMax}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#E6004C]"
                />

                <div className="flex items-center justify-between text-xs font-sans font-bold text-slate-700">
                  <span className="px-3 py-1 rounded-full bg-[#FFFDF6] border border-[#E8D89A] text-[11px] font-mono">
                    ₹650 — ₹{priceMax.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Searchable Categories List inside Drawer */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">Categories</label>
                
                <div className="relative mb-2">
                  <input
                    type="text"
                    placeholder="Search Categories..."
                    value={catSearch}
                    onChange={(e) => setCatSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#E6004C]"
                  />
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
                </div>

                <div className="max-h-40 overflow-y-auto space-y-1 pr-1 border-t border-slate-100 pt-2">
                  {[
                    { label: 'Banarasi Saree', slug: 'banarasi' },
                    { label: 'Cotton Sarees', slug: 'cotton' },
                    { label: 'Designer Saree', slug: 'designer' },
                    { label: 'Discount Products', slug: 'ashadam-sale' },
                    { label: 'Fancy Saree', slug: 'fancy' },
                    { label: 'Mangalagiri Pattu Saree', slug: 'mangalagiri' },
                    { label: 'Kanchi Silk Pattu Saree', slug: 'kanchi' },
                    { label: 'Kota Saree', slug: 'kota' }
                  ]
                    .filter(item => item.label.toLowerCase().includes(catSearch.toLowerCase()))
                    .map(item => {
                      const isActive = slug === item.slug || (slug === 'ashadam-sale' && item.slug === 'ashadam-sale');
                      return (
                        <button
                          key={item.slug}
                          type="button"
                          onClick={() => {
                            setIsMobileFilterOpen(false);
                            router.push(`/collection/${item.slug}`);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                            isActive 
                              ? 'bg-[#E6004C] text-white shadow-xs' 
                              : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Stock Status */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">Stock Status</label>
                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onSaleOnly}
                    onChange={(e) => setOnSaleOnly(e.target.checked)}
                    className="w-4 h-4 rounded-md accent-[#E6004C]"
                  />
                  <span>On Sale</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 rounded-md accent-[#E6004C]"
                  />
                  <span>In Stock</span>
                </label>
              </div>
            </div>

            {/* Apply Filters Footer CTA */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <button
                onClick={() => {
                  fetchCategoryProducts();
                  setIsMobileFilterOpen(false);
                }}
                className="w-full py-3.5 bg-[#E6004C] text-white rounded-xl text-xs font-extrabold uppercase tracking-wider shadow-md hover:bg-[#c40040] transition-colors"
              >
                Apply Filters ({products.length} Sarees)
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
