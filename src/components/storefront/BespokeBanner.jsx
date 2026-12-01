import React, { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, ChevronRight, Sparkles, Star } from 'lucide-react';
import { DEFAULT_HOMEPAGE_CONFIG } from '../../config/layoutConfig.js';
import { SafeImage } from '../shared/SafeImage.jsx';

export function BespokeBanner({
  bannerConfig = DEFAULT_HOMEPAGE_CONFIG.bespokeBanner,
  onStartCustomizing,
}) {
  const [activeComparison, setActiveComparison] = useState('split');

  if (bannerConfig?.visible === false) return null;

  return (
    <section
      className="py-12 md:py-20 my-6"
      style={{ backgroundColor: 'var(--sf-surface-alt, #FFF0EE)' }}
    >
      <div
        className="mx-auto px-4 sm:px-6 lg:px-8"
        style={{ maxWidth: 'var(--sf-container-max, 1280px)' }}
      >
        <div
          className="sf-card p-6 sm:p-10 lg:p-14 border grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          style={{ borderRadius: 'var(--sf-card-radius, 32px)' }}
        >
          {/* Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-1.5 text-[#b89222] text-xs font-bold uppercase tracking-wider bg-[#fdf8e6] px-3.5 py-1.5 rounded-full border border-[#f5e6b3]">
              <Star className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
              <span>{bannerConfig.eyebrow || 'Bespoke Cakes'}</span>
            </div>

            <h2
              className="sf-heading text-3xl sm:text-4xl lg:text-5xl leading-tight"
              style={{ color: 'var(--sf-heading, #2b1613)' }}
            >
              {bannerConfig.heading}{' '}
              <span style={{ color: 'var(--sf-primary, #944552)' }}>
                {bannerConfig.highlightedHeading}
              </span>
            </h2>

            <p className="text-base sm:text-lg leading-relaxed" style={{ color: 'var(--sf-body, #534344)' }}>
              {bannerConfig.description}
            </p>

            <ul className="space-y-2.5 text-sm" style={{ color: 'var(--sf-heading, #2b1613)' }}>
              {(bannerConfig.bullets || []).map((bullet, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--sf-primary, #944552)' }} />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <button
                type="button"
                onClick={onStartCustomizing}
                className="inline-flex items-center gap-2.5 sf-btn-primary font-bold text-base px-8 py-4 shadow-md transition-transform hover:scale-[1.02] cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-[#ffe088]" />
                <span>{bannerConfig.ctaText || 'Recreate My Cake'}</span>
              </button>
            </div>
          </div>

          {/* Interactive Before/After Comparison */}
          <div className="lg:col-span-6 relative">
            <div className="flex items-center justify-end gap-2 mb-3">
              <span className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--sf-muted, #79545c)' }}>
                <ArrowLeftRight className="w-3.5 h-3.5" /> Compare:
              </span>
              <div className="inline-flex bg-[#fdf2f4] p-1 rounded-lg border border-[#ffd9dd]">
                {[
                  { id: 'split', label: 'Both' },
                  { id: 'inspiration', label: 'Inspiration' },
                  { id: 'creation', label: 'Our Creation' },
                ].map((mode) => (
                  <button
                    type="button"
                    key={mode.id}
                    onClick={() => setActiveComparison(mode.id)}
                    className={`text-xs font-bold px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      activeComparison === mode.id
                        ? 'bg-[#944552] text-white'
                        : 'text-[#79545c] hover:text-[#944552]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative h-[320px] sm:h-[380px] w-full flex items-center justify-center">
              <div
                className={`absolute transition-all duration-500 rounded-2xl overflow-hidden shadow-xl border-4 border-white bg-white ${
                  activeComparison === 'inspiration'
                    ? 'inset-0 z-30 scale-100 rotate-0'
                    : activeComparison === 'creation'
                    ? 'opacity-20 scale-90 -translate-x-12'
                    : 'left-0 top-4 w-[58%] h-[82%] z-10 -rotate-6 origin-bottom-left hover:rotate-0 hover:z-20'
                }`}
              >
                <SafeImage
                  src={bannerConfig.inspirationImage}
                  alt="Customer Inspiration Photo"
                  fallbackTitle="Your Inspiration"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 bg-[#944552] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow">
                  Your Inspiration
                </div>
              </div>

              <div
                className={`absolute transition-all duration-500 rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-white ${
                  activeComparison === 'creation'
                    ? 'inset-0 z-30 scale-100'
                    : activeComparison === 'inspiration'
                    ? 'opacity-20 scale-90 translate-x-12'
                    : 'right-0 top-0 w-[62%] h-[92%] z-20'
                }`}
              >
                <SafeImage
                  src={bannerConfig.creationImage}
                  alt="Finished Handcrafted Cake Creation"
                  fallbackTitle="Our Creation"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 bg-[#944552] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow">
                  Our Creation
                </div>
              </div>

              {activeComparison === 'split' && (
                <div className="absolute z-30 bg-white rounded-full p-2.5 shadow-xl border border-[#ffd9dd] text-[#944552]">
                  <ChevronRight className="w-5 h-5" />
                </div>
              )}
            </div>

            {bannerConfig.caption && (
              <p className="text-center text-xs mt-4 italic" style={{ color: 'var(--sf-muted, #79545c)' }}>
                {bannerConfig.caption}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
