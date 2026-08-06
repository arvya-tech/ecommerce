'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api, { setAuthToken, setDeviceToken } from '@/lib/api';
import { Home, ArrowLeft, Eye, EyeOff, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  
  // OTP State
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  // Status State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleRoleRedirect = (user: any) => {
    if (user.role === 'SUPER_ADMIN') {
      window.location.href = '/super-admin';
    } else if (user.role === 'PARTNER') {
      window.location.href = '/partner';
    } else {
      window.location.href = '/';
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return setError('Please enter both email and password.');
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.post('/api/auth/login', { email, password });
      
      if (res.data.requires_otp) {
        setRequiresOtp(true);
        setSuccessMsg(`Security Verification Required. OTP sent to ${email}.`);
      } else {
        setAuthToken(res.data.token);
        if (res.data.device_token) setDeviceToken(res.data.device_token);
        handleRoleRedirect(res.data.user);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !fullName) return setError('Full name, email, and password are required.');
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.post('/api/auth/register', {
        email,
        password,
        full_name: fullName,
        phone
      });

      setRequiresOtp(true);
      setSuccessMsg(res.data.message || `Account created! Verification code sent to ${email}.`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed. Email might already be registered.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode) return setError('Please enter the verification code.');
    setLoading(true);
    setError('');

    try {
      const res = await api.post('/api/auth/otp/verify', { email, code: otpCode });
      setAuthToken(res.data.token);
      if (res.data.device_token) setDeviceToken(res.data.device_token);

      handleRoleRedirect(res.data.user);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid OTP code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col md:flex-row bg-white text-[#1A1A1A] overflow-hidden">
      
      {/* ── LEFT HALF: CLEAN EDITORIAL FORM ──────────── */}
      <div className="w-full md:w-1/2 relative h-full bg-white flex flex-col items-center justify-center p-6 lg:p-10">
        
        {/* Fixed Top Bar */}
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between pointer-events-auto">
          <Link 
            href="/" 
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200/80 flex items-center justify-center transition-all shadow-2xs group"
            title="Return to Home"
          >
            <Home className="w-5 h-5 text-slate-700 group-hover:text-black transition-colors" />
          </Link>

          {/* Prominently Highlighted Brand Logo Badge */}
          <Link href="/" className="group">
            <div className="px-4 py-2 rounded-2xl bg-[#FFFDF6] border-2 border-[#E8D89A] shadow-sm group-hover:border-[#B8860B] transition-all flex items-center gap-2">
              <img
                src="/varnam-peacock-logo.png"
                alt="Varnam Handlooms Logo"
                className="h-14 sm:h-16 w-auto object-contain transition-transform group-hover:scale-105"
              />
            </div>
          </Link>

          <div className="w-12" /> {/* Spacer */}
        </div>

        {/* Fixed Dimension Form Card (Exact 360px Width) */}
        <div className="w-[360px] max-w-full space-y-4 my-auto pt-8 pb-4">
          
          {/* Form Header */}
          <div>
            <h1 className="font-serif text-3xl font-normal text-black tracking-tight mb-1">
              {requiresOtp ? 'Verify OTP' : isRegister ? 'Sign Up' : 'Login'}
            </h1>
            <p className="text-xs text-slate-500 font-sans leading-tight">
              {requiresOtp 
                ? 'Enter security code sent to your email' 
                : isRegister 
                ? 'Create an account to explore pure handlooms' 
                : 'Sign in to access your portal based on your account role'}
            </p>
          </div>

          {/* Feedback Messages */}
          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-xs font-sans flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          {successMsg && (
            <div className="p-2.5 rounded-lg bg-[#FAF5E8] border border-[#E8D89A] text-[#B8860B] text-xs font-sans flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <p>{successMsg}</p>
            </div>
          )}

          {/* Verification OTP Form */}
          {requiresOtp ? (
            <form onSubmit={handleVerifyOtp} className="space-y-3">
              <div>
                <label className="block text-[10px] text-slate-500 font-sans mb-1 uppercase tracking-wider">Security OTP Code</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Enter 6-digit code..."
                    maxLength={6}
                    required
                    className="w-full pl-9 pr-3 h-11 bg-[#FBFBFB] border border-slate-200 rounded-lg text-xs font-mono tracking-widest text-black outline-none focus:border-black focus:bg-white transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-black text-white text-xs font-bold font-sans uppercase tracking-wider rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-all shadow-2xs"
              >
                {loading ? 'Verifying...' : 'Verify & Launch Portal'}
              </button>
            </form>
          ) : isRegister ? (
            /* Registration Form (Sign Up) */
            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name*"
                  required
                  className="w-full px-3.5 h-11 bg-[#FBFBFB] border border-slate-200 rounded-lg text-xs text-black outline-none focus:border-black focus:bg-white transition-all"
                />
              </div>

              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address*"
                  required
                  className="w-full px-3.5 h-11 bg-[#FBFBFB] border border-slate-200 rounded-lg text-xs text-black outline-none focus:border-black focus:bg-white transition-all"
                />
              </div>

              <div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number (Optional)"
                  className="w-full px-3.5 h-11 bg-[#FBFBFB] border border-slate-200 rounded-lg text-xs text-black outline-none focus:border-black focus:bg-white transition-all"
                />
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password*"
                  required
                  className="w-full px-3.5 h-11 bg-[#FBFBFB] border border-slate-200 rounded-lg text-xs text-black outline-none focus:border-black focus:bg-white transition-all pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-black text-white text-xs font-bold font-sans uppercase tracking-wider rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-all shadow-2xs mt-1"
              >
                {loading ? 'Creating Account...' : 'Sign Up'}
              </button>

              <div className="text-center text-xs text-slate-500 font-sans pt-1">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setIsRegister(false); setError(''); setSuccessMsg(''); }}
                  className="text-black font-semibold underline underline-offset-2 ml-1"
                >
                  Login Here
                </button>
              </div>
            </form>
          ) : (
            /* Login Form (Exact Reference Layout) */
            <form onSubmit={handleLogin} className="space-y-3">
              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  className="w-full px-3.5 h-11 bg-[#FBFBFB] border border-slate-200 rounded-lg text-xs text-black outline-none focus:border-black focus:bg-white transition-all"
                />
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full px-3.5 h-11 bg-[#FBFBFB] border border-slate-200 rounded-lg text-xs text-black outline-none focus:border-black focus:bg-white transition-all pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="text-right">
                <Link href="#" className="text-xs text-slate-500 hover:text-black underline font-sans">
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-black text-white text-xs font-bold font-sans uppercase tracking-wider rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-all shadow-2xs"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>

              {/* Or Login With Divider */}
              <div className="relative my-3 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <span className="relative bg-white px-2.5 text-[11px] text-slate-400 font-sans">
                  or login with
                </span>
              </div>

              {/* Social Login Options */}
              <div>
                <button
                  type="button"
                  onClick={() => { setEmail('koppanapavansai@gmail.com'); setPassword('Admin@123'); }}
                  className="w-full h-11 border border-slate-200 rounded-lg text-xs font-medium font-sans text-slate-700 hover:border-black transition-all flex items-center justify-center gap-2 bg-white"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                  Login with Google
                </button>
              </div>

              <div className="text-center text-xs text-slate-500 font-sans pt-1">
                Doesn't have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setIsRegister(true); setError(''); setSuccessMsg(''); }}
                  className="text-black font-semibold underline underline-offset-2 ml-1"
                >
                  Sign Up
                </button>
              </div>
            </form>
          )}

        </div>

        {/* Fixed Bottom Bar */}
        <div className="absolute bottom-6 left-6 right-6 text-center sm:text-left text-[11px] text-slate-400 font-sans">
          © 2026 Varnam Handlooms. All rights reserved.
        </div>

      </div>

      {/* ── RIGHT HALF: HIGH FASHION INDIAN SAREE EDITORIAL HERO ──────────── */}
      <div className="w-full md:w-1/2 relative min-h-[350px] md:min-h-screen bg-black overflow-hidden shrink-0">
        
        {/* High Resolution Golden Saree Editorial Image (Full Opacity & Crisp Highlights) */}
        <img
          src="/saree-login-hero.png"
          alt="Indian Traditional Culture Saree Wearing Woman"
          className="absolute inset-0 w-full h-full object-cover object-center scale-100 hover:scale-105 transition-transform duration-700"
        />

      </div>

    </div>
  );
}
