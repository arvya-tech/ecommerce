'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import AuthModal from '@/components/AuthModal';
import ConfirmModal from '@/components/ConfirmModal';
import ProductManager from '@/components/ProductManager';
import api, { getAuthToken, removeAuthToken, getImageUrl } from '@/lib/api';
import { User, Product, Order } from '@/lib/types';
import { UserCheck, Plus, Package, DollarSign, ShoppingBag, X, CheckCircle2 } from 'lucide-react';

export default function PartnerDashboardPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [metrics, setMetrics] = useState<any>(null);
  const [partnerProducts, setPartnerProducts] = useState<Product[]>([]);
  const [partnerOrders, setPartnerOrders] = useState<Order[]>([]);

  // Add Product Modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('199.99');
  const [stock, setStock] = useState('50');
  const [category, setCategory] = useState('Mangalagiri Pattu');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchPartnerData = async () => {
    setLoading(true);
    try {
      const [dashRes, prodRes, ordRes] = await Promise.all([
        api.get('/api/partner/dashboard'),
        api.get('/api/partner/products'),
        api.get('/api/partner/orders')
      ]);
      setMetrics(dashRes.data);
      setPartnerProducts(prodRes.data.products || []);
      setPartnerOrders(ordRes.data.orders || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const checkAuth = async () => {
    const token = getAuthToken();
    if (!token) {
      setCurrentUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/api/auth/me');
      setCurrentUser(res.data.user);
      if (res.data.user.role === 'PARTNER') {
        fetchPartnerData();
      } else {
        setLoading(false);
      }
    } catch {
      setCurrentUser(null);
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const confirmDeleteProduct = (id: string) => {
    setProductToDelete(id);
    setDeleteModalOpen(true);
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      await api.delete(`/api/products/${productToDelete}`);
      fetchPartnerData();
      setDeleteModalOpen(false);
      setProductToDelete(null);
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to delete product');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Navbar
        cartCount={0}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
        onLogout={() => { removeAuthToken(); setCurrentUser(null); }}
      />

      <main className="flex-1 w-full px-6 lg:px-12 py-8 space-y-8">
        
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
              <UserCheck className="w-8 h-8 text-emerald-400" /> Partner / Broker Dashboard
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage your partner products, track customer purchases for your items, and view earnings.
            </p>
          </div>

          {currentUser?.role === 'PARTNER' && (
            <button
              onClick={() => { setIsAddOpen(true); setEditingProduct(null); }}
              className="btn-primary bg-gradient-to-r from-emerald-600 to-teal-600 shadow-emerald-500/20"
            >
              <Plus className="w-4 h-4" /> Add Partner Product
            </button>
          )}
        </div>

        {msg && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm font-medium">
            {msg}
          </div>
        )}

        {!currentUser || currentUser.role !== 'PARTNER' ? (
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-12 text-center text-slate-600 space-y-4">
            <p className="text-base font-semibold">
              {!currentUser
                ? 'Please sign in with a Partner / Broker account.'
                : 'Access restricted. Your current account role is not PARTNER.'}
            </p>
            <button
              onClick={() => setIsAuthOpen(true)}
              className="btn-primary"
            >
              Switch Account / Sign In
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white border border-slate-200 rounded-xl shadow-sm h-32 animate-pulse bg-slate-100/40" />
            ))}
          </div>
        ) : (
          <>
            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 border-l-4 border-emerald-500 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-bold uppercase">Listed Products</span>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">{metrics?.total_products || 0}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Package className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 border-l-4 border-emerald-500 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-bold uppercase">Orders Placed</span>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">{metrics?.total_orders || 0}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 border-l-4 border-teal-500 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-bold uppercase">Total Partner Revenue</span>
                  <p className="text-3xl font-extrabold text-emerald-400 mt-1">₹{(metrics?.total_revenue || 0).toLocaleString('en-IN')}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Partner Products List */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
              <h3 className="font-bold text-lg text-slate-900">Your Listed Partner Products</h3>
              {partnerProducts.length === 0 ? (
                <p className="text-xs text-slate-500">No products added yet. Click 'Add Partner Product' to list one.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {partnerProducts.map(p => {
                    const displayImage = getImageUrl(p.images?.[0]?.image_url || p.image_url);
                    return (
                    <div key={p.id} className="bg-white p-4 rounded-xl border border-slate-200 flex gap-3 items-center group relative cursor-pointer hover:border-emerald-300">
                      <img src={displayImage || 'https://via.placeholder.com/150'} alt={p.title} className="w-14 h-14 rounded-lg object-cover bg-slate-100" />
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 line-clamp-1">{p.title}</h4>
                        <p className="text-xs text-emerald-600 font-semibold mt-0.5">₹{p.price.toLocaleString('en-IN')}</p>
                        <p className="text-[10px] text-slate-500">Stock: {p.stock}</p>
                      </div>
                      
                      {/* Overlay actions */}
                      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button 
                             onClick={() => { setEditingProduct(p); setIsAddOpen(true); }}
                             className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-md text-slate-600"
                         >
                           <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                         </button>
                         <button 
                             onClick={() => confirmDeleteProduct(p.id)}
                             className="p-1.5 bg-rose-50 hover:bg-rose-100 rounded-md text-rose-600"
                         >
                           <X className="w-4 h-4" />
                         </button>
                      </div>
                    </div>
                  )})}
                </div>
              )}
            </div>

            {/* Orders for Partner Products */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
              <h3 className="font-bold text-lg text-slate-900">Orders Received For Your Products</h3>
              {partnerOrders.length === 0 ? (
                <p className="text-xs text-slate-500">No orders placed for your items yet.</p>
              ) : (
                <div className="space-y-3">
                  {partnerOrders.map(ord => (
                    <div key={ord.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                      <div className="flex flex-wrap items-center justify-between text-xs border-b border-slate-200 pb-2">
                        <div>
                          <span className="font-bold text-slate-900">#{ord.order_number}</span>
                          <span className="text-slate-500 ml-2">Customer: {ord.customer_name} ({ord.shipping_phone})</span>
                        </div>
                        <span className="badge badge-admin">{ord.order_status.replace(/_/g, ' ')}</span>
                      </div>
                      <div className="space-y-1">
                        {ord.partner_items?.map(item => (
                          <div key={item.id} className="flex justify-between text-xs text-slate-600">
                            <span>{item.product_title} x {item.quantity}</span>
                            <span className="font-bold">₹{item.subtotal.toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Add/Edit Product Modal */}
      {isAddOpen && (
        <ProductManager 
           product={editingProduct}
           onCancel={() => { setIsAddOpen(false); setEditingProduct(null); }}
           onSave={() => { setIsAddOpen(false); setEditingProduct(null); fetchPartnerData(); }}
        />
      )}

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(user) => {
          setCurrentUser(user);
          if (user.role === 'PARTNER') fetchPartnerData();
        }}
      />

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteProduct}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Delete"
        isDestructive={true}
      />
    </div>
  );
}
