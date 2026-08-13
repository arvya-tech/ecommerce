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
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          height: 52px;
          gap: 16px;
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

        /* logo */
        .ms-logo-wrap { text-align: center; text-decoration: none; display: inline-block; }

        /* right tools */
        .ms-right-tools {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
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

        /* Mobile menu */
        .ms-mobile-menu {
          position: fixed;
          inset: 0;
          background: #fff;
          z-index: 200;
          overflow-y: auto;
          padding: 20px 0 40px;
        }
        .ms-mobile-close {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 20px 20px;
          border-bottom: 1px solid #f0e8d0;
          margin-bottom: 8px;
        }
        .ms-mobile-nav-link {
          display: block;
          padding: 15px 20px;
          font-family: Arial, sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #222;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid rgba(184,134,11,0.08);
          text-decoration: none;
          background: none;
          border-left: none;
          border-right: none;
          border-top: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: color .2s;
        }
        .ms-mobile-nav-link:hover { color: #B8860B; background: #fffaf5; }

        @media (max-width: 900px) {
          .ms-left-nav { display: none !important; }
          .ms-login-text { display: none !important; }
          .ms-cat-nav { display: none !important; }
          .ms-mobile-toggle { display: flex !important; }
        }
        @media (min-width: 901px) {
          .ms-mobile-toggle { display: none !important; }
        }
      `}</style>

      {/* ── 1. MAIN HEADER ROW — Exact Missamma Header Structure ─────────── */}
      <header className={`ms-main-header${scrolled ? ' scrolled' : ''}`}>
        <div className="ms-header-inner">

          {/* Left: About Us / Our Showrooms */}
          <div className="ms-left-nav">
            <Link href="/about" className="ms-top-nav-link">About Us</Link>
            <a href="#" className="ms-top-nav-link">Our Showrooms</a>
          </div>

          {/* Mobile hamburger */}
          <button
            className="ms-tool-btn ms-mobile-toggle"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu style={{ width: '22px', height: '22px' }} />
          </button>

          {/* Center: Brand Logo */}
          <Link href="/" className="ms-logo-wrap" style={{ display: 'inline-block', textDecoration: 'none' }}>
            <img
              src="/varnam-peacock-logo.png"
              alt="Varnam Handlooms Logo"
              style={{ height: '56px', width: 'auto', display: 'block', margin: '0 auto', objectFit: 'contain', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.06))' }}
            />
          </Link>

          {/* Right: Login / Register → Search → Wishlist → Cart (Exact Image 1 Order) */}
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

            {/* Search */}
            <button className="ms-tool-btn" onClick={() => setSearchOpen(true)} aria-label="Search">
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
              style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '12px' }}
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
              <span style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px', fontWeight: 600, color: '#333', marginLeft: '4px' }}>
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

      {/* ── SEARCH OVERLAY ────────────────────────────────────────────── */}
      {searchOpen && (
        <div className="ms-search-overlay" onClick={() => setSearchOpen(false)}>
          <div className="ms-search-box" onClick={e => e.stopPropagation()}>
            <Search style={{ width: '20px', height: '20px', color: '#B8860B', flexShrink: 0 }} />
            <input
              ref={searchRef}
              className="ms-search-input"
              type="text"
              placeholder="Search for sarees, fabrics…"
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
              onKeyDown={e => { if (e.key === 'Escape') setSearchOpen(false); }}
            />
            <button className="ms-search-close" onClick={() => setSearchOpen(false)}>
              <X style={{ width: '20px', height: '20px' }} />
            </button>
          </div>
        </div>
      )}

      {/* ── MOBILE MENU ───────────────────────────────────────────────── */}
      {mobileOpen && (
        <div className="ms-mobile-menu">
          <div className="ms-mobile-close">
            <Link href="/" className="ms-logo-wrap" onClick={() => setMobileOpen(false)}>
              <span className="ms-logo-name" style={{ fontSize: '18px' }}>Missamma</span>
              <span className="ms-logo-sub">Handlooms</span>
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#333' }}
              aria-label="Close menu"
            >
              <X style={{ width: '24px', height: '24px' }} />
            </button>
          </div>

          {NAV_LINKS.map(link => (
            <a
              key={link.label}
              href={link.href}
              className="ms-mobile-nav-link"
              onClick={(e) => { handleNavClick(e, link); setMobileOpen(false); }}
            >
              {link.label}
              {link.badge && (
                <span className="ms-nav-badge" style={{ background: link.badgeBg }}>
                  {link.badge}
                </span>
              )}
            </a>
          ))}

          <div style={{ padding: '20px', borderTop: '1px solid #f0e8d0', marginTop: '8px' }}>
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
                style={{ width: '100%', padding: '12px', background: '#1f1f1f', color: '#fff', border: 'none', borderRadius: '4px', fontFamily: 'Arial, sans-serif', fontSize: '12px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', cursor: 'pointer' }}
              >
                Login / Register
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
