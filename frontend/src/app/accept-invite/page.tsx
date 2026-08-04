'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import api, { setAuthToken } from '@/lib/api';
import { UserCheck } from 'lucide-react';

function AcceptInviteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [invitation, setInvitation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+1 800 555 0199');
  const [brokerCode, setBrokerCode] = useState(`BRK-${Math.floor(1000 + Math.random() * 9000)}`);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('No invitation token provided in URL.');
      setLoading(false);
      return;
    }

    const checkToken = async () => {
      try {
        const res = await api.get(`/api/auth/invitation/${token}`);
        setInvitation(res.data.invitation);
      } catch (e: any) {
        setError(e.response?.data?.error || 'Invalid or expired invitation link.');
      } finally {
        setLoading(false);
      }
    };

    checkToken();
  }, [token]);

  const handleSubmitOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/api/auth/accept-invite', {
        token,
        full_name: fullName,
        phone,
        broker_code: brokerCode
      });

      setAuthToken(res.data.token);
      router.push('/partner');
    } catch (e: any) {
      setError(e.response?.data?.error || 'Onboarding failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="glass-panel p-8 w-full space-y-6 bg-[#0e1422] border border-emerald-500/30">
      
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-2">
          <UserCheck className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-white">Partner Broker Onboarding</h1>
        <p className="text-xs text-slate-400">Accept invitation and activate your partner portal account</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400 animate-pulse">
          Validating invitation token...
        </div>
      ) : invitation && (
        <form onSubmit={handleSubmitOnboarding} className="space-y-4">
          
          <div className="p-3 bg-slate-900/80 rounded-xl border border-white/5 space-y-1 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Invited Email:</span>
              <span className="font-semibold text-slate-200">{invitation.email}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Company Name:</span>
              <span className="font-semibold text-emerald-400">{invitation.company_name}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Your Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Alex Morgan"
              required
              className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Broker Partner Code</label>
            <input
              type="text"
              value={brokerCode}
              onChange={(e) => setBrokerCode(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-900 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full justify-center py-3 text-xs bg-gradient-to-r from-emerald-600 to-teal-600"
          >
            {submitting ? 'Activating Account...' : 'Accept Invitation & Launch Partner Portal'}
          </button>

        </form>
      )}

    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar cartCount={0} onOpenAuth={() => {}} currentUser={null} onLogout={() => {}} />
      <main className="flex-1 max-w-lg w-full mx-auto px-4 py-12 flex items-center justify-center">
        <Suspense fallback={<div className="text-slate-400 text-xs">Loading invitation link...</div>}>
          <AcceptInviteContent />
        </Suspense>
      </main>
    </div>
  );
}
