'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Search, Heart, ShoppingCart, User, LogOut,
  PackageCheck, ShieldCheck, UserCheck, Menu, X, ChevronDown
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { User as UserType } from '@/lib/types';
import NotificationBell from '@/components/NotificationBell';

interface NavbarProps {
  cartCount: number;
  cartTotal?: number;
  onOpenAuth: () => void;
  currentUser: UserType | null;
  onLogout: () => void;
  onCategorySelect?: (slug: string) => void;
  onOpenCart?: () => void;
}

const NAV_LINKS = [
  { label: 'Home',          href: '/',                       isHome: true },
  { label: 'Shop',          href: '/shop' },
  { label: 'Mangalagiri',   href: '/collection/mangalagiri', slug: 'mangalagiri' },
  { label: 'Kanchi',        href: '/collection/kanchi',      slug: 'kanchi' },
  { label: 'Kota',          href: '/collection/kota',        slug: 'kota' },
  { label: 'Ashadam Sale',  href: '/collection/ashadam-sale', slug: 'ashadam-sale', badge: 'EXCLUSIVE', badgeBg: '#f9ab19' },
];


export default function Navbar({
  cartCount, cartTotal = 0, onOpenAuth, currentUser, onLogout, onCategorySelect, onOpenCart
}: NavbarProps) {
  const router   = useRouter();
  const pathname = usePathname();
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [profileOpen,  setProfileOpen]  = useState(false);
  const [searchOpen,   setSearchOpen]   = useState(false);
  const [searchVal,    setSearchVal]    = useState('');
  const [scrolled,     setScrolled]     = useState(false);
  const profileRef  = useRef<HTMLDivElement>(null);
  const searchRef   = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node))
        setProfileOpen(false);
    };
    window.addEventListener('scroll', onScroll);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  function handleNavClick(e: React.MouseEvent, link: typeof NAV_LINKS[0]) {
    if (link.href.startsWith('/collection/')) {
      e.preventDefault();
      router.push(link.href);
      setMobileOpen(false);
      return;
    }
    if (link.slug && onCategorySelect) {
      e.preventDefault();
      onCategorySelect(link.slug);
      setMobileOpen(false);
    }
  }

  return (
    <>
      {/* ─────────────────────── Global header styles ───────────────────── */}
      <style>{`
        /* top bar */
        .ms-topbar {
          background: #fff;
          border-bottom: 1px solid #f0e8d0;
          padding: 8px 0;
        }
        .ms-topbar-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 16px;
        }
        .ms-social-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 28px; height: 28px;
          border-radius: 50%;
          border: 1px solid #e0d4b0;
          color: #666;
          transition: all .2s;
          font-size: 12px;
          text-decoration: none;
        }
        .ms-social-link:hover { background: #B8860B; border-color: #B8860B; color: #fff; }

        /* main header */
        .ms-main-header {
          background: #fff;
          border-bottom: 1px solid rgba(184,134,11,0.12);
          transition: box-shadow .3s;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .ms-main-header.scrolled { box-shadow: 0 4px 25px rgba(0,0,0,0.08); background: #ffffff !important; }
        .ms-header-inner {
          max-width: 1360px;
          margin: 0 auto;
          padding: 0 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 56px;
          position: relative;
        }

        /* left nav — desktop */
        .ms-left-nav {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .ms-top-nav-link {
          font-family: Arial, sans-serif;
          font-size: 11px;
          font-weight: 400;
          color: #555;
          text-decoration: none;
          letter-spacing: 0.1px;
          text-transform: none;
          transition: color .2s;
          white-space: nowrap;
        }
        .ms-top-nav-link:hover { color: #E6004C; }

        /* logo — Guaranteed 100% Optical & Geometric Center in Main Header */
        .ms-header-logo-wrap {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
        }
        .ms-header-logo-wrap img {
          height: 52px;
          width: auto;
          display: block;
          margin: 0 auto;
          object-fit: contain;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.06));
        }

        /* Drawer logo */
        .ms-drawer-logo-wrap {
          display: inline-flex;
          align-items: center;
          text-decoration: none;
          position: relative;
        }
        .ms-drawer-logo-wrap img {
          height: 42px;
          width: auto;
          display: block;
          object-fit: contain;
        }

        /* right tools */
        .ms-right-tools {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          margin-left: auto;
        }
        .ms-tool-btn {
          background: none;
          border: none;
          padding: 4px;
          color: #444;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          transition: color .2s;
          font-family: Arial, sans-serif;
          font-size: 11px;
          font-weight: 400;
          text-decoration: none;
          position: relative;
        }
        .ms-tool-btn:hover { color: #E6004C; }
        .ms-tool-btn svg { width: 16px; height: 16px; }
        .ms-cart-count {
          position: absolute;
          top: -2px; right: -4px;
          width: 14px; height: 14px;
          background: #F60944;
          color: #fff;
          font-size: 8.5px;
          font-weight: 800;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ms-login-btn {
          font-family: Arial, sans-serif;
          font-size: 11px;
          font-weight: 400;
          color: #444;
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px 0;
          letter-spacing: 0.2px;
          transition: color .2s;
          white-space: nowrap;
        }
        .ms-login-btn:hover { color: #E6004C; }
        .ms-tool-divider { width: 1px; height: 16px; background: #e5e5e5; margin: 0 4px; }

        /* Category nav row */
        .ms-cat-nav {
          background: #fff;
          border-bottom: 1px solid rgba(0,0,0,0.06);
          padding: 2px 0 6px;
        }
        .ms-cat-nav-inner {
          max-width: 1360px;
          margin: 0 auto;
          padding: 0 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
        }
        .ms-cat-link {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          font-family: Arial, sans-serif;
          font-size: 11px;
          font-weight: 400;
          color: #333;
          text-decoration: none;
          text-transform: none;
          letter-spacing: 0.1px;
          white-space: nowrap;
          transition: color .2s;
          position: relative;
          border: none;
          background: none;
          cursor: pointer;
        }
        .ms-cat-link::after {
          content: '';
          position: absolute;
          bottom: -4px; left: 12px; right: 12px;
          height: 2px;
          background: #E6004C;
          transform: scaleX(0);
          transition: transform .25s ease;
        }
        .ms-cat-link:hover { color: #E6004C; }
        .ms-cat-link:hover::after { transform: scaleX(1); }
        .ms-cat-link.active { color: #E6004C; }
        .ms-cat-link.active::after { transform: scaleX(1); }
        .ms-nav-badge {
          font-family: Arial, sans-serif;
          font-size: 7px;
          font-weight: 800;
          color: #fff;
          padding: 2px 6px;
          border-radius: 6px;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          position: absolute;
          top: -12px;
          left: 50%;
          transform: translateX(-50%);
          box-shadow: 0 2px 6px rgba(0,0,0,0.12);
          white-space: nowrap;
        }

        /* Profile dropdown */
        .ms-profile-dropdown {
          position: absolute;
          top: calc(100% + 12px);
          right: 0;
          min-width: 210px;
          background: #fff;
          border: 1px solid rgba(184,134,11,0.15);
          border-radius: 12px;
          box-shadow: 0 16px 45px rgba(0,0,0,0.12);
          z-index: 200;
          overflow: hidden;
        }
        .ms-profile-head {
          padding: 16px;
          border-bottom: 1px solid rgba(184,134,11,0.1);
          background: linear-gradient(135deg, #fffaf5, #f7f0e6);
        }
        .ms-profile-name { font-family: Georgia, serif; font-size: 14px; font-weight: 400; color: #1f1f1f; margin-bottom: 2px; }
        .ms-profile-email { font-family: Arial, sans-serif; font-size: 11px; color: #888; }
        .ms-profile-role {
          display: inline-block;
          margin-top: 6px;
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 9px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1px;
          background: #f8f0d4;
          color: #7a6a30;
          border: 1px solid rgba(184,134,11,0.2);
        }
        .ms-profile-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 14px;
          font-family: Arial, sans-serif;
          font-size: 12px;
          color: #333;
          text-decoration: none;
          transition: background .15s;
          background: none;
          border: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
        }
        .ms-profile-item:hover { background: #fffaf5; color: #B8860B; }
        .ms-profile-item.danger { color: #F60944; }
        .ms-profile-item.danger:hover { background: #fff5f7; }
        .ms-profile-item svg { width: 14px; height: 14px; }

        /* Search overlay */
        .ms-search-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          z-index: 300;
          display: flex;
          align-items: flex-start;
          padding-top: 100px;
          justify-content: center;
        }
        .ms-search-box {
          background: #fff;
          width: 100%;
          max-width: 640px;
          border-radius: 12px;
          padding: 20px 24px;
          margin: 0 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          box-shadow: 0 24px 60px rgba(0,0,0,0.2);
        }
        .ms-search-input {
          flex: 1;
          border: none;
          outline: none;
          font-family: Georgia, serif;
          font-size: 18px;
          color: #1a1a1a;
          background: transparent;
        }
        .ms-search-input::placeholder { color: #ccc; }
        .ms-search-close {
          background: none;
          border: none;
          cursor: pointer;
          color: #888;
          display: flex;
          padding: 4px;
        }
        .ms-search-close:hover { color: #F60944; }

        /* Left Slide Drawer & Search Panel */
        .ms-drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.55);
          backdrop-filter: blur(3px);
          z-index: 290;
          animation: fadeIn 0.25s ease;
        }
        .ms-left-drawer {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: 100%;
          max-width: 380px;
          background: #fff;
          z-index: 300;
          overflow-y: auto;
          box-shadow: 8px 0 35px rgba(0,0,0,0.2);
          display: flex;
          flex-direction: column;
          animation: slideFromLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes slideFromLeft {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
        .ms-drawer-search-box {
          padding: 16px 20px;
          background: #FFFDF6;
          border-bottom: 1px solid #F0E8D0;
        }
        .ms-drawer-search-input-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #fff;
          border: 1.5px solid #E8D89A;
          border-radius: 12px;
          padding: 10px 14px;
          box-shadow: 0 2px 8px rgba(184,134,11,0.08);
          transition: border-color 0.2s;
        }
        .ms-drawer-search-input-wrap:focus-within {
          border-color: #B8860B;
          box-shadow: 0 4px 12px rgba(184,134,11,0.15);
        }
        .ms-drawer-search-input {
          flex: 1;
          border: none;
          outline: none;
          font-family: Arial, sans-serif;
          font-size: 13px;
          color: #1a1a1a;
          background: transparent;
        }
        .ms-search-tag {
          display: inline-block;
          padding: 4px 10px;
          background: #fff;
          border: 1px solid #e0d4b0;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 700;
          color: #666;
          cursor: pointer;
          transition: all 0.2s;
        }
        .ms-search-tag:hover {
          background: #B8860B;
          color: #fff;
          border-color: #B8860B;
        }
        .ms-mobile-close {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          border-bottom: 1px solid #f0e8d0;
          background: #fff;
        }
        .ms-mobile-nav-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 15px 24px;
          font-family: Arial, sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #222;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid rgba(184,134,11,0.08);
          text-decoration: none;
          text-align: left;
          transition: all .2s ease;
        }
        .ms-mobile-nav-link:hover { color: #B8860B; background: #FFFDF6; padding-left: 28px; }

        @media (max-width: 900px) {
          .ms-header-inner {
            padding: 0 16px !important;
            height: 56px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
          }
          .ms-left-nav { display: none !important; }
          .ms-login-text { display: none !important; }
          .ms-login-btn { display: none !important; }
          .ms-cart-price { display: none !important; }
          .ms-cat-nav { display: none !important; }
          .ms-mobile-toggle { display: flex !important; align-items: center; justify-content: flex-start; }
          .ms-header-logo-wrap img { height: 44px !important; max-width: 180px !important; }
          .ms-right-tools { gap: 10px !important; margin-left: auto !important; }
        }
        @media (min-width: 901px) {
          .ms-mobile-toggle { display: none !important; }
        }
      `}</style>

      {/* ── 1. MAIN HEADER ROW — Varnam Header Structure ─────────── */}
      <header className={`ms-main-header${scrolled ? ' scrolled' : ''}`}>
        <div className="ms-header-inner">

          {/* Left: About Us / Our Showrooms (Desktop) */}
          <div className="ms-left-nav">
            <Link href="/about" className="ms-top-nav-link">About Us</Link>
            <a href="#" className="ms-top-nav-link">Our Showrooms</a>
          </div>

          {/* Mobile hamburger */}
          <button
            className="ms-tool-btn ms-mobile-toggle"
            onClick={() => { setMobileOpen(true); }}
            aria-label="Open menu"
          >
            <Menu style={{ width: '22px', height: '22px' }} />
          </button>

          {/* Center: Brand Logo — Guaranteed 100% Center */}
          <Link href="/" className="ms-header-logo-wrap">
            <img
              src="/Logo Varnam Handlooms.svg"
              alt="Varnam Handlooms Logo"
            />
          </Link>

          {/* Right: Login / Register → Search → Wishlist → Cart */}
          <div className="ms-right-tools">

            {/* Account / Login */}
            {currentUser ? (
              <div style={{ position: 'relative' }} ref={profileRef}>
                <button
                  className="ms-tool-btn"
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-label="My account"
                >
                  <User style={{ width: '16px', height: '16px' }} />
                  <span className="ms-login-text" style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px', fontWeight: 400 }}>
                    {currentUser.full_name?.split(' ')[0] || 'Account'}
                  </span>
                  <ChevronDown style={{ width: '12px', height: '12px', marginLeft: '-2px' }} />
                </button>

                {profileOpen && (
                  <div className="ms-profile-dropdown">
                    <div className="ms-profile-head">
                      <p className="ms-profile-name">{currentUser.full_name}</p>
                      <p className="ms-profile-email">{currentUser.email}</p>
                      <span className="ms-profile-role">{currentUser.role}</span>
                    </div>
                    <div style={{ padding: '6px 0' }}>
                      {currentUser.role === 'USER' && (
                        <Link href="/orders" className="ms-profile-item" onClick={() => setProfileOpen(false)}>
                          <PackageCheck /> My Orders
                        </Link>
                      )}
                      {currentUser.role === 'SUPER_ADMIN' && (
                        <Link href="/super-admin" className="ms-profile-item" onClick={() => setProfileOpen(false)}>
                          <ShieldCheck /> Admin Panel
                        </Link>
                      )}
                      {currentUser.role === 'PARTNER' && (
                        <Link href="/partner" className="ms-profile-item" onClick={() => setProfileOpen(false)}>
                          <UserCheck /> Partner Panel
                        </Link>
                      )}
                      <button
                        className="ms-profile-item danger"
                        onClick={() => { setProfileOpen(false); onLogout(); }}
                      >
                        <LogOut /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="ms-login-btn" style={{ fontSize: '11px', fontWeight: 400, textDecoration: 'none' }}>
                Login / Register
              </Link>
            )}

            {/* Search — Opens Left Slide Drawer with Search Bar focused */}
            <button 
              className="ms-tool-btn" 
              onClick={() => { setMobileOpen(true); setTimeout(() => searchRef.current?.focus(), 150); }} 
              aria-label="Search products"
            >
              <Search style={{ width: '17px', height: '17px' }} />
            </button>

            {/* Wishlist */}
            <button className="ms-tool-btn" aria-label="My Wishlist">
              <Heart style={{ width: '17px', height: '17px' }} />
            </button>

            {/* Cart — Red circle count + price */}
            <button 
              type="button"
              onClick={onOpenCart} 
              className="ms-tool-btn cursor-pointer" 
              aria-label="Shopping cart" 
              style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                <ShoppingCart style={{ width: '18px', height: '18px' }} />
                <span 
                  className="ms-cart-count" 
                  style={{ 
                    position: 'absolute', 
                    top: '-6px', 
                    right: '-8px', 
                    width: '15px', 
                    height: '15px', 
                    fontSize: '9px', 
                    fontWeight: 800, 
                    background: '#F60944', 
                    color: '#fff', 
                    borderRadius: '50%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.15)'
                  }}
                >
                  {cartCount}
                </span>
              </div>
              <span className="ms-cart-price" style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px', fontWeight: 600, color: '#333', marginLeft: '4px' }}>
                ₹{cartTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </button>
          </div>
        </div>

        {/* ── 3. CATEGORY NAV ROW ──────────────────────────────────────── */}
        <nav className="ms-cat-nav" aria-label="Main navigation">
          <div className="ms-cat-nav-inner">
            {NAV_LINKS.map(link => {
              const isActive = pathname === link.href;
              return (
                <a
                  key={link.label}
                  href={link.href}
                  className="ms-cat-link"
                  style={{ color: isActive ? '#E6004C' : undefined, fontWeight: isActive ? 700 : 400 }}
                  onClick={(e) => handleNavClick(e, link)}
                >
                  {link.label}
                  {link.badge && (
                    <span className="ms-nav-badge" style={{ background: link.badgeBg }}>
                      {link.badge}
                    </span>
                  )}
                </a>
              );
            })}
          </div>
        </nav>
      </header>

      {/* ── LEFT SLIDE-OUT DRAWER MENU & SEARCH PANEL ─────────────────── */}
      {mobileOpen && (
        <>
          {/* Backdrop Overlay */}
          <div className="ms-drawer-backdrop" onClick={() => setMobileOpen(false)} />

          {/* Left Slide Panel */}
          <div className="ms-left-drawer">
            {/* Header: Logo + Close */}
            <div className="ms-mobile-close">
              <Link href="/" className="ms-drawer-logo-wrap" onClick={() => setMobileOpen(false)}>
                <img
                  src="/Logo Varnam Handlooms.svg"
                  alt="Varnam Handlooms Logo"
                />
              </Link>
              <button
                onClick={() => setMobileOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', color: '#333' }}
                aria-label="Close menu"
              >
                <X style={{ width: '24px', height: '24px' }} />
              </button>
            </div>

            {/* Prominent Search Bar Section inside Left Drawer */}
            <div className="ms-drawer-search-box">
              <div className="ms-drawer-search-input-wrap">
                <Search style={{ width: '18px', height: '18px', color: '#B8860B', flexShrink: 0 }} />
                <input
                  ref={searchRef}
                  type="text"
                  placeholder="Search for sarees, fabrics..."
                  value={searchVal}
                  onChange={e => setSearchVal(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && searchVal.trim()) {
                      router.push(`/shop?search=${encodeURIComponent(searchVal.trim())}`);
                      setMobileOpen(false);
                    }
                  }}
                  className="ms-drawer-search-input"
                />
                {searchVal && (
                  <button
                    onClick={() => setSearchVal('')}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888', padding: '2px', display: 'flex' }}
                  >
                    <X style={{ width: '14px', height: '14px' }} />
                  </button>
                )}
              </div>

              {/* Quick Search Suggestions */}
              <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                <span style={{ fontSize: '10px', fontWeight: 800, color: '#B8860B', textTransform: 'uppercase', letterSpacing: '0.5px', marginRight: '2px' }}>
                  Popular:
                </span>
                {['Mangalagiri', 'Kanchi Silk', 'Kota', 'Banarasi', 'Ashadam'].map(tag => (
                  <button
                    key={tag}
                    type="button"
                    className="ms-search-tag"
                    onClick={() => {
                      setSearchVal(tag);
                      router.push(`/shop?search=${encodeURIComponent(tag)}`);
                      setMobileOpen(false);
                    }}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation Links */}
            <div style={{ display: 'flex', flexDirection: 'column', paddingTop: '4px', flex: 1 }}>
              {NAV_LINKS.map(link => (
                <a
                  key={link.label}
                  href={link.href}
                  className="ms-mobile-nav-link"
                  onClick={(e) => { handleNavClick(e, link); setMobileOpen(false); }}
                >
                  <span style={{ color: '#B8860B', fontSize: '10px' }}>✦</span>
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="ms-nav-badge" style={{ background: link.badgeBg, position: 'relative', top: 0, left: 0, transform: 'none', marginLeft: 'auto' }}>
                      {link.badge}
                    </span>
                  )}
                </a>
              ))}
            </div>

            {/* Account / User Section */}
            <div style={{ padding: '20px 24px', borderTop: '1px solid #f0e8d0', background: '#FFFDF6' }}>
              {currentUser ? (
                <div>
                  <p style={{ fontFamily: 'Georgia, serif', fontSize: '14px', marginBottom: '4px', color: '#1a1a1a' }}>{currentUser.full_name}</p>
                  <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#888', marginBottom: '12px' }}>{currentUser.email}</p>
                  <button
                    onClick={() => { setMobileOpen(false); onLogout(); }}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#F60944', fontSize: '13px', fontWeight: 700, padding: 0 }}
                  >
                    <LogOut style={{ width: '16px', height: '16px' }} /> Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => { setMobileOpen(false); onOpenAuth(); }}
                  style={{ width: '100%', padding: '12px', background: '#1f1f1f', color: '#fff', border: 'none', borderRadius: '8px', fontFamily: 'Arial, sans-serif', fontSize: '12px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', cursor: 'pointer' }}
                >
                  Login / Register
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

