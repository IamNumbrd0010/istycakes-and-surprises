import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { DEFAULT_HOMEPAGE_CONFIG } from '../../config/layoutConfig.js';

export function PromoBannerSection({ promoConfig = DEFAULT_HOMEPAGE_CONFIG.promoBanner, onNavigateTab }) {
  if (!promoConfig || promoConfig.visible === false) return null;

  return (
    <section
      className="mx-auto px-4 sm:px-6 lg:px-8 py-8"
      style={{ maxWidth: 'var(--sf-container-max, 1280px)' }}
    >
      <div
        className="rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg"
        style={{ backgroundColor: promoConfig.backgroundColor || 'var(--sf-primary, #944552)' }}
      >
        <div className="space-y-2 text-center md:text-left">
          {promoConfig.eyebrow && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ffe088]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{promoConfig.eyebrow}</span>
            </span>
          )}
          <h3 className="sf-heading text-2xl sm:text-3xl text-white">{promoConfig.title}</h3>
          <p className="text-sm text-white/90 max-w-xl">{promoConfig.subtitle}</p>
          {promoConfig.promoCodeHint && (
            <p className="text-xs text-[#ffe088] font-semibold">
              Use checkout code: <span className="font-mono underline">{promoConfig.promoCodeHint}</span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab?.(promoConfig.ctaTarget || 'bespoke')}
          className="inline-flex items-center gap-2 bg-white text-[#2b1613] hover:bg-[#FFF8F7] font-bold text-sm px-7 py-3.5 rounded-full shadow-md transition-transform hover:scale-[1.02] cursor-pointer shrink-0"
        >
          <span>{promoConfig.ctaText || 'Design Your Cake'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
