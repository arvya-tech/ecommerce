'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import AuthModal from '@/components/AuthModal';
import ProductModal from '@/components/ProductModal';
import api, { getAuthToken, removeAuthToken } from '@/lib/api';
import { Product, User, Category } from '@/lib/types';
import { Search, Filter, Sparkles, ShieldCheck, UserCheck, ShoppingCart, Facebook, Twitter, Instagram } from 'lucide-react';
import Link from 'next/link';

export default function StorefrontPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sellerFilter, setSellerFilter] = useState<string>('ALL');
  
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Fetch Current User & Dynamic Role Check
  const checkAuthAndRoute = async () => {
    const token = getAuthToken();
    if (!token) {
      setCurrentUser(null);
      setIsCheckingAuth(false);
      fetchProducts();
      return;
    }
    try {
      const res = await api.get('/api/auth/me');
      const user = res.data.user;
      setCurrentUser(user);

      if (user.role === 'SUPER_ADMIN') {
        router.push('/super-admin');
      } else if (user.role === 'PARTNER') {
        router.push('/partner');
      } else {
        // Customer User stay on Customer Storefront
        setIsCheckingAuth(false);
        fetchProducts();
      }
    } catch {
      removeAuthToken();
      setCurrentUser(null);
      setIsCheckingAuth(false);
      fetchProducts();
    }
  };

  // Fetch Catalog Products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (selectedCategory !== 'All') params.category_id = selectedCategory;
      if (search) params.search = search;
      if (sellerFilter !== 'ALL') params.seller_type = sellerFilter;

      const res = await api.get('/api/products', { params });
      setProducts(res.data.products || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuthAndRoute();

    // Load local cart
    const savedCart = localStorage.getItem('omni_cart');
    if (savedCart) {
      try { setCart(JSON.parse(savedCart)); } catch {}
    }

    const fetchCategories = async () => {
      try {
        const res = await api.get('/api/v1/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchProducts();
    }
  }, [selectedCategory, search, sellerFilter]);

  const handleAddToCart = (product: Product) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      let updated;
      if (existing) {
        updated = prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      } else {
        updated = [...prev, { product, quantity: 1 }];
      }
      localStorage.setItem('omni_cart', JSON.stringify(updated));
      return updated;
    });
  };

  const handleLogout = () => {
    removeAuthToken();
    setCurrentUser(null);
    router.push('/sign-in');
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f4]">
        <div className="text-emerald-700 text-sm font-lora italic flex items-center gap-2">
          <Sparkles className="w-5 h-5 animate-spin" /> Preparing Storefront...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f4] font-inter">
      <Navbar
        cartCount={totalCartCount}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className="flex-1 w-full px-6 lg:px-12 py-10 space-y-12">
        
        {/* Banner Hero */}
        <section className="relative overflow-hidden rounded-lg shadow-md p-10 md:p-20 min-h-[400px] flex items-center justify-center border border-stone-200">
          {/* Background Image */}
          <div 
            className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=2670&auto=format&fit=crop")' }}
          />
          
          {/* Premium Glass Overlay for Readability */}
          <div className="absolute inset-0 z-0 bg-[#fafaf9]/70 backdrop-blur-[4px]" />
          
          <div className="max-w-4xl space-y-6 relative z-10 mx-auto text-center">
            <span className="inline-block text-xs font-bold tracking-widest uppercase text-emerald-600 border-b border-emerald-600/30 pb-1 mb-2">
              Curated Excellence
            </span>

            <h1 className="text-4xl sm:text-6xl font-lora text-stone-900 leading-tight">
              The Heritage Wardrobe
            </h1>

            <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-2xl mx-auto font-light">
              Explore authentic products direct from our curated inventory and verified artisanal partners. Tradition in every detail, crafted for the modern connoisseur.
            </p>

            <div className="pt-6 flex flex-wrap gap-4 justify-center">
              <Link href="/orders" className="btn-primary rounded-full px-8 uppercase tracking-wider text-xs">
                View My Orders
              </Link>
            </div>
          </div>
        </section>

        {/* Scrolling Promotional Marquee */}
        <section className="relative overflow-hidden bg-emerald-950 border border-emerald-900 rounded-sm py-5 shadow-inner flex items-center">
          <div className="flex animate-marquee whitespace-nowrap will-change-transform">
            {/* We duplicate the content a few times so the scroll is infinite and seamless */}
            {[...Array(4)].map((_, idx) => (
              <div key={idx} className="flex items-center space-x-12 mx-6 text-stone-200 font-bold uppercase tracking-[0.2em] text-xs">
                <span className="flex items-center gap-3"><Sparkles className="w-4 h-4 text-emerald-500" /> NEW ARRIVALS</span>
                <span className="flex items-center gap-3"><Sparkles className="w-4 h-4 text-emerald-500" /> CURATED COLLECTIONS</span>
                <span className="flex items-center gap-3"><Sparkles className="w-4 h-4 text-emerald-500" /> VERIFIED ARTISANS</span>
                <span className="flex items-center gap-3"><Sparkles className="w-4 h-4 text-emerald-500" /> PREMIUM QUALITY</span>
                <span className="flex items-center gap-3"><Sparkles className="w-4 h-4 text-emerald-500" /> SECURE CHECKOUT</span>
                <span className="flex items-center gap-3"><Sparkles className="w-4 h-4 text-emerald-500" /> WORLDWIDE SHIPPING</span>
              </div>
            ))}
          </div>
          
          {/* Edge Gradients for smooth fade-in/out */}
          <div className="absolute top-0 left-0 bottom-0 w-24 bg-gradient-to-r from-emerald-950 to-transparent z-10 pointer-events-none" />
          <div className="absolute top-0 right-0 bottom-0 w-24 bg-gradient-to-l from-emerald-950 to-transparent z-10 pointer-events-none" />
        </section>

        {/* Filters & Search Controls */}
        <section className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-stone-200 pb-6">
          
          {/* Category Navigation */}
          <div className="flex items-center gap-6 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`text-sm tracking-wider uppercase whitespace-nowrap transition-all pb-1 border-b-2 ${
                selectedCategory === 'All'
                  ? 'border-emerald-800 text-emerald-800 font-bold'
                  : 'border-transparent text-stone-500 hover:text-emerald-800'
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`text-sm tracking-wider uppercase whitespace-nowrap transition-all pb-1 border-b-2 ${
                  selectedCategory === cat.id
                    ? 'border-emerald-800 text-emerald-800 font-bold'
                    : 'border-transparent text-stone-500 hover:text-emerald-800'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Seller Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            {/* Seller Select */}
            <select
              value={sellerFilter}
              onChange={(e) => setSellerFilter(e.target.value)}
              className="bg-transparent border-b border-stone-200 px-2 py-2 text-sm font-medium text-stone-700 focus:outline-none focus:border-emerald-800 transition-colors"
            >
              <option value="ALL">All Curators</option>
              <option value="SUPER_ADMIN">House Inventory</option>
              <option value="PARTNER">Verified Artisans</option>
            </select>

            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-0 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search collection..."
                className="w-full bg-transparent border-b border-stone-200 pl-7 pr-2 py-2 text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:border-emerald-800 transition-colors"
              />
            </div>
          </div>

        </section>

        {/* Product Grid */}
        <section>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-[400px] animate-pulse bg-stone-200/50 rounded-sm" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center text-stone-500">
              <p className="text-lg font-lora italic">No items found in this collection.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-y-12 gap-x-8">
              {products.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onViewDetails={setSelectedProduct}
                />
              ))}
            </div>
          )}
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-emerald-950 text-stone-300 py-12 px-6 lg:px-12 mt-12 border-t border-emerald-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left side: App Name + Socials */}
          <div className="space-y-4">
            <h3 className="text-2xl font-lora text-stone-100">OmniTrade</h3>
            <p className="text-sm text-emerald-200/80 max-w-sm">
              Heritage Expressions. Experience premium quality direct from our curated inventory and verified artisanal partners.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a href="#" className="p-2 bg-emerald-900 rounded-full hover:bg-emerald-800 transition-colors">
                <Facebook className="w-5 h-5 text-emerald-100" />
              </a>
              <a href="#" className="p-2 bg-emerald-900 rounded-full hover:bg-emerald-800 transition-colors">
                <Twitter className="w-5 h-5 text-emerald-100" />
              </a>
              <a href="#" className="p-2 bg-emerald-900 rounded-full hover:bg-emerald-800 transition-colors">
                <Instagram className="w-5 h-5 text-emerald-100" />
              </a>
            </div>
          </div>

          {/* Right side: Categories */}
          <div className="md:justify-self-end space-y-4 w-full md:w-auto">
            <h4 className="text-sm font-bold uppercase tracking-wider text-stone-100">Categories</h4>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-3">
              {categories.map(cat => (
                <li key={cat.id}>
                  <button 
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-xs hover:text-white transition-colors text-emerald-200/80 uppercase tracking-widest text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-emerald-900/50 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-emerald-200/60">
          <p>&copy; {new Date().getFullYear()} OmniTrade. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-stone-300">Privacy Policy</a>
            <a href="#" className="hover:text-stone-300">Terms of Service</a>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(user) => {
          setCurrentUser(user);
          if (user.role === 'SUPER_ADMIN') router.push('/super-admin');
          else if (user.role === 'PARTNER') router.push('/partner');
          else fetchProducts();
        }}
      />

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
}
