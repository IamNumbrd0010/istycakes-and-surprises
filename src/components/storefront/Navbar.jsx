import React, { useState } from 'react';
import { ChevronDown, Heart, Lock, Menu, MessageCircle, ShoppingBag, Sparkles, X } from 'lucide-react';
import { DEFAULT_THEME_CONFIG } from '../../config/themeConfig.js';
import { STOREFRONT_NAV_LINKS } from '../../config/navigationConfig.js';
import { getWhatsAppUrl } from '../../utils/formatters.js';

export function BrandLogoMark({ logoUrl, storeName }) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={storeName}
        className="w-10 h-10 rounded-full object-cover border border-black/10 shadow-sm"
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <div
      className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm overflow-hidden p-1 transition-transform group-hover:scale-105"
      style={{ backgroundColor: 'var(--sf-surface-alt, #fdf2f4)', border: '1px solid var(--sf-border, #ffd9dd)' }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" style={{ color: 'var(--sf-primary, #944552)' }} fill="currentColor">
        <circle cx="50" cy="18" r="7" fill="#ba1a1a" />
        <circle cx="42" cy="19" r="4" fill="currentColor" />
        <circle cx="58" cy="19" r="4" fill="currentColor" />
        <path d="M50 14 Q52 6 62 8" stroke="#5a1826" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M36 28 C36 24, 64 24, 64 28 L64 36 C64 38, 36 38, 36 36 Z" fill="currentColor" />
        <path d="M28 44 C28 40, 72 40, 72 44 L72 54 C72 56, 28 56, 28 54 Z" fill="currentColor" opacity="0.88" />
        <path d="M20 62 C20 58, 80 58, 80 62 L80 76 C80 78, 20 78, 20 76 Z" fill="currentColor" />
      </svg>
    </div>
  );
}

