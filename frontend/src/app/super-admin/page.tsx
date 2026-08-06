'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import AuthModal from '@/components/AuthModal';
import ConfirmModal from '@/components/ConfirmModal';
import ProductManager from '@/components/ProductManager';
import api, { getAuthToken, removeAuthToken, getImageUrl } from '@/lib/api';
import { User, Product, Order } from '@/lib/types';
import { 
  ShieldCheck, UserPlus, Package, Copy, Check, RefreshCw, 
  ShoppingBag, Truck, Edit3, Trash2, LayoutDashboard, Plus, 
  Crown, Sparkles, TrendingUp, Users, ArrowUpRight, CheckCircle2, AlertCircle 
} from 'lucide-react';

export default function SuperAdminPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Tab State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'partners' | 'orders' | 'products'>('dashboard');

  const [analytics, setAnalytics] = useState<any>(null);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [partnersList, setPartnersList] = useState<any>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  // Invite Partner State
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteCompany, setInviteCompany] = useState('');
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [inviteMsg, setInviteMsg] = useState('');

  // Status Editor State
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState('SHIPPED');
  const [statusDesc, setStatusDesc] = useState('');
  const [updating, setUpdating] = useState(false);

  // Product Manager State
  const [addingProduct, setAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, ordersRes, partnersRes, productsRes] = await Promise.allSettled([
        api.get('/api/admin/analytics'),
        api.get('/api/orders/admin'),
        api.get('/api/admin/partners'),
        api.get('/api/products')
      ]);
      
      if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value.data);
      if (ordersRes.status === 'fulfilled') setAllOrders(ordersRes.value.data.orders || []);
      if (partnersRes.status === 'fulfilled') setPartnersList(partnersRes.value.data);
      if (productsRes.status === 'fulfilled') setAllProducts(productsRes.value.data.products || []);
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
      router.push('/login');
      return;
    }
    try {
      const res = await api.get('/api/auth/me');
      setCurrentUser(res.data.user);
      if (res.data.user.role === 'SUPER_ADMIN') {
        fetchAdminData();
      } else {
        setLoading(false);
        router.push('/login');
      }
    } catch {
      setCurrentUser(null);
      setLoading(false);
      router.push('/login');
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const handleGenerateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteMsg('');
    setInviteLink('');
    try {
      const res = await api.post('/api/admin/invite-partner', {
        email: inviteEmail,
        company_name: inviteCompany
      });
      setInviteLink(res.data.invite_link);
      setInviteMsg('Partner invitation link generated successfully!');
      fetchAdminData();
    } catch (e: any) {
      setInviteMsg(e.response?.data?.error || 'Failed to generate partner invitation');
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdateOrderStatus = async (orderId: string) => {
    setUpdating(true);
    try {
      await api.put(`/api/orders/${orderId}/status`, {
        status: newStatus,
        description: statusDesc || `Status updated to ${newStatus} by Super Admin.`
      });
      setEditingOrderId(null);
      setStatusDesc('');
      fetchAdminData();
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  const confirmDeleteProduct = (id: string) => {
    setProductToDelete(id);
    setDeleteModalOpen(true);
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      await api.delete(`/api/products/${productToDelete}`);
      fetchAdminData();
      setDeleteModalOpen(false);
      setProductToDelete(null);
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to delete product');
    }
  };

  // Group products by category
  const categoryCounts = allProducts.reduce((acc: Record<string, number>, p) => {
    const catName = p.category_name || p.category || 'Handloom Sarees';
    acc[catName] = (acc[catName] || 0) + 1;
    return acc;
  }, {});

  /* ── 1. DASHBOARD VIEW ────────────────────────────────────────────────── */
  const renderDashboard = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1F1912] via-[#2A2118] to-[#1F1912] p-8 text-white shadow-xl border border-[#D4AF37]/30">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B8860B]/20 border border-[#D4AF37]/40 text-[#EEDC9A] text-xs font-semibold tracking-wider uppercase mb-3">
              <Crown className="w-3.5 h-3.5 text-[#D4AF37]" /> Super Admin Executive Portal
            </div>
            <h2 className="text-2xl md:text-3xl font-serif font-semibold text-[#FFFDF6] tracking-tight">
              Varnam Handlooms Management
            </h2>
            <p className="text-xs md:text-sm text-[#E2D6C0] mt-1 max-w-xl leading-relaxed">
              Full administrative oversight over product catalog uploads, partner integrations, order fulfillment, and customer accounts.
            </p>
          </div>
          <button
            onClick={() => { setAddingProduct(true); setEditingProduct(null); }}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#B8860B] to-[#D4AF37] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#B8860B]/30 hover:brightness-110 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Upload New Saree Product
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-[#E8D89A]/60 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all border-t-4 border-t-[#B8860B]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Total Products</span>
            <div className="w-10 h-10 rounded-xl bg-[#FAF5E8] flex items-center justify-center text-[#B8860B]">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-serif font-bold text-[#1A1A1A] mt-3">{analytics?.total_products || allProducts.length || 0}</p>
          <span className="text-[11px] text-[#B8860B] font-medium mt-2 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Active catalog items
          </span>
        </div>

        <div className="bg-white border border-[#E8D89A]/60 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all border-t-4 border-t-[#D4AF37]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Active Partners</span>
            <div className="w-10 h-10 rounded-xl bg-[#FAF5E8] flex items-center justify-center text-[#B8860B]">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-serif font-bold text-[#1A1A1A] mt-3">{analytics?.total_partners || partnersList?.partners?.length || 0}</p>
          <span className="text-[11px] text-[#B8860B] font-medium mt-2 inline-flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> Verified weavers & brokers
          </span>
        </div>

        <div className="bg-white border border-[#E8D89A]/60 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all border-t-4 border-t-[#B8860B]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Platform Orders</span>
            <div className="w-10 h-10 rounded-xl bg-[#FAF5E8] flex items-center justify-center text-[#B8860B]">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-serif font-bold text-[#1A1A1A] mt-3">{analytics?.total_orders || allOrders.length || 0}</p>
          <span className="text-[11px] text-emerald-600 font-medium mt-2 inline-flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Real-time customer orders
          </span>
        </div>

        <div className="bg-white border border-[#E8D89A]/60 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all border-t-4 border-t-[#D4AF37]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Total Users</span>
            <div className="w-10 h-10 rounded-xl bg-[#FAF5E8] flex items-center justify-center text-[#B8860B]">
              <Crown className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-serif font-bold text-[#1A1A1A] mt-3">{analytics?.total_users || 0}</p>
          <span className="text-[11px] text-[#B8860B] font-medium mt-2 inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Platform accounts
          </span>
        </div>
      </div>

      {/* Saree Category Breakdown */}
      <div className="bg-white border border-[#E8D89A]/60 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-amber-100 pb-4">
          <div>
            <h3 className="font-serif font-semibold text-lg text-[#1A1A1A]">Handloom Saree Categories Overview</h3>
            <p className="text-xs text-slate-500">Products count grouped by handloom weaving collection</p>
          </div>
          <span className="text-xs font-bold text-[#B8860B] bg-[#FAF5E8] px-3 py-1 rounded-full border border-[#E8D89A]">
            {Object.keys(categoryCounts).length} Active Categories
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pt-2">
          {Object.entries(categoryCounts).map(([catName, count]) => (
            <div key={catName} className="p-4 rounded-xl border border-amber-100 bg-[#FFFDF8] hover:border-[#B8860B] transition-all">
              <span className="text-xs font-serif font-bold text-[#1A1A1A] block truncate">{catName}</span>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-[#B8860B] font-bold">{count} Sarees</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Live</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  /* ── 2. PARTNERS VIEW ─────────────────────────────────────────────────── */
  const renderPartners = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Partner Link Generator */}
      <div className="bg-white border border-[#E8D89A] rounded-2xl p-6 shadow-sm space-y-4 bg-gradient-to-br from-white via-[#FFFDF6] to-[#FAF5E8]/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#B8860B] text-white flex items-center justify-center">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-lg text-[#1A1A1A]">Partner & Weaver Invitation Generator</h3>
            <p className="text-xs text-slate-500">Generate tokenized invitation links for new brokers or vendor partners</p>
          </div>
        </div>

        <form onSubmit={handleGenerateInvite} className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="Partner Email (e.g. weaver@varnam.com)"
            required
            className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#B8860B]"
          />
          <input
            type="text"
            value={inviteCompany}
            onChange={(e) => setInviteCompany(e.target.value)}
            placeholder="Company / Handlooms Name"
            required
            className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#B8860B]"
          />
          <button 
            type="submit" 
            className="px-6 py-2.5 bg-gradient-to-r from-[#B8860B] to-[#D4AF37] text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-md hover:brightness-110 transition-all justify-center"
          >
            Generate Link
          </button>
        </form>

        {inviteMsg && (
          <div className="p-3 rounded-xl bg-[#FAF5E8] border border-[#E8D89A] text-[#B8860B] text-xs font-semibold">
            {inviteMsg}
          </div>
        )}

        {inviteLink && (
          <div className="p-3.5 rounded-xl bg-white border border-[#B8860B] flex items-center justify-between gap-3 shadow-sm">
            <span className="text-xs font-mono text-[#B8860B] truncate">{inviteLink}</span>
            <button
              onClick={copyToClipboard}
              className="px-4 py-1.5 bg-[#B8860B] text-white rounded-lg text-xs font-bold hover:bg-[#966d09] transition-colors flex items-center gap-1.5 shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
          </div>
        )}
      </div>

      {/* Active Partners List */}
      <div className="bg-white border border-[#E8D89A]/60 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-serif font-bold text-lg text-[#1A1A1A]">Registered Partners</h3>
        {partnersList?.partners?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {partnersList.partners.map((p: any) => (
              <div key={p.id} className="p-5 rounded-2xl border border-amber-100 bg-[#FFFDF8] flex flex-col gap-3 relative hover:border-[#B8860B] transition-all">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif font-bold text-sm text-[#1A1A1A] truncate">{p.company_name}</h4>
                  <span className="px-2.5 py-0.5 bg-[#FAF5E8] border border-[#E8D89A] text-[#B8860B] text-[10px] font-bold uppercase rounded-full">{p.status}</span>
                </div>
                <p className="text-xs text-slate-600 space-y-1">
                  <span className="block truncate">Email: {p.user?.email || 'N/A'}</span>
                  <span className="block">Phone: {p.phone || 'N/A'}</span>
                </p>
                <div className="pt-2 border-t border-amber-100 flex items-center justify-between text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                  <span>Broker Code</span>
                  <span className="text-[#B8860B] font-mono font-bold">{p.broker_code}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">No active partner accounts found.</p>
        )}
      </div>
    </div>
  );

  /* ── 3. ORDERS VIEW ──────────────────────────────────────────────────── */
  const renderOrders = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="bg-white border border-[#E8D89A]/60 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-amber-100 pb-4">
          <div>
            <h3 className="font-serif font-bold text-lg text-[#1A1A1A]">Platform Customer Orders</h3>
            <p className="text-xs text-slate-500">Manage order fulfillment, shipment status, and waybill tracking logs</p>
          </div>
          <span className="text-xs font-bold text-[#B8860B] bg-[#FAF5E8] px-3 py-1 rounded-full border border-[#E8D89A]">
            {allOrders.length} Total Orders
          </span>
        </div>

        {allOrders.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <ShoppingBag className="w-10 h-10 mx-auto text-amber-300 mb-2" />
            <p className="text-sm font-semibold">No orders placed on platform yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {allOrders.map(order => (
              <div key={order.id} className="bg-white p-5 rounded-2xl border border-amber-100 shadow-sm space-y-4 hover:border-[#B8860B] transition-all">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 text-xs">
                  <div>
                    <span className="font-serif font-bold text-[#1A1A1A] text-base">#{order.order_number}</span>
                    <span className="text-slate-500 ml-3 font-medium">Customer: {order.customer_name} ({order.customer_email})</span>
                  </div>
                  <div className="flex items-center gap-2 uppercase tracking-widest text-[10px] font-bold">
                    <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full">Payment: {order.payment_status}</span>
                    <span className="px-3 py-1 bg-[#FAF5E8] border border-[#E8D89A] text-[#B8860B] rounded-full">{order.order_status.replace(/_/g, ' ')}</span>
                  </div>
                </div>

                <div className="text-xs space-y-2">
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Purchased Items</span>
                  {order.items.map(item => (
                    <div key={item.id} className="flex justify-between text-slate-700 border-b border-slate-50 pb-1.5">
                      <span>{item.product_title} x {item.quantity} {item.partner_company && <span className="text-[#B8860B] font-semibold">({item.partner_company})</span>}</span>
                      <span className="font-bold text-[#1A1A1A]">₹{item.subtotal.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 text-sm font-bold">
                     <span className="text-slate-800">Total Order Value:</span>
                     <span className="text-[#B8860B]">₹{order.total_amount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {editingOrderId === order.id ? (
                  <div className="p-5 bg-[#FFFDF8] rounded-xl border border-[#E8D89A] space-y-4 mt-4">
                    <h4 className="text-xs font-bold text-[#1A1A1A] tracking-wider uppercase">Update Shipment Status & Tracking</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-xs font-medium text-slate-800 outline-none focus:border-[#B8860B]"
                      >
                        <option value="ORDER_RECEIVED">ORDER_RECEIVED</option>
                        <option value="PAYMENT_VERIFIED">PAYMENT_VERIFIED</option>
                        <option value="PROCESSING">PROCESSING</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>

                      <input
                        type="text"
                        value={statusDesc}
                        onChange={(e) => setStatusDesc(e.target.value)}
                        placeholder="Waybill number / tracking note..."
                        className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 outline-none focus:border-[#B8860B]"
                      />
                    </div>
                    <div className="flex gap-2 justify-end pt-2">
                      <button onClick={() => setEditingOrderId(null)} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800">Cancel</button>
                      <button 
                        onClick={() => handleUpdateOrderStatus(order.id)} 
                        disabled={updating}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#B8860B] to-[#D4AF37] text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 disabled:opacity-50 transition-colors"
                      >
                        {updating ? 'Updating...' : 'Confirm Update'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => { setEditingOrderId(order.id); setNewStatus(order.order_status); setStatusDesc(''); }}
                    className="mt-2 text-xs font-bold text-[#B8860B] hover:underline flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Update Shipment Status & Tracking Logs
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  /* ── 4. PRODUCTS VIEW ─────────────────────────────────────────────────── */
  const renderProducts = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-[#E8D89A]/60 rounded-2xl p-6 shadow-sm">
        <div>
          <h3 className="font-serif font-bold text-lg text-[#1A1A1A]">Global Saree Catalog</h3>
          <p className="text-xs text-slate-500">Upload saree products to categories so they appear in real-time on the customer portal</p>
        </div>
        <button 
          onClick={() => { setAddingProduct(true); setEditingProduct(null); }}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#B8860B] to-[#D4AF37] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#B8860B]/30 hover:brightness-110 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Saree Product
        </button>
      </div>

      {/* Catalog Grid */}
      <div className="bg-white border border-[#E8D89A]/60 rounded-2xl p-6 shadow-sm">
        {allProducts.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Package className="w-10 h-10 mx-auto text-amber-300 mb-2" />
            <p className="text-sm font-semibold">No products available in the catalog yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {allProducts.map(product => {
              const displayImage = getImageUrl(
                product.images?.[0]?.image_url || product.image_url || (product as any).image,
                'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=600'
              );
              return (
              <div key={product.id} className="bg-white rounded-2xl border border-amber-100 p-4 flex flex-col justify-between group hover:border-[#B8860B] hover:shadow-lg transition-all duration-300">
                <div>
                  <div className="aspect-square bg-[#FAF5E8] rounded-xl overflow-hidden mb-3 relative">
                    <img src={displayImage} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    
                    <div className="absolute inset-0 bg-[#1F1912]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-xs">
                      <button 
                        onClick={() => { setEditingProduct(product); setAddingProduct(true); }}
                        className="p-2.5 bg-white text-[#1A1A1A] rounded-xl font-bold shadow-md hover:bg-[#B8860B] hover:text-white transition-all"
                        title="Edit Saree"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => confirmDeleteProduct(product.id)}
                        className="p-2.5 bg-rose-600 text-white rounded-xl font-bold shadow-md hover:bg-rose-700 transition-all"
                        title="Delete Saree"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold text-[#B8860B] bg-[#FAF5E8] px-2.5 py-0.5 rounded-full border border-[#E8D89A] inline-block mb-1.5 uppercase">
                    {product.category_name || product.category || 'Handloom'}
                  </span>
                  
                  <h4 className="text-xs font-serif font-bold text-[#1A1A1A] line-clamp-1" title={product.title}>
                    {product.title}
                  </h4>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="font-bold text-[#1A1A1A] text-sm">₹{product.price.toLocaleString('en-IN')}</span>
                  <span className="text-[11px] text-slate-500 font-medium">Stock: {product.stock}</span>
                </div>
              </div>
            )})}
          </div>
        )}
      </div>

      {addingProduct && (
        <ProductManager 
          product={editingProduct} 
          onCancel={() => { setAddingProduct(false); setEditingProduct(null); }} 
          onSave={() => { setAddingProduct(false); setEditingProduct(null); fetchAdminData(); }} 
        />
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-slate-800">
      
      {/* Top Navbar */}
      <Navbar
        cartCount={0}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
        onLogout={() => { removeAuthToken(); setCurrentUser(null); }}
      />

      {/* Main Control Panel */}
      <main className="flex-1 w-full flex flex-col md:flex-row overflow-hidden">
        {!currentUser || currentUser.role !== 'SUPER_ADMIN' ? (
          <div className="w-full px-6 py-12 flex justify-center">
            <div className="bg-white border border-[#E8D89A] rounded-2xl shadow-xl p-12 text-center text-slate-700 space-y-5 max-w-md w-full">
              <div className="w-16 h-16 rounded-full bg-[#FAF5E8] text-[#B8860B] mx-auto flex items-center justify-center">
                <Crown className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-xl text-[#1A1A1A]">Super Admin Portal</h3>
                <p className="text-xs text-slate-500 mt-1">
                  {!currentUser
                    ? 'Please sign in with your Super Admin credentials.'
                    : 'Access restricted. Super Admin credentials required.'}
                </p>
              </div>
              <button 
                onClick={() => setIsAuthOpen(true)} 
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#B8860B] to-[#D4AF37] text-white text-xs font-bold uppercase tracking-wider shadow-lg hover:brightness-110 transition-all"
              >
                Sign In as Super Admin
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="w-full p-8 grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white border border-amber-100 rounded-2xl h-32 animate-pulse bg-amber-50/30" />
            ))}
          </div>
        ) : (
          <>
            {/* Executive Sidebar */}
            <aside className="w-full md:w-64 bg-white border-r border-[#E8D89A]/80 p-6 flex flex-col space-y-8 shrink-0 md:border-b-0 border-b shadow-sm">
              <div className="pb-4 border-b border-amber-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#B8860B] to-[#D4AF37] text-white flex items-center justify-center shadow-md">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="font-serif font-bold text-base text-[#1A1A1A] leading-tight">
                      Admin Portal
                    </h1>
                    <span className="text-[9px] font-bold text-[#B8860B] uppercase tracking-widest block">
                      Varnam Handlooms
                    </span>
                  </div>
                </div>
              </div>

              <nav className="flex flex-col space-y-2">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'dashboard' ? 'bg-gradient-to-r from-[#B8860B] to-[#D4AF37] text-white shadow-md shadow-[#B8860B]/20' : 'text-slate-600 hover:bg-[#FAF5E8] hover:text-[#B8860B]'}`}
                >
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </button>

                <button
                  onClick={() => setActiveTab('products')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'products' ? 'bg-gradient-to-r from-[#B8860B] to-[#D4AF37] text-white shadow-md shadow-[#B8860B]/20' : 'text-slate-600 hover:bg-[#FAF5E8] hover:text-[#B8860B]'}`}
                >
                  <Package className="w-4 h-4" /> Saree Products
                </button>

                <button
                  onClick={() => setActiveTab('orders')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'orders' ? 'bg-gradient-to-r from-[#B8860B] to-[#D4AF37] text-white shadow-md shadow-[#B8860B]/20' : 'text-slate-600 hover:bg-[#FAF5E8] hover:text-[#B8860B]'}`}
                >
                  <Truck className="w-4 h-4" /> Orders
                </button>

                <button
                  onClick={() => setActiveTab('partners')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'partners' ? 'bg-gradient-to-r from-[#B8860B] to-[#D4AF37] text-white shadow-md shadow-[#B8860B]/20' : 'text-slate-600 hover:bg-[#FAF5E8] hover:text-[#B8860B]'}`}
                >
                  <UserPlus className="w-4 h-4" /> Partners
                </button>
              </nav>

              <div className="pt-6 border-t border-amber-100 mt-auto">
                <div className="p-3.5 rounded-xl bg-[#FFFDF8] border border-amber-200 text-xs">
                  <span className="text-[10px] font-bold text-[#B8860B] uppercase tracking-widest block mb-1">Logged In Account</span>
                  <p className="font-semibold text-slate-800 truncate">{currentUser.email}</p>
                </div>
              </div>
            </aside>

            {/* Main Content Workspace */}
            <div className="flex-1 p-6 md:p-10 lg:p-12 overflow-y-auto w-full h-full">
              {activeTab === 'dashboard' && renderDashboard()}
              {activeTab === 'products' && renderProducts()}
              {activeTab === 'orders' && renderOrders()}
              {activeTab === 'partners' && renderPartners()}
            </div>
          </>
        )}
      </main>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(user) => {
          setCurrentUser(user);
          if (user.role === 'SUPER_ADMIN') fetchAdminData();
        }}
      />

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteProduct}
        title="Delete Product"
        message="Are you sure you want to delete this product from the global catalog? This action cannot be undone."
        confirmText="Delete"
        isDestructive={true}
      />
    </div>
  );
}
