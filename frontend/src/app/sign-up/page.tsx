'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import api, { setAuthToken, getAuthToken, setDeviceToken } from '@/lib/api';
import { UserRole } from '@/lib/types';
import { UserPlus, Mail, KeyRound, Sparkles, User as UserIcon, CheckCircle2, AlertCircle, LogIn, Lock, Phone } from 'lucide-react';
import Link from 'next/link';

function SignUpContent() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAlreadyUser, setIsAlreadyUser] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Auto redirect if logged in
  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      api.get('/api/auth/me').then(res => {
        if (res.data.user.role === 'SUPER_ADMIN') router.push('/super-admin');
        else if (res.data.user.role === 'PARTNER') router.push('/partner');
        else router.push('/');
      }).catch(() => {});
    }
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !fullName || !password || !confirmPassword || !phone) {
      setError("Please fill out all required fields.");
      return;
    }
    
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    setLoading(true);
    setError('');
    setIsAlreadyUser(false);
    setSuccessMsg('');
    try {
      await api.post('/api/auth/register', { email, password, full_name: fullName, phone });
      setOtpSent(true);
      setSuccessMsg(`Registration successful. Verification OTP sent to ${email}.`);
    } catch (e: any) {
      const errMsg = e.response?.data?.error || 'Failed to complete registration.';
      setError(errMsg);
      if (errMsg.toLowerCase().includes('already exists') || errMsg.toLowerCase().includes('sign in instead')) {
        setIsAlreadyUser(true);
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
      
      const role = res.data.user.role;
      if (role === 'SUPER_ADMIN') router.push('/super-admin');
      else if (role === 'PARTNER') router.push('/partner');
      else router.push('/');
    } catch (e: any) {
      setError(e.response?.data?.error || 'OTP verification failed.');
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
              <Sparkles className="w-4 h-4 text-emerald-600" /> Account Creation
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Create Your Customer Marketplace Account
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed">
              Join OmniTrade Enterprise marketplace today. Shop directly from Super Admins and verified Broker Partners with live order status updates.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Seamless Razorpay Payment Integration</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Real-Time Shipment Progress & Audit Logs</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Instant In-App Order Notifications</span>
              </div>
            </div>
          </div>

          {/* Right Side Form Card */}
          <div className="glass-panel p-8 bg-white border border-slate-200 shadow-xl relative rounded-2xl">
            
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                <UserPlus className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">Create New Account</h2>
              <p className="text-xs text-slate-500 mt-1.5">
                Already registered?{' '}
                <Link href="/sign-in" className="text-emerald-600 hover:underline font-bold">
                  Sign In Here
                </Link>
              </p>
            </div>

            {error && (
              <div className="mb-4 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold space-y-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
                {isAlreadyUser && (
                  <div className="pt-2 border-t border-rose-200/60 flex justify-end">
                    <Link
                      href="/sign-in"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-all shadow-xs"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      Sign In to Account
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

            {!otpSent ? (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Your Full Name</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Alex Morgan"
                      required
                      className="input-field pl-9"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setError(''); setIsAlreadyUser(false); }}
                        placeholder="alex@example.com"
                        required
                        className="input-field pl-9"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Phone Number</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        required
                        className="input-field pl-9"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Create Secure Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      required
                      className="input-field pl-9"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Re-enter Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Must match password"
                      required
                      className="input-field pl-9"
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                  {loading ? 'Creating Profile...' : 'Complete Set Up Details'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Enter Verification OTP Code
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
                  <span className="text-[11px] text-slate-500 mt-2 block text-center">
                    Check your email inbox for the device security code.
                  </span>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                  {loading ? 'Verifying Account...' : 'Complete Sign Up & Launch Store'}
                </button>
              </form>
            )}

            <div className="mt-6 pt-4 border-t border-slate-200 text-center">
              <p className="text-[11px] text-slate-500">
                Are you a Broker Partner?{' '}
                <span className="text-slate-700 font-semibold">
                  Partner registration requires a Super Admin Invitation Link.
                </span>
              </p>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="text-slate-500 text-xs p-8 text-center">Loading Sign Up...</div>}>
      <SignUpContent />
    </Suspense>
  );
}