export function Navbar({
  activeTab,
  onNavigateTab,
  onOpenAdmin,
  storeConfig,
  theme = DEFAULT_THEME_CONFIG,
  cartCount,
  currency,
  setCurrency,
  favoriteCount,
  onOpenFavorites,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);

  const navStyle = theme?.components?.navStyle || 'split-pill';
  const isDarkNav = navStyle === 'dark-patisserie';
  const isCentered = navStyle === 'centered-editorial';

  const enabledCurrencies = Object.values(storeConfig?.currencies || {}).filter((c) => c.enabled !== false);
  const activeCurrencyObj = storeConfig?.currencies?.[currency] || { code: currency, symbol: currency === 'GBP' ? '£' : currency === 'USD' ? '$' : '₦' };

  const handleNavClick = (tabId) => {
    setMobileMenuOpen(false);
    onNavigateTab?.(tabId);
  };

  const handleDirectWhatsApp = () => {
    const rawGreeting =
      storeConfig?.whatsappGreeting ||
      "Hello {storeName}! I'm visiting your website and would like to inquire about ordering a cake.";
    const msg = rawGreeting.replace(/\{storeName\}/g, storeConfig?.storeName || 'IstyCakes');
    window.open(getWhatsAppUrl(msg, storeConfig?.whatsappNumber), '_blank', 'noopener,noreferrer');
  };

  return (
    <header
      className="sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-300"
      style={{
        backgroundColor: isDarkNav ? 'rgba(34, 21, 18, 0.96)' : 'rgba(255, 248, 247, 0.92)',
        borderColor: isDarkNav ? 'rgba(212, 175, 55, 0.25)' : 'var(--sf-border, #ffd9dd)',
        color: isDarkNav ? '#FAF5EF' : 'var(--sf-heading, #2b1613)',
      }}
    >
      {/* Slim Announcement Strip */}
      <div
        className="py-1.5 px-4 text-xs font-medium text-center flex items-center justify-center gap-2"
        style={{ backgroundColor: 'var(--sf-primary, #944552)', color: 'var(--sf-btn-text, #ffffff)' }}
      >
        <Sparkles className="w-3.5 h-3.5 text-[#ffe088] shrink-0" />
        <span className="truncate">
          {storeConfig?.tagline || 'Freshly baked daily • Pickup & doorstep deliveries available'}
        </span>
        {storeConfig?.phone && (
          <span className="hidden md:inline opacity-85 whitespace-nowrap">
            | Hotline: {storeConfig.phone}
          </span>
        )}
      </div>

      <nav
        className="mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4"
        style={{ maxWidth: 'var(--sf-container-max, 1280px)' }}
      >
        {/* Brand Lockup */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 text-left group focus:outline-none shrink-0"
        >
          <BrandLogoMark logoUrl={storeConfig?.logoUrl} storeName={storeConfig?.storeName} />
          <div>
            <span
              className="sf-heading text-2xl tracking-tight block leading-none whitespace-nowrap"
              style={{ color: isDarkNav ? '#FAF5EF' : 'var(--sf-primary, #944552)' }}
            >
              {storeConfig?.storeName || 'IstyCakes'}
            </span>
            {storeConfig?.storeSuffix && (
              <span
                className="text-[10px] tracking-widest uppercase font-semibold block whitespace-nowrap"
                style={{ color: isDarkNav ? '#D4AF37' : 'var(--sf-muted, #79545c)' }}
              >
                {storeConfig.storeSuffix}
              </span>
            )}
          </div>
        </button>

        {/* Desktop Nav Links */}
        <div className={`hidden md:flex items-center gap-7 ${isCentered ? 'mx-auto' : ''}`}>
          {STOREFRONT_NAV_LINKS.map((link) => {
            const isActive = activeTab === link.id;
            return (
              <button
                type="button"
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className="text-sm font-semibold transition-all py-1 relative whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  color: isActive
                    ? isDarkNav
                      ? '#D4AF37'
                      : 'var(--sf-primary, #944552)'
                    : isDarkNav
                    ? '#EFE8DF'
                    : 'var(--sf-body, #534344)',
                }}
              >
                {link.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 w-full h-0.5 rounded-full"
                    style={{ backgroundColor: isDarkNav ? '#D4AF37' : 'var(--sf-primary, #944552)' }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Currency Selector */}
          {enabledCurrencies.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setCurrencyDropdownOpen((prev) => !prev)}
                className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-full border transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: isDarkNav ? 'rgba(255,255,255,0.08)' : 'var(--sf-surface-alt, #fdf2f4)',
                  borderColor: isDarkNav ? 'rgba(212,175,55,0.3)' : 'var(--sf-border, #ffd9dd)',
                  color: isDarkNav ? '#FAF5EF' : 'var(--sf-primary, #944552)',
                }}
                title="Change Currency"
              >
                <span>
                  {activeCurrencyObj.symbol} {activeCurrencyObj.code}
                </span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {currencyDropdownOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white rounded-xl shadow-lg border border-black/10 py-1 z-50 text-[#2b1613]">
                  {enabledCurrencies.map((c) => (
                    <button
                      type="button"
                      key={c.code}
                      onClick={() => {
                        setCurrency(c.code);
                        setCurrencyDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs font-semibold hover:bg-[#fdf2f4] flex items-center justify-between ${
                        currency === c.code ? 'text-[#944552] bg-[#fdf2f4]' : 'text-[#534344]'
                      }`}
                    >
                      <span>
                        {c.symbol} {c.code}
                      </span>
                      {currency === c.code && <span className="w-1.5 h-1.5 rounded-full bg-[#944552]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Favorites Button */}
          <button
            type="button"
            onClick={onOpenFavorites}
            className="relative p-2 rounded-full transition-transform hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: isDarkNav ? 'rgba(255,255,255,0.08)' : 'var(--sf-surface-alt, #fdf2f4)',
              color: isDarkNav ? '#FAF5EF' : 'var(--sf-primary, #944552)',
            }}
            title="Saved Favourites"
          >
            <Heart className={`w-4 h-4 ${favoriteCount > 0 ? 'fill-current' : ''}`} />
            {favoriteCount > 0 && (
              <span
                className="absolute -top-1 -right-1 w-4 h-4 text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums"
                style={{ backgroundColor: 'var(--sf-primary, #944552)', color: '#fff' }}
              >
                {favoriteCount}
              </span>
            )}
          </button>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => handleNavClick('cart')}
            className="relative p-2 rounded-full transition-transform hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: isDarkNav ? 'rgba(255,255,255,0.08)' : 'var(--sf-surface-alt, #fdf2f4)',
              color: isDarkNav ? '#FAF5EF' : 'var(--sf-primary, #944552)',
            }}
            title="View Selection Tray"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span
                className="absolute -top-1 -right-1 w-5 h-5 text-[11px] font-bold rounded-full flex items-center justify-center shadow-sm tabular-nums"
                style={{ backgroundColor: 'var(--sf-primary, #944552)', color: '#fff' }}
              >
                {cartCount}
              </span>
            )}
          </button>

          {/* Primary WhatsApp CTA */}
          <button
            type="button"
            onClick={handleDirectWhatsApp}
            className="hidden sm:inline-flex items-center gap-2 sf-btn-primary text-xs font-semibold px-4 py-2.5 shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>Order on WhatsApp</span>
          </button>

          {/* Subtle Admin Portal Access */}
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden lg:inline-flex items-center gap-1 text-xs font-medium px-2.5 py-2 rounded-lg opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
              title="Staff & Owner Admin Dashboard"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          )}

          {/* Mobile Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden border-t px-4 pt-3 pb-6 space-y-3 shadow-xl"
          style={{
            backgroundColor: 'var(--sf-surface, #ffffff)',
            borderColor: 'var(--sf-border, #ffd9dd)',
            color: 'var(--sf-heading, #2b1613)',
          }}
        >
          <div className="flex flex-col space-y-1">
            {STOREFRONT_NAV_LINKS.map((link) => (
              <button
                type="button"
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-base font-semibold flex items-center justify-between ${
                  activeTab === link.id ? 'bg-[#fdf2f4] text-[#944552]' : 'hover:bg-[#fff0ee]'
                }`}
              >
                <span>{link.label}</span>
                {activeTab === link.id && <span className="w-2 h-2 rounded-full bg-[#944552]" />}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-black/10 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleNavClick('cart')}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm border"
              style={{
                backgroundColor: 'var(--sf-surface-alt, #fdf2f4)',
                color: 'var(--sf-primary, #944552)',
                borderColor: 'var(--sf-border, #ffd9dd)',
              }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>View Your Selection ({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={handleDirectWhatsApp}
              className="w-full flex items-center justify-center gap-2 py-3 sf-btn-primary font-semibold text-sm shadow-md"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Chat / Order on WhatsApp</span>
            </button>

            {onOpenAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Staff Admin Portal</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
