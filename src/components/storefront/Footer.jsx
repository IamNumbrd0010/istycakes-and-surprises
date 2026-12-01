import React, { useState } from 'react';
import { Clock, Heart, Instagram, Lock, Mail, MapPin, MessageCircle, Phone, Send, Sparkles } from 'lucide-react';
import { STOREFRONT_NAV_LINKS } from '../../config/navigationConfig.js';
import { getWhatsAppUrl } from '../../utils/formatters.js';
import { BrandLogoMark } from './Navbar.jsx';

export function Footer({ storeConfig, onNavigateTab, onOpenAdmin, onShowToast }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubscribed(true);
    onShowToast?.('Thank you! You are subscribed to seasonal flavor previews and perks.');
    setEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

  return (
    <footer className="bg-[#2b1613] text-[#f8d1cc] pt-16 pb-12 border-t border-[#534344] mt-auto">
      <div
        className="mx-auto px-4 sm:px-6 lg:px-8"
        style={{ maxWidth: 'var(--sf-container-max, 1280px)' }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#534344]">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogoMark logoUrl={storeConfig?.logoUrl} storeName={storeConfig?.storeName} />
              <div>
                <span className="sf-heading text-2xl text-white block leading-none">
                  {storeConfig?.storeName || 'IstyCakes'}
                </span>
                {storeConfig?.storeSuffix && (
                  <span className="text-[10px] tracking-widest uppercase font-semibold text-[#d97d8a] block">
                    {storeConfig.storeSuffix}
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs text-[#f8d1cc]/80 italic">"{storeConfig?.tagline}"</p>

            <p className="text-xs text-[#f8d1cc]/80 leading-relaxed max-w-sm">
              Artisanal cakes, decadent pastries, and luxury bespoke dessert centerpieces baked fresh to order for life's most memorable celebrations.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a
                href={storeConfig?.instagramUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-[#944552] text-white flex items-center justify-center hover:bg-[#d97d8a] transition-colors"
                title="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>

              <a
                href={getWhatsAppUrl(`Hello ${storeConfig?.storeName || 'IstyCakes'}!`, storeConfig?.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:bg-[#1EBE5D] transition-colors"
                title="WhatsApp"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
              </a>

              {storeConfig?.phone && (
                <a
                  href={`tel:${storeConfig.phone}`}
                  className="w-8 h-8 rounded-full bg-[#944552] text-white flex items-center justify-center hover:bg-[#d97d8a] transition-colors"
                  title="Call hotline"
                >
                  <Phone className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="sf-heading text-lg text-white">Quick Links</h4>
            <ul className="space-y-2 text-xs text-[#f8d1cc]/80">
              {STOREFRONT_NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigateTab?.(link.id)}
                    className="hover:text-white hover:underline transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              {onOpenAdmin && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex items-center gap-1 text-[#D4AF37] hover:underline cursor-pointer pt-1"
                  >
                    <Lock className="w-3 h-3" />
                    <span>Staff Admin Portal</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Hours & Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="sf-heading text-lg text-white flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#D4AF37]" />
              <span>Baking Hours</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-[#f8d1cc]/80">
              <li>{storeConfig?.openingHours?.weekdays}</li>
              <li>{storeConfig?.openingHours?.saturday}</li>
              <li>{storeConfig?.openingHours?.sunday}</li>
              {storeConfig?.openingHours?.holidays && (
                <li className="text-[#D4AF37] font-semibold pt-1">{storeConfig.openingHours.holidays}</li>
              )}
            </ul>
            <div className="pt-2 text-xs space-y-1 text-[#f8d1cc]/80">
              {storeConfig?.address && (
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#d97d8a] shrink-0" />
                  <span>{storeConfig.address}</span>
                </p>
              )}
              {storeConfig?.internationalPhone && (
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#d97d8a] shrink-0" />
                  <span>{storeConfig.internationalPhone}</span>
                </p>
              )}
              {storeConfig?.email && (
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#d97d8a] shrink-0" />
                  <span>{storeConfig.email}</span>
                </p>
              )}
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="sf-heading text-lg text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              <span>Sweet Celebrations Club</span>
            </h4>
            <p className="text-xs text-[#f8d1cc]/80 leading-relaxed">
              Subscribe for exclusive seasonal flavors, birthday reminder perks, and priority booking slots.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="flex items-center">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#534344]/50 border border-[#79545c] rounded-l-xl text-white placeholder-[#f8d1cc]/50 focus:outline-none focus:ring-1 focus:ring-[#944552]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#944552] hover:bg-[#d97d8a] text-white rounded-r-xl text-xs font-bold transition-colors shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              {subscribed && <p className="text-[11px] text-[#25D366] font-medium">Welcome to the family!</p>}
            </form>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#f8d1cc]/60 gap-4">
          <p>
            © {new Date().getFullYear()} {storeConfig?.storeName || 'IstyCakes'} {storeConfig?.storeSuffix || ''}. All rights reserved.
          </p>
          <p className="flex items-center gap-1">
            <span>Handcrafted with</span>
            <Heart className="w-3.5 h-3.5 fill-[#944552] text-[#944552]" />
            <span>for life's sweetest moments</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
