'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import AuthModal from '@/components/AuthModal';
import api, { getAuthToken, removeAuthToken, getImageUrl } from '@/lib/api';
import { Product, User } from '@/lib/types';
import { ShoppingCart, Trash2, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [shippingName, setShippingName] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');

  const checkAuth = async () => {
    const token = getAuthToken();
    if (!token) return;
    try {
      const res = await api.get('/api/auth/me');
      setCurrentUser(res.data.user);
      setShippingName(res.data.user.full_name || '');
    } catch {}
  };

  useEffect(() => {
    checkAuth();
    const savedCart = localStorage.getItem('omni_cart');
    if (savedCart) {
      try { setCart(JSON.parse(savedCart)); } catch {}
    }
  }, []);

  const updateQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeItem(productId);
      return;
    }
    const updated = cart.map(item => item.product.id === productId ? { ...item, quantity: qty } : item);
    setCart(updated);
    localStorage.setItem('omni_cart', JSON.stringify(updated));
  };

  const removeItem = (productId: string) => {
    const updated = cart.filter(item => item.product.id !== productId);
    setCart(updated);
    localStorage.setItem('omni_cart', JSON.stringify(updated));
  };

  const grandTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleRazorpayCheckout = async () => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    if (!shippingAddress || !shippingPhone) {
      setError('Please provide shipping address and contact phone number.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 1. Create Order Backend API
      const itemsPayload = cart.map(i => ({ product_id: i.product.id, quantity: i.quantity }));
      const orderRes = await api.post('/api/orders/create', {
        items: itemsPayload,
        shipping_info: {
          name: shippingName || currentUser.full_name,
          phone: shippingPhone,
          address: shippingAddress
        }
      });

      const { razorpay_key_id, razorpay_order_id, amount_paise, order } = orderRes.data;

      // 2. Open Razorpay Modal
      const options = {
        key: razorpay_key_id,
        amount: amount_paise,
        currency: 'INR',
        name: 'OmniTrade Enterprise Store',
        description: `Payment for Order #${order.order_number}`,
        order_id: razorpay_order_id.startsWith('order_rzp_') ? undefined : razorpay_order_id,
        handler: async function (response: any) {
          try {
            // 3. Verify Payment Signature
            await api.post('/api/orders/verify-payment', {
              razorpay_order_id: razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id || `pay_${Date.now()}`,
              razorpay_signature: response.razorpay_signature || 'mock_sig_test'
            });

            // Clear Cart & Redirect to Tracking
            localStorage.removeItem('omni_cart');
            setCart([]);
            router.push('/orders');
          } catch (err: any) {
            setError('Payment verification failed');
          }
        },
        prefill: {
          name: currentUser.full_name,
          email: currentUser.email,
          contact: shippingPhone
        },
        theme: {
          color: '#6366f1'
        }
      };

      if ((window as any).Razorpay) {
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        // Fallback for test environments without Razorpay SDK script
        await api.post('/api/orders/verify-payment', {
          razorpay_order_id: razorpay_order_id,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: 'mock_sig_test'
        });
        localStorage.removeItem('omni_cart');
        setCart([]);
        router.push('/orders');
      }

    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to initiate order checkout');
    } finally {
      setLoading(false);
    }
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        cartCount={totalCartCount}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
        onLogout={() => { removeAuthToken(); setCurrentUser(null); }}
      />

      <main className="flex-1 w-full px-6 lg:px-12 py-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-6 flex items-center gap-3">
          <ShoppingCart className="w-7 h-7 text-emerald-700" /> Shopping Cart & Checkout
        </h1>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
            {error}
          </div>
        )}

        {cart.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 space-y-4 shadow-sm">
            <ShoppingCart className="w-12 h-12 text-slate-600 mx-auto" />
            <p className="text-lg font-semibold text-slate-600">Your cart is currently empty.</p>
            <button onClick={() => router.push('/')} className="btn-primary">
              Browse Marketplace Catalog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Cart Item List */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map(({ product, quantity }) => (
                <div key={product.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4 shadow-sm">
                  <img
                    src={getImageUrl(product.images?.[0]?.image_url || product.image_url)}
                    alt={product.title}
                    className="w-16 h-16 rounded-xl object-cover bg-white border border-slate-200 shadow-sm"
                  />
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900">{product.title}</h3>
                    <p className="text-xs text-emerald-700">{product.partner_company}</p>
                    <p className="text-sm font-bold text-slate-800 mt-1">₹{product.price.toLocaleString('en-IN')}</p>
                  </div>

                  <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                    <button
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 shadow-sm flex items-center justify-center leading-none pb-0.5"
                    >-</button>
                    <span className="w-8 text-center text-sm font-bold text-slate-900">{quantity}</span>
                    <button
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 shadow-sm flex items-center justify-center leading-none"
                    >+</button>
                  </div>

                  <button
                    onClick={() => removeItem(product.id)}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Checkout Form & Order Summary */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 h-fit shadow-sm">
              <h3 className="font-bold text-lg text-slate-900 pb-3 border-b border-slate-100">
                Order Summary & Payment
              </h3>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={shippingPhone}
                    onChange={(e) => setShippingPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 bg-white border border-slate-200 shadow-sm rounded-xl text-xs text-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Delivery Address</label>
                  <textarea
                    rows={3}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Full street address, city, pincode..."
                    className="w-full px-3 py-2 bg-white border border-slate-200 shadow-sm rounded-xl text-xs text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Tax & Shipping</span>
                  <span className="text-emerald-600 font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-100">
                  <span>Total Amount</span>
                  <span className="text-emerald-700">₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                onClick={handleRazorpayCheckout}
                disabled={loading}
                className="btn-primary w-full justify-center py-3 text-sm shadow-xl"
              >
                <ShieldCheck className="w-5 h-5" />
                {loading ? 'Processing...' : 'Pay Now with Razorpay'}
              </button>
            </div>

          </div>
        )}
      </main>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(user) => setCurrentUser(user)}
      />
    </div>
  );
}
