import React from 'react';
import { ArrowRight, Award, Clock, Heart, MessageCircle, Sparkles, Star } from 'lucide-react';
import { DEFAULT_HOMEPAGE_CONFIG } from '../../config/layoutConfig.js';
import { DEFAULT_THEME_CONFIG } from '../../config/themeConfig.js';
import { getWhatsAppUrl } from '../../utils/formatters.js';
import { SafeImage } from '../shared/SafeImage.jsx';

export function HeroSection({
  heroConfig = DEFAULT_HOMEPAGE_CONFIG.hero,
  storeConfig,
  theme = DEFAULT_THEME_CONFIG,
  onNavigateTab,
}) {
  if (heroConfig?.visible === false) return null;

  const presetId = theme?.presetId || 'modern-boutique';
  const bgStyle = heroConfig.backgroundStyle || 'soft-cream';

  const handleButtonAction = (target) => {
    if (!target || target === 'whatsapp') {
      const text = `Hello ${storeConfig?.storeName || 'IstyCakes'}! I saw your signature cakes on the website and would like to place an order.`;
      window.open(getWhatsAppUrl(text, storeConfig?.whatsappNumber), '_blank', 'noopener,noreferrer');
      return;
    }
    if (target.startsWith('http://') || target.startsWith('https://')) {
      window.open(target, '_blank', 'noopener,noreferrer');
      return;
    }
    onNavigateTab?.(target);
  };

  const bgCss =
    bgStyle === 'dark-patisserie'
      ? { background: 'linear-gradient(135deg, #221512 0%, #3E2520 100%)', color: '#FAF5EF' }
      : bgStyle === 'blush-gradient'
      ? { background: 'linear-gradient(135deg, var(--sf-grad-start, #FFF8F7) 0%, var(--sf-grad-end, #ffd9dd) 100%)' }
      : bgStyle === 'pure-white'
      ? { backgroundColor: '#FFFFFF' }
      : {};

  const isDarkHero = bgStyle === 'dark-patisserie' || presetId === 'premium-patisserie';
  const isCenteredPreset = presetId === 'minimal-luxury';

  return (
    <section
      className="relative overflow-hidden pt-8 pb-16 md:pt-14 md:pb-24"
      style={bgCss}
    >
      <div
        className="mx-auto px-4 sm:px-6 lg:px-8"
        style={{ maxWidth: 'var(--sf-container-max, 1280px)' }}
      >
        <div
          className={
            isCenteredPreset
              ? 'max-w-4xl mx-auto text-center space-y-8'
              : 'grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center'
          }
        >
          {/* Copy Column */}
          <div
            className={`${
              isCenteredPreset ? 'flex flex-col items-center space-y-6' : 'lg:col-span-6 flex flex-col items-start space-y-6'
            }`}
          >
            {heroConfig.eyebrow && (
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border"
                style={{
                  backgroundColor: isDarkHero ? 'rgba(212,175,55,0.12)' : 'var(--sf-surface-alt, #fdf2f4)',
                  borderColor: isDarkHero ? 'rgba(212,175,55,0.4)' : 'var(--sf-border, #ffd9dd)',
                  color: isDarkHero ? '#D4AF37' : 'var(--sf-primary, #944552)',
                }}
              >
                <span>{heroConfig.eyebrow}</span>
                <Heart className="w-3.5 h-3.5 fill-current" />
              </div>
            )}

            <h1
              className="sf-heading text-4xl sm:text-5xl lg:text-6xl leading-[1.12] tracking-tight"
              style={{ color: isDarkHero ? '#FAF5EF' : 'var(--sf-heading, #2b1613)', textWrap: 'balance' }}
            >
              {heroConfig.heading}{' '}
              <span
                className="italic underline decoration-wavy underline-offset-8"
                style={{
                  color: isDarkHero ? '#D4AF37' : 'var(--sf-primary, #944552)',
                  textDecorationColor: isDarkHero ? 'rgba(212,175,55,0.45)' : 'var(--sf-border, #ffd9dd)',
                }}
              >
                {heroConfig.highlightedHeading}
              </span>
            </h1>

            <p
              className="text-base sm:text-lg leading-relaxed max-w-xl"
              style={{ color: isDarkHero ? 'rgba(250,245,239,0.85)' : 'var(--sf-body, #534344)' }}
            >
              {heroConfig.description}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className={`flex flex-wrap items-center gap-4 pt-2 w-full sm:w-auto ${isCenteredPreset ? 'justify-center' : ''}`}>
              <button
                type="button"
                onClick={() => handleButtonAction(heroConfig.primaryButtonTarget)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 sf-btn-primary font-bold text-sm sm:text-base px-8 py-4 shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
              >
                <MessageCircle className="w-5 h-5 fill-current" />
                <span>{heroConfig.primaryButtonText || 'Order on WhatsApp'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleButtonAction(heroConfig.secondaryButtonTarget || 'cakes')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-bold text-sm sm:text-base px-8 py-3.5 border-2 transition-all shadow-sm cursor-pointer"
                style={{
                  borderRadius: 'var(--sf-btn-radius, 9999px)',
                  backgroundColor: isDarkHero ? 'transparent' : 'var(--sf-surface, #ffffff)',
                  borderColor: isDarkHero ? '#D4AF37' : 'var(--sf-primary, #944552)',
                  color: isDarkHero ? '#FAF5EF' : 'var(--sf-primary, #944552)',
                }}
              >
                <span>{heroConfig.secondaryButtonText || 'Browse Cakes'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Trust Highlights Strip */}
            {heroConfig.showTrustBadges !== false && (
              <div
                className={`pt-6 grid grid-cols-3 gap-4 border-t w-full ${isCenteredPreset ? 'max-w-xl mx-auto text-left' : ''}`}
                style={{ borderColor: isDarkHero ? 'rgba(255,255,255,0.14)' : 'var(--sf-border, #ffd9dd)' }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#fdf2f4] flex items-center justify-center shrink-0">
                    <Star className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tabular-nums" style={{ color: isDarkHero ? '#FAF5EF' : 'var(--sf-heading, #2b1613)' }}>
                      4.9 / 5.0
                    </p>
                    <p className="text-[11px]" style={{ color: isDarkHero ? '#D8C7BA' : 'var(--sf-muted, #79545c)' }}>
                      500+ Happy Orders
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#fdf2f4] flex items-center justify-center shrink-0 text-[#944552]">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold" style={{ color: isDarkHero ? '#FAF5EF' : 'var(--sf-heading, #2b1613)' }}>
                      Fresh Daily
                    </p>
                    <p className="text-[11px]" style={{ color: isDarkHero ? '#D8C7BA' : 'var(--sf-muted, #79545c)' }}>
                      Never Frozen
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#fdf2f4] flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4 text-[#D4AF37]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold" style={{ color: isDarkHero ? '#FAF5EF' : 'var(--sf-heading, #2b1613)' }}>
                      100% Artisan
                    </p>
                    <p className="text-[11px]" style={{ color: isDarkHero ? '#D8C7BA' : 'var(--sf-muted, #79545c)' }}>
                      Custom Crafted
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Visual Column */}
          <div className={isCenteredPreset ? 'max-w-3xl mx-auto' : 'lg:col-span-6 relative'}>
            <div className="relative mx-auto">
              <div
                className="sf-card overflow-hidden p-3 border"
                style={{
                  borderRadius: 'var(--sf-card-radius, 24px)',
                  backgroundColor: isDarkHero ? 'rgba(255,255,255,0.06)' : 'var(--sf-surface, #ffffff)',
                  borderColor: isDarkHero ? 'rgba(212,175,55,0.35)' : 'var(--sf-border, #ffd9dd)',
                }}
              >
                <div className="relative h-[360px] sm:h-[440px] md:h-[500px] overflow-hidden" style={{ borderRadius: 'calc(var(--sf-card-radius, 24px) - 8px)' }}>
                  <SafeImage
                    src={heroConfig.image}
                    alt={heroConfig.imageAlt || heroConfig.featuredTitle}
                    fallbackTitle={heroConfig.featuredTitle}
                    className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />

                  <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-xl p-3.5 shadow-lg flex items-center justify-between border border-white text-left">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#944552]">
                        {heroConfig.featuredTag || 'Signature Creation'}
                      </span>
                      <h4 className="sf-heading text-base text-[#2b1613]">
                        {heroConfig.featuredTitle || 'Blush Romance Birthday Tier'}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.('bespoke')}
                      className="text-xs font-bold sf-btn-primary px-3.5 py-2 flex items-center gap-1 shadow-sm cursor-pointer shrink-0"
                    >
                      <span>Customize</span>
                      <Sparkles className="w-3 h-3 text-[#ffe088]" />
                    </button>
                  </div>
                </div>
              </div>

              {!isCenteredPreset && (
                <>
                  <div className="absolute -top-4 -left-4 bg-white rounded-2xl p-3 shadow-xl border border-[#ffd9dd] hidden sm:flex items-center gap-2.5 text-left">
                    <div className="w-10 h-10 rounded-full bg-[#fdf2f4] flex items-center justify-center text-[#D4AF37]">
                      <Sparkles className="w-5 h-5 fill-[#D4AF37]" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#2b1613]">Bespoke Designs</p>
                      <p className="text-[10px] text-[#79545c]">Recreate Any Photo</p>
                    </div>
                  </div>

                  <div className="absolute -bottom-4 -right-4 bg-white rounded-2xl p-3 shadow-xl border border-[#ffd9dd] hidden sm:flex items-center gap-2.5 text-left">
                    <div className="w-10 h-10 rounded-full bg-[#ffd9dd] flex items-center justify-center text-[#944552]">
                      <MessageCircle className="w-5 h-5 fill-[#944552]" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#2b1613]">Instant Order Receipt</p>
                      <p className="text-[10px] text-[#79545c]">Saved &amp; Sent via WhatsApp</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
