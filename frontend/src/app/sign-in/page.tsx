'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import api, { setAuthToken, getAuthToken, getDeviceToken, setDeviceToken } from '@/lib/api';
import { UserRole } from '@/lib/types';
import { Mail, KeyRound, Sparkles, CheckCircle2, Lock, UserPlus, AlertCircle } from 'lucide-react';
import Link from 'next/link';

function SignInContent() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isNotRegistered, setIsNotRegistered] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Auto redirect if logged in
  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      api.get('/api/auth/me').then(res => {
        redirectUserByRole(res.data.user.role);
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setError('');
    setIsNotRegistered(false);
    setSuccessMsg('');
    try {
      const deviceToken = getDeviceToken();
      const res = await api.post('/api/auth/login', { email, password, device_token: deviceToken });
      
      if (res.data.requires_otp) {
        setRequiresOtp(true);
        setSuccessMsg(`For your security, an OTP has been sent to ${email} for this device.`);
      } else {
        // Trusted device logic branch
        setAuthToken(res.data.token);
        if (res.data.device_token) {
          setDeviceToken(res.data.device_token);
        }
        redirectUserByRole(res.data.user.role);
      }
    } catch (e: any) {
      const errMsg = e.response?.data?.error || 'Authentication failed.';
      setError(errMsg);
      if (errMsg.toLowerCase().includes('no account found') || errMsg.toLowerCase().includes('sign up first')) {
        setIsNotRegistered(true);
      }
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
      if (res.data.device_token) {
        setDeviceToken(res.data.device_token);
      }
      
      redirectUserByRole(res.data.user.role);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Invalid OTP code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar cartCount={0} onOpenAuth={() => {}} currentUser={null} onLogout={() => {}} />

      <main className="flex-1 flex items-center justify-center p-4 lg:p-8">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          
          {/* Left Side Branding */}
          <div className="space-y-6 hidden md:block">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold">
              <Sparkles className="w-4 h-4 text-emerald-600" /> Enterprise MFA Security
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Enterprise Multi-Tenant Portal Sign In
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed">
              Securely sign in to access your platform workspace. Role permissions are automatically detected based on your email address and route you directly to your assigned portal.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Super Admin Control & Global Platform Management</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Broker Partner Sales & Product Catalog Management</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>End-to-End Encryption & 30-Day Device Trust Policies</span>
              </div>
            </div>
          </div>

          {/* Right Side Card */}
          <div className="glass-panel p-8 bg-white border border-slate-200 shadow-xl relative rounded-2xl">
            
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3 border border-emerald-200">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">Sign In to Your Account</h2>
              <p className="text-xs text-slate-500 mt-1.5">
                Don't have an account?{' '}
                <Link href="/sign-up" className="text-emerald-600 hover:underline font-bold">
                  Create Account
                </Link>
              </p>
            </div>

            {error && (
              <div className="mb-4 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold space-y-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
                {isNotRegistered && (
                  <div className="pt-2 border-t border-rose-200/60 flex justify-end">
                    <Link
                      href="/sign-up"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 transition-all shadow-xs"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Create Account Now
                    </Link>
                  </div>
                )}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                {successMsg}
              </div>
            )}

            {!requiresOtp ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setError(''); setIsNotRegistered(false); }}
                      placeholder="Enter your registered email address"
                      required
                      className="input-field pl-9"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700 mb-0">Password</label>
                    <Link href="/forgot-password" className="text-[10px] text-emerald-600 font-bold hover:underline">Forgot?</Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(''); }}
                      placeholder="Enter your password"
                      required
                      className="input-field pl-9"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                    {loading ? 'Authenticating...' : 'Sign In Consolidate'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="pb-2 border-b border-slate-100 mb-2">
                  <p className="text-xs font-bold text-slate-800 mb-1">New Device / Unrecognized Login</p>
                  <p className="text-[10px] text-slate-500">We noticed a login from an unrecognized device or it has been over 30 days. Please verify your identity.</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Enter Validation OTP Code
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="Enter 6-digit code"
                      required
                      className="input-field pl-9 text-center font-mono tracking-widest text-emerald-800 font-bold"
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
                  {loading ? 'Verifying MFA Code...' : 'Verify Identity & Launch Portal'}
                </button>
                
                <button 
                  type="button" 
                  onClick={() => { setRequiresOtp(false); setPassword(''); setOtpCode(''); }}
                  className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-700 mt-2 py-2"
                >
                  Cancel & Go Back
                </button>
              </form>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="text-slate-500 text-xs p-8 text-center">Loading Sign In...</div>}>
      <SignInContent />
    </Suspense>
  );
}
