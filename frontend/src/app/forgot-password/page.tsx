'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import { Mail, KeyRound, Lock, AlertCircle, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const router = useRouter();
  
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError('');
    setMsg('');
    try {
      const res = await api.post('/api/auth/forgot-password', { email });
      setMsg(res.data.message || 'OTP sent successfully.');
      setStep(2);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to request password reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !newPassword) return;
    setLoading(true);
    setError('');
    setMsg('');
    try {
      const res = await api.post('/api/auth/reset-password', { email, code, new_password: newPassword });
      setMsg(res.data.message || 'Password reset successful!');
      setTimeout(() => {
        router.push('/sign-in');
      }, 2000);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to reset password.');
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
              <Sparkles className="w-4 h-4 text-emerald-600" /> Secure Account Recovery
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Reset Your Password
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed">
              Regain access to your multi-tenant portal workspace. We will send a secure 6-digit confirmation code to your registered email address.
            </p>
          </div>

          {/* Right Side Card */}
          <div className="bg-white p-8 border border-slate-200 shadow-xl relative rounded-2xl">
            
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3 border border-emerald-200">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">Recover Account</h2>
              <p className="text-xs text-slate-500 mt-1.5">
                Remember your password?{' '}
                <Link href="/sign-in" className="text-emerald-600 hover:underline font-bold">
                  Sign In
                </Link>
              </p>
            </div>

            {error && (
              <div className="mb-4 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {msg && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                {msg}
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Registered Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setError(''); }}
                      placeholder="Enter your email address"
                      required
                      className="input-field pl-9"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                    {loading ? 'Requesting OTP...' : 'Send Recovery Code'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="pb-2 border-b border-slate-100 mb-2">
                  <p className="text-xs font-bold text-slate-800 mb-1">Verify Ownership</p>
                  <p className="text-[10px] text-slate-500">Enter the 6-digit verification code sent to {email}.</p>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">6-Digit Code</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="Enter code"
                      required
                      className="input-field pl-9 text-center font-mono tracking-widest text-emerald-800 font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">New Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new secure password"
                      required
                      className="input-field pl-9"
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
                  {loading ? 'Resetting Password...' : 'Confirm & Reset Password'}
                </button>
                
                <button 
                  type="button" 
                  onClick={() => { setStep(1); setCode(''); setNewPassword(''); }}
                  className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-700 mt-2 py-2"
                >
                  Change Email Address
                </button>
              </form>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}
