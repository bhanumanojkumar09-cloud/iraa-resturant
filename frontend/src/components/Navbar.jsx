import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ShoppingBag,
  Menu as MenuIcon,
  X,
  User,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import { IraaLogo } from './Logo';
import { useApp } from '../context/AppContext';

export function Navbar() {
  const { settings, cartItemCount, setIsCartOpen, user, profile, isAdmin } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/menu', label: 'Menu' },
    { to: '/gallery', label: 'Gallery' },
    { to: '/reservations', label: 'Reservations' },
    { to: '/contact', label: 'Contact' },
  ];

  const linkClass = ({ isActive }) =>
    `text-sm font-medium px-2 py-1 rounded-lg transition-colors ${
      isActive
        ? 'text-iraa-primary font-semibold bg-iraa-surface-alt'
        : 'text-iraa-text hover:text-iraa-primary'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-iraa-bg/95 backdrop-blur-md border-b border-iraa-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
          <IraaLogo logoUrl={settings.logo_url} />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-4" aria-label="Main Navigation">
          {navLinks.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-iraa-primary text-iraa-primary hover:bg-iraa-primary hover:text-white"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </Link>
          )}

          {user ? (
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-medium border border-iraa-border bg-white hover:border-iraa-primary text-iraa-text"
            >
              <User className="w-4 h-4 text-iraa-primary" />
              <span className="max-w-[72px] sm:max-w-[110px] truncate">
                {profile?.full_name?.split(' ')[0] || 'Profile'}
              </span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-iraa-border bg-white hover:border-iraa-primary text-iraa-text"
            >
              <User className="w-4 h-4 text-iraa-primary" />
              <span>Login</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative inline-flex items-center justify-center p-2.5 rounded-xl border border-iraa-border bg-white hover:border-iraa-primary text-iraa-text cursor-pointer"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-4 h-4 text-iraa-primary" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-iraa-accent text-white text-[11px] font-bold flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
          </button>

          <Link
            to="/order"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-iraa-primary hover:bg-iraa-primary-hover text-white shadow-xs"
          >
            Order Now
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl border border-iraa-border bg-white text-iraa-text"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-iraa-border bg-iraa-surface px-4 py-4 space-y-2 animate-fade-up">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive
                      ? 'bg-iraa-primary text-white'
                      : 'bg-iraa-surface-alt text-iraa-text'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="pt-2 border-t border-iraa-border flex flex-wrap gap-2">
            <Link
              to="/order"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-semibold bg-iraa-primary text-white"
            >
              Order Now ({cartItemCount})
            </Link>
            <Link
              to="/reservations"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-iraa-accent text-white"
            >
              <Calendar className="w-4 h-4" /> Book Table
            </Link>
          </div>

          <div className="flex gap-2">
            <Link
              to={user ? '/profile' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center px-3 py-2 rounded-xl text-sm font-medium border border-iraa-border"
            >
              {user ? 'My Profile' : 'Customer Login / Signup'}
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold border border-iraa-primary text-iraa-primary"
              >
                Admin
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
