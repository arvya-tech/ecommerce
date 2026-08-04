'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import api, { setAuthToken, getAuthToken } from '@/lib/api';
import { UserRole, User } from '@/lib/types';
import { ShieldCheck, UserCheck, User as UserIcon, Mail, KeyRound, Sparkles, ArrowRight, CheckCircle2, Lock, Store } from 'lucide-react';
import Link from 'next/link';

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultMode = searchParams.get('mode') === 'signup' ? 'SIGNUP' : 'SIGNIN';

  const [mode, setMode] = useState<'SIGNIN' | 'SIGNUP'>(defaultMode);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [otpCode, setOtpCode] = useState('123456');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Check if already authenticated
  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      api.get('/api/auth/me').then(res => {
        const u: User = res.data.user;
        redirectUserByRole(u.role);
      }).catch(() => {});
    }
  }, []);

  const redirectUserByRole = (role: UserRole) => {
    if (role === 'SUPER_ADMIN') {
      router.push('/super-admin');
    } else if (role === 'PARTNER') {
      router.push('/partner');
    } else {
      router.push('/');
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      await api.post('/api/auth/otp/send', { email });
      setOtpSent(true);
      setSuccessMsg(`SuperTokens OTP sent to ${email}. (Demo Code: 123456)`);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to dispatch OTP code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/api/auth/otp/verify', { email, code: otpCode });
      setAuthToken(res.data.token);
      const user: User = res.data.user;
      redirectUserByRole(user.role);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Invalid OTP code');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role: UserRole, targetEmail: string, name: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/api/auth/login', {
        email: targetEmail,
        role: role,
        full_name: name
      });
      setAuthToken(res.data.token);
      redirectUserByRole(res.data.user.role);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Quick authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0d14] text-slate-100">
      <Navbar cartCount={0} onOpenAuth={() => {}} currentUser={null} onLogout={() => {}} />

      <main className="flex-1 flex items-center justify-center p-4 lg:p-8">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          
          {/* Left Side: Value Proposition & Branding */}
          <div className="space-y-6 hidden md:block">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> SuperTokens Authentication Engine
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
              Enterprise Multi-Tenant Authentication Portal
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed">
              Secure, instant authentication for Super Admins, Broker Partners, and Customers. Experience passwordless SuperTokens OTP access and seamless role-based routing.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Customer Sign Up & Purchasing</h4>
                  <p className="text-[11px] text-slate-400">Direct instant registration with live order tracking</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Broker Partner Portal Access</h4>
                  <p className="text-[11px] text-slate-400">Invitation-based onboarding with product management</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Super Admin Governance</h4>
                  <p className="text-[11px] text-slate-400">Configured via environment variables for total security</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Authentication Card */}
          <div className="glass-panel p-8 bg-[#0e1422] border border-white/15 shadow-2xl relative">
            
            {/* Mode Switcher Tabs */}
            <div className="flex bg-slate-900/80 p-1 rounded-xl border border-white/10 mb-6">
              <button
                onClick={() => { setMode('SIGNIN'); setError(''); setSuccessMsg(''); }}
                className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition-all ${
                  mode === 'SIGNIN' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setMode('SIGNUP'); setError(''); setSuccessMsg(''); }}
                className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition-all ${
                  mode === 'SIGNUP' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign Up (Customer)
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold">
                {error}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                {successMsg}
              </div>
            )}

            {/* Quick Role Sign In Demo Buttons */}
            <div className="mb-6 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Quick Role Sign In
              </span>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('USER', 'customer@ecommerce.com', 'Customer User')}
                  className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-[11px] font-bold text-slate-200 flex flex-col items-center gap-1 transition-all"
                >
                  <UserIcon className="w-4 h-4 text-indigo-400" />
                  Customer
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('PARTNER', 'broker1@partner.com', 'Apex Broker Partner')}
                  className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-[11px] font-bold text-slate-200 flex flex-col items-center gap-1 transition-all"
                >
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  Partner
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('SUPER_ADMIN', 'admin@ecommerce.com', 'Super Admin Manager')}
                  className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-[11px] font-bold text-slate-200 flex flex-col items-center gap-1 transition-all"
                >
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  Super Admin
                </button>
              </div>
            </div>

            <div className="relative flex py-2 items-center mb-4">
              <div className="flex-grow border-t border-white/10" />
              <span className="flex-shrink mx-3 text-[10px] text-slate-500 font-bold uppercase">Or Passwordless OTP</span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            {/* Form */}
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                {mode === 'SIGNUP' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Alex Johnson"
                      required
                      className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="user@example.com"
                      required
                      className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full justify-center py-2.5 text-xs font-bold"
                >
                  {loading ? 'Sending OTP...' : mode === 'SIGNUP' ? 'Sign Up with SuperTokens OTP' : 'Sign In with SuperTokens OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Enter Verification OTP (Demo OTP: <span className="text-emerald-400 font-bold">123456</span>)
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      required
                      className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-indigo-500/50 rounded-xl text-xs text-slate-100 font-mono tracking-widest text-center focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full justify-center py-2.5 text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600"
                >
                  {loading ? 'Verifying Code...' : 'Verify OTP & Launch Dashboard'}
                </button>
              </form>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-slate-400 text-xs p-8 text-center">Loading authentication engine...</div>}>
      <AuthPageContent />
    </Suspense>
  );
}
