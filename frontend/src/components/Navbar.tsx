'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ShoppingCart, ShieldCheck, Store, UserCheck, LogOut, PackageCheck, User as UserIcon } from 'lucide-react';
import { User } from '@/lib/types';
import NotificationBell from '@/components/NotificationBell';

interface NavbarProps {
  cartCount: number;
  onOpenAuth: () => void;
  currentUser: User | null;
  onLogout: () => void;
}

export default function Navbar({ cartCount, onOpenAuth, currentUser, onLogout }: NavbarProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#fafaf9]/95 border-b border-stone-200 px-4 lg:px-8 py-4 shadow-sm">
      <div className="w-full flex items-center justify-between px-2">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center shadow-md shadow-emerald-700/20">
            <Store className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-lora font-bold text-2xl tracking-normal text-slate-900 flex items-center gap-1.5 leading-none">
              OmniTrade
            </span>
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest mt-1">Heritage Expressions</p>
          </div>
        </div>

        {/* Dynamic Role Navigation Links - Only Shown When Authenticated */}
        {currentUser && (
          <nav className="hidden md:flex items-center gap-1 bg-[#fafaf9] p-1 rounded-full border border-stone-200 shadow-sm">
            {currentUser.role === 'USER' && (
              <>
                <Link 
                  href="/" 
                  className="px-4 py-2 rounded-full text-sm font-medium transition-colors hover:bg-slate-50 text-emerald-700 flex items-center gap-2"
                >
                  <Store className="w-4 h-4" />
                  Storefront
                </Link>

                <Link 
                  href="/orders" 
                  className="px-4 py-2 rounded-full text-sm font-medium transition-colors hover:bg-slate-50 text-slate-600 flex items-center gap-2"
                >
                  <PackageCheck className="w-4 h-4" />
                  My Orders
                </Link>
              </>
            )}

            {currentUser.role === 'PARTNER' && (
              <Link 
                href="/partner" 
                className="px-4 py-2 rounded-full text-sm font-medium transition-colors hover:bg-slate-50 text-emerald-700 flex items-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                Partner Dashboard
              </Link>
            )}

            {currentUser.role === 'SUPER_ADMIN' && (
              <Link 
                href="/super-admin" 
                className="px-4 py-2 rounded-full text-sm font-medium transition-colors bg-emerald-700 text-white shadow-xs flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                Super Admin Panel
              </Link>
            )}
          </nav>
        )}

        {/* Right Action Icons */}
        <div className="flex items-center gap-4">
          
          {/* Notifications */}
          {currentUser && <NotificationBell />}

          {/* Cart Icon (Customer Only) */}
          {currentUser && currentUser.role === 'USER' && (
            <Link 
              href="/cart"
              className="relative p-2.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:text-emerald-700 transition-all shadow-sm"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-600 text-white font-bold text-[10px] rounded-full flex items-center justify-center shadow-md">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {/* User Auth Profile / Login Buttons */}
          {currentUser ? (
            <div className="relative flex items-center gap-4 pl-3 border-l border-slate-200" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="p-2 rounded-full bg-slate-50 border border-slate-200 text-slate-600 hover:text-emerald-700 hover:border-emerald-700 hover:bg-white transition-all shadow-sm"
              >
                <UserIcon className="w-5 h-5" />
              </button>

              {isProfileOpen && (
                <div className="absolute top-12 right-0 mt-2 w-56 bg-[#fafaf9] border border-stone-200 rounded-2xl shadow-xl z-50 animate-in fade-in zoom-in duration-200 py-2">
                  <div className="px-4 py-3 border-b border-stone-100">
                    <p className="text-sm font-lora font-bold text-stone-900 truncate">{currentUser.full_name || currentUser.email}</p>
                    <p className="text-xs text-stone-500 truncate mt-0.5">{currentUser.email}</p>
                    <div className="mt-2 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200 inline-flex">
                      {currentUser.role}
                    </div>
                  </div>
                  
                  <div className="p-2">
                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 font-semibold rounded-xl transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/sign-in"
                className="btn-secondary text-xs uppercase tracking-wider py-1.5 px-4 rounded-full"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="btn-primary text-xs uppercase tracking-wider py-1.5 px-4 rounded-full"
              >
                Sign Up
              </Link>
            </div>
          )}

        </div>

      </div>
    </header>
  );
}
