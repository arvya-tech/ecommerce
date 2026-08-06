'use client';

import React, { useState } from 'react';
import { X, KeyRound, Mail, Lock } from 'lucide-react';
import api, { setAuthToken, getDeviceToken, setDeviceToken } from '@/lib/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const deviceToken = getDeviceToken();
      const res = await api.post('/api/auth/login', { email, password, device_token: deviceToken });
      
      if (res.data.requires_otp) {
        setRequiresOtp(true);
        setSuccessMsg(`MFA Required. OTP sent to ${email} limit access on this unrecognized device.`);
      } else {
        // Trusted device login
        setAuthToken(res.data.token);
        if (res.data.device_token) setDeviceToken(res.data.device_token);
        
        onSuccess(res.data.user);
        resetState();
        onClose();

        if (res.data.user.role === 'SUPER_ADMIN') {
          window.location.href = '/super-admin';
        } else if (res.data.user.role === 'PARTNER') {
          window.location.href = '/partner';
        }
      }
    } catch (e: any) {
      setError(e.response?.data?.error || 'Authentication failed');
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
      if (res.data.device_token) setDeviceToken(res.data.device_token);
      
      onSuccess(res.data.user);
      resetState();
      onClose();

      if (res.data.user.role === 'SUPER_ADMIN') {
        window.location.href = '/super-admin';
      } else if (res.data.user.role === 'PARTNER') {
        window.location.href = '/partner';
      }
    } catch (e: any) {
      setError(e.response?.data?.error || 'Invalid OTP code');
    } finally {
      setLoading(false);
    }
  };
  
  const resetState = () => {
    setEmail('');
    setPassword('');
    setOtpCode('');
    setRequiresOtp(false);
    setError('');
    setSuccessMsg('');
  };
  
  const handleClose = () => {
    resetState();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel max-w-md w-full p-6 relative border border-slate-200 bg-white shadow-2xl rounded-2xl">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-xl text-slate-900">Sign In to Continue</h3>
          <p className="text-xs text-slate-500 mt-1">Enterprise MFA Security Enabled.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold leading-relaxed">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold leading-relaxed">
            {successMsg}
          </div>
        )}

        {/* Login Flow Form */}
        {!requiresOtp ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="name@example.com"
                  required
                  className="input-field pl-9"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 mb-0">Password</label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder="Enter your secure password"
                  required
                  className="input-field pl-9"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-2.5 text-sm"
            >
              {loading ? 'Authenticating...' : 'Sign In Securely'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="pb-2 border-b border-slate-100 mb-2 text-center">
              <p className="text-xs font-bold text-slate-800 mb-1">New Device Login</p>
              <p className="text-[10px] text-slate-500">Please enter the security code sent to your email.</p>
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Enter 6-Digit OTP Code</label>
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

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-2.5 text-sm"
            >
              {loading ? 'Verifying...' : 'Verify MFA & Log In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
