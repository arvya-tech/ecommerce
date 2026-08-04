'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import OrderTimeline from '@/components/OrderTimeline';
import AuthModal from '@/components/AuthModal';
import api, { getAuthToken, removeAuthToken } from '@/lib/api';
import { Order, User } from '@/lib/types';
import { PackageCheck, RefreshCw } from 'lucide-react';

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/orders/user');
      setOrders(res.data.orders || []);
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
      fetchOrders();
    } catch {
      setCurrentUser(null);
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        cartCount={0}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
        onLogout={() => { removeAuthToken(); setCurrentUser(null); setOrders([]); }}
      />

      <main className="flex-1 w-full px-6 lg:px-12 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
            <PackageCheck className="w-8 h-8 text-emerald-700" /> Purchased Product Tracking
          </h1>

          <button
            onClick={fetchOrders}
            className="btn-secondary text-xs"
          >
            <RefreshCw className="w-4 h-4" /> Refresh Status
          </button>
        </div>

        {!currentUser ? (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-12 text-center text-slate-600 space-y-4">
            <p className="text-lg font-semibold">Please sign in to view and track your purchased orders.</p>
            <button onClick={() => setIsAuthOpen(true)} className="btn-primary">
              Sign In / OTP Verification
            </button>
          </div>
        ) : loading ? (
          <div className="space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl shadow-sm h-64 animate-pulse bg-slate-100/40" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-12 text-center text-slate-500">
            <p className="text-base font-semibold">No orders placed yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => (
              <OrderTimeline key={order.id} order={order} />
            ))}
          </div>
        )}
      </main>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(user) => {
          setCurrentUser(user);
          fetchOrders();
        }}
      />
    </div>
  );
}
