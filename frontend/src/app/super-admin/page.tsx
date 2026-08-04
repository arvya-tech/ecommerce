'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import AuthModal from '@/components/AuthModal';
import ConfirmModal from '@/components/ConfirmModal';
import ProductManager from '@/components/ProductManager';
import api, { getAuthToken, removeAuthToken, getImageUrl } from '@/lib/api';
import { User, Product, Order, Partner } from '@/lib/types';
import { ShieldCheck, UserPlus, Package, Copy, Check, RefreshCw, ShoppingBag, Truck, Edit3, Trash2, LayoutDashboard, Plus } from 'lucide-react';

export default function SuperAdminPage() {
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

  // Add Product State
  const [productTitle, setProductTitle] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productDesc, setProductDesc] = useState('');
  const [productStock, setProductStock] = useState('100');
  const [productCategory, setProductCategory] = useState('General');
  const [productImg, setProductImg] = useState('');
  const [addingProduct, setAddingProduct] = useState(false);
  const [productMsg, setProductMsg] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, ordersRes, partnersRes, productsRes] = await Promise.all([
        api.get('/api/admin/analytics'),
        api.get('/api/orders/admin'),
        api.get('/api/admin/partners'),
        api.get('/api/products')
      ]);
      setAnalytics(analyticsRes.data);
      setAllOrders(ordersRes.data.orders || []);
      setPartnersList(partnersRes.data);
      setAllProducts(productsRes.data.products || []);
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
      if (res.data.user.role === 'SUPER_ADMIN') {
        fetchAdminData();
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
      fetchAdminData();
      setDeleteModalOpen(false);
      setProductToDelete(null);
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to delete product');
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 border-l-4 border-emerald-500 flex flex-col justify-center">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Total Products</span>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">{analytics?.total_products || 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 border-l-4 border-emerald-500 flex flex-col justify-center">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Active Partners</span>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">{analytics?.total_partners || 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 border-l-4 border-teal-500 flex flex-col justify-center">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Platform Orders</span>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">{analytics?.total_orders || 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 border-l-4 border-green-500 flex flex-col justify-center">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Total Users</span>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">{analytics?.total_users || 0}</p>
        </div>
      </div>
    </div>
  );

  const renderPartners = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 border border-emerald-500/30 space-y-4">
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-emerald-600" />
          <h3 className="font-bold text-lg text-slate-900">Partner Invitation Link Generator</h3>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Generate tokenized invitation links for new brokers or vendor partners. The partner will use this link to onboard, set up their broker profile, and start adding products.
        </p>
        <form onSubmit={handleGenerateInvite} className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="Partner Email (e.g. partner@broker.com)"
            required
            className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
          />
          <input
            type="text"
            value={inviteCompany}
            onChange={(e) => setInviteCompany(e.target.value)}
            placeholder="Company Name (e.g. Acme Logistics)"
            required
            className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
          />
          <button type="submit" className="btn-primary text-xs py-2 justify-center">
            Generate Link
          </button>
        </form>
        {inviteMsg && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-500/30 text-emerald-700 text-xs font-medium">
            {inviteMsg}
          </div>
        )}
        {inviteLink && (
          <div className="mt-4 p-3 rounded-xl bg-white border border-emerald-500/40 flex items-center justify-between gap-3">
            <span className="text-xs font-mono text-emerald-600 truncate">{inviteLink}</span>
            <button
              onClick={copyToClipboard}
              className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg outline-none hover:bg-emerald-100 transition-colors text-xs font-semibold flex items-center gap-1 shrink-0"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-emerald-600" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}
      </div>
      
      {/* Display List of Partners */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
         <h3 className="font-bold text-lg text-slate-900">Active Partners</h3>
         {partnersList?.partners?.length > 0 ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
             {partnersList.partners.map((p: any) => (
               <div key={p.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col gap-2 relative">
                 <div className="flex items-center justify-between">
                   <h4 className="font-bold text-sm text-slate-800 truncate">{p.company_name}</h4>
                   <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase rounded-full">{p.status}</span>
                 </div>
                 <p className="text-[11px] text-slate-500">Contact: {p.user?.email || 'N/A'} <br/> Phone: {p.phone || 'N/A'}</p>
                 <span className="text-[10px] text-slate-400 absolute bottom-4 right-4 uppercase tracking-widest">{p.broker_code}</span>
               </div>
             ))}
           </div>
         ) : (
           <p className="text-xs text-slate-500">No configured partners found.</p>
         )}
      </div>
    </div>
  );

  const renderOrders = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
        <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
          <Truck className="w-5 h-5 text-emerald-600" /> Platform Order Management
        </h3>

        {allOrders.length === 0 ? (
          <p className="text-xs text-slate-500">No orders placed on platform yet.</p>
        ) : (
          <div className="space-y-4">
            {allOrders.map(order => (
              <div key={order.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 text-xs">
                  <div>
                    <span className="font-bold text-slate-900 text-sm">#{order.order_number}</span>
                    <span className="text-slate-500 ml-3">Customer: {order.customer_name} ({order.customer_email})</span>
                  </div>
                  <div className="flex items-center gap-2 uppercase tracking-widest text-[9px] font-bold">
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded">Payment: {order.payment_status}</span>
                    <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded">Status: {order.order_status.replace(/_/g, ' ')}</span>
                  </div>
                </div>

                <div className="text-xs space-y-1">
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px] mb-2">Purchased Items</span>
                  {order.items.map(item => (
                    <div key={item.id} className="flex justify-between text-slate-600 border-b border-slate-50 pb-1 mb-1">
                      <span>{item.product_title} x {item.quantity} {item.partner_company && <span className="text-emerald-600">({item.partner_company})</span>}</span>
                      <span className="font-bold w-20 text-right">₹{item.subtotal.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2">
                     <span className="font-bold text-slate-900">Total Charged:</span>
                     <span className="font-bold text-emerald-700 w-20 text-right">₹{order.total_amount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {editingOrderId === order.id ? (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 mt-4">
                    <h4 className="text-xs font-bold text-slate-800 tracking-wide uppercase">Update Order Shipment Status</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-emerald-500"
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
                        placeholder="Tracking description / Waybill number..."
                        className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="flex gap-2 justify-end pt-2">
                      <button onClick={() => setEditingOrderId(null)} className="px-4 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-800">Cancel</button>
                      <button 
                        onClick={() => handleUpdateOrderStatus(order.id)} 
                        disabled={updating}
                        className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 disabled:opacity-50 transition-colors"
                      >
                        {updating ? 'Updating...' : 'Confirm Update'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => { setEditingOrderId(order.id); setNewStatus(order.order_status); setStatusDesc(''); }}
                    className="mt-2 text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Update Status & Add Tracking Logs
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderProducts = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl shadow-sm p-6 border border-emerald-500/30">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-emerald-400" />
          <h3 className="font-bold text-lg text-slate-900">Global Product Catalog</h3>
        </div>
        <button 
          onClick={() => { setAddingProduct(true); setEditingProduct(null); }}
          className="btn-primary py-2 px-4 bg-emerald-600 hover:bg-emerald-500 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Global Product
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
        {allProducts.length === 0 ? (
          <p className="text-xs text-slate-500">No products available in the catalog yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {allProducts.map(product => {
              const displayImage = getImageUrl(product.images?.[0]?.image_url || product.image_url);
              return (
              <div key={product.id} className="bg-white p-3 rounded-xl border border-slate-300 flex flex-col justify-between group">
                <div>
                  <div className="h-32 bg-slate-100 rounded-lg overflow-hidden mb-3 relative">
                    {displayImage ? (
                      <img src={displayImage} alt={product.title} className="w-full h-full object-cover opacity-80" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500">
                        <ShoppingBag className="w-8 h-8" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button 
                        onClick={() => { setEditingProduct(product); setAddingProduct(true); }}
                        className="p-2 bg-white/20 hover:bg-white/40 rounded-lg text-white"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => confirmDeleteProduct(product.id)}
                        className="p-2 bg-rose-500/80 hover:bg-rose-500 rounded-lg text-white"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 line-clamp-1" title={product.title}>{product.title}</h4>
                  <p className="text-xs text-slate-500 truncate">{product.category_name || product.category || 'Uncategorized'}</p>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-bold text-emerald-400 text-sm">₹{product.price.toLocaleString('en-IN')}</span>
                  <span className="text-xs text-slate-500">Stock: {product.stock}</span>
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
    <div className="h-screen flex flex-col overflow-hidden bg-slate-50 text-slate-800">
      <Navbar
        cartCount={0}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
        onLogout={() => { removeAuthToken(); setCurrentUser(null); }}
      />

      <main className="flex-1 w-full flex flex-col md:flex-row px-0 lg:px-0 overflow-hidden">
        {!currentUser || currentUser.role !== 'SUPER_ADMIN' ? (
          <div className="w-full px-6 py-8">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-12 text-center text-slate-600 space-y-4 max-w-2xl mx-auto mt-10">
              <p className="text-base font-semibold">
                {!currentUser
                  ? 'Please sign in with Super Admin credentials.'
                  : 'Access denied. Super Admin role required.'}
              </p>
              <button onClick={() => setIsAuthOpen(true)} className="btn-primary">
                Log In as Super Admin
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="w-full px-6 py-8 grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white border border-slate-200 rounded-xl shadow-sm h-28 animate-pulse bg-slate-100/40" />
            ))}
          </div>
        ) : (
          <>
            <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-6 flex flex-col space-y-6 shrink-0 overflow-y-auto md:border-b-0 border-b">
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-6 h-6 text-emerald-600" /> Admin Portal
                </h1>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Control Center</p>
              </div>

              <nav className="flex flex-col space-y-2">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'dashboard' ? 'bg-emerald-100 text-emerald-700 border border-emerald-500/30' : 'text-slate-500 hover:bg-white/5 hover:text-slate-800'}`}
                >
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </button>
                <button
                  onClick={() => setActiveTab('partners')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'partners' ? 'bg-emerald-100 text-emerald-700 border border-emerald-500/30' : 'text-slate-500 hover:bg-white/5 hover:text-slate-800'}`}
                >
                  <UserPlus className="w-4 h-4" /> Partners
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'orders' ? 'bg-emerald-100 text-emerald-700 border border-emerald-500/30' : 'text-slate-500 hover:bg-white/5 hover:text-slate-800'}`}
                >
                  <Truck className="w-4 h-4" /> Orders
                </button>
                <button
                  onClick={() => setActiveTab('products')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'products' ? 'bg-emerald-100 text-emerald-700 border border-emerald-500/30' : 'text-slate-500 hover:bg-white/5 hover:text-slate-800'}`}
                >
                  <Package className="w-4 h-4" /> Products
                </button>
              </nav>

            </aside>

            <div className="flex-1 p-6 md:p-10 lg:p-12 overflow-y-auto w-full h-full relative">
              {activeTab === 'dashboard' && renderDashboard()}
              {activeTab === 'partners' && renderPartners()}
              {activeTab === 'orders' && renderOrders()}
              {activeTab === 'products' && renderProducts()}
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
        message="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Delete"
        isDestructive={true}
      />
    </div>
  );
}
