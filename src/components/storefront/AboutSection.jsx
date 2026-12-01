import React from 'react';
import { Award, Clock, Heart, ShieldCheck, Sparkles } from 'lucide-react';
import { DEFAULT_HOMEPAGE_CONFIG } from '../../config/layoutConfig.js';
import { getFullStoreTitle } from '../../config/storeConfig.js';
import { SafeImage } from '../shared/SafeImage.jsx';

const PILLAR_ICONS = { Award, ShieldCheck, Clock, Heart, Sparkles };

export function AboutSection({
  aboutConfig = DEFAULT_HOMEPAGE_CONFIG.about,
  storeConfig,
  onOpenBespoke,
}) {
  const fullName = getFullStoreTitle(storeConfig);
  const leadParagraph = (aboutConfig.leadParagraph || DEFAULT_HOMEPAGE_CONFIG.about.leadParagraph).replace(
    /\{storeName\}/g,
    fullName
  );

  return (
    <div
      className="mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16"
      style={{ maxWidth: 'var(--sf-container-max, 1280px)' }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#944552] bg-[#fdf2f4] px-3.5 py-1.5 rounded-full border border-[#ffd9dd]">
            <Heart className="w-3.5 h-3.5 fill-[#944552]" />
            <span>{aboutConfig.eyebrow || 'Our Baking Story'}</span>
          </div>

          <h1 className="sf-heading text-4xl sm:text-5xl leading-tight" style={{ color: 'var(--sf-heading, #2b1613)' }}>
            {aboutConfig.heading || 'Baked with Passion,'} <br />
            <span className="italic" style={{ color: 'var(--sf-primary, #944552)' }}>
              {aboutConfig.highlightedHeading || 'Crafted for Joy'}
            </span>
          </h1>

          <p className="text-base leading-relaxed" style={{ color: 'var(--sf-body, #534344)' }}>
            {leadParagraph}
          </p>

          <p className="text-sm leading-relaxed" style={{ color: 'var(--sf-body, #534344)' }}>
            {aboutConfig.bodyParagraph}
          </p>

          <div className="pt-2 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={onOpenBespoke}
              className="inline-flex items-center gap-2 sf-btn-primary font-bold text-sm px-7 py-3.5 shadow-md transition-transform hover:scale-[1.02] cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#ffe088]" />
              <span>Design Your Dream Cake</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <div className="rounded-3xl overflow-hidden shadow-lg border-2 border-white aspect-[3/4]">
            <SafeImage
              src={aboutConfig.imageLeft}
              alt="Artisan cake piping"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="pt-8">
            <div className="rounded-3xl overflow-hidden shadow-lg border-2 border-white aspect-[3/4]">
              <SafeImage
                src={aboutConfig.imageRight}
                alt="Floral wedding tier"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Pillars */}
      <div className="sf-card p-8 sm:p-12 border">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#944552]">Our Commitment</span>
          <h3 className="sf-heading text-3xl text-[#2b1613]">The {storeConfig?.storeName || 'IstyCakes'} Promise</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {(aboutConfig.pillars || DEFAULT_HOMEPAGE_CONFIG.about.pillars).map((pil, idx) => {
            const IconComp = PILLAR_ICONS[pil.icon] || Award;
            return (
              <div key={idx} className="text-center space-y-3">
                <div className="w-14 h-14 bg-[#fdf2f4] rounded-2xl flex items-center justify-center mx-auto text-[#944552]">
                  <IconComp className="w-7 h-7" />
                </div>
                <h4 className="sf-heading text-xl text-[#2b1613]">{pil.title}</h4>
                <p className="text-xs text-[#534344] leading-relaxed">{pil.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Celebrations */}
      <div className="space-y-6">
        <h3 className="sf-heading text-3xl text-center" style={{ color: 'var(--sf-heading, #2b1613)' }}>
          Celebrations We Cater
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(aboutConfig.services || DEFAULT_HOMEPAGE_CONFIG.about.services).map((srv, idx) => (
            <div key={idx} className="bg-[#FFF8F7] p-6 rounded-2xl border border-[#ffd9dd] space-y-2">
              <h4 className="sf-heading text-lg text-[#944552]">{srv.title}</h4>
              <p className="text-xs text-[#534344] leading-relaxed">{srv.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
