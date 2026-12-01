import React from 'react';
import { Cake, HeartHandshake, Palette, Sparkles, Truck, Award, ShieldCheck, Clock } from 'lucide-react';
import { DEFAULT_HOMEPAGE_CONFIG } from '../../config/layoutConfig.js';

const ICON_MAP = {
  Cake,
  Palette,
  Truck,
  HeartHandshake,
  Sparkles,
  Award,
  ShieldCheck,
  Clock,
};

export function WhyChooseUs({ config = DEFAULT_HOMEPAGE_CONFIG.whyChooseUs }) {
  if (config?.visible === false) return null;

  const items = config?.items || DEFAULT_HOMEPAGE_CONFIG.whyChooseUs.items;

  return (
    <section
      className="py-14 border-y"
      style={{
        backgroundColor: 'var(--sf-surface-alt, #FFF8F7)',
        borderColor: 'var(--sf-border, #ffd9dd)',
      }}
    >
      <div
        className="mx-auto px-4 sm:px-6 lg:px-8"
        style={{ maxWidth: 'var(--sf-container-max, 1280px)' }}
      >
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--sf-primary, #944552)' }}>
            {config.eyebrow || 'Why Choose Us'}
          </span>
          <h2 className="sf-heading text-2xl sm:text-3xl mt-1" style={{ color: 'var(--sf-heading, #2b1613)' }}>
            {config.heading || 'Crafted for'}{' '}
            <span style={{ color: 'var(--sf-primary, #944552)' }}>
              {config.highlightedHeading || 'Perfection'}
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((feat, index) => {
            const IconComp = ICON_MAP[feat.icon] || Cake;
            return (
              <div
                key={feat.id || index}
                className="sf-card p-6 border transition-all duration-300 hover:-translate-y-1 flex flex-col items-center text-center space-y-3"
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner"
                  style={{ backgroundColor: 'var(--sf-surface-alt, #fdf2f4)', color: 'var(--sf-primary, #944552)' }}
                >
                  <IconComp className="w-6 h-6" />
                </div>
                <h3 className="sf-heading text-lg" style={{ color: 'var(--sf-heading, #2b1613)' }}>
                  {feat.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--sf-body, #534344)' }}>
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
