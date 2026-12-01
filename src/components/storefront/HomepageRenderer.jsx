import React from 'react';
import { DEFAULT_HOMEPAGE_CONFIG } from '../../config/layoutConfig.js';
import { AboutSection } from './AboutSection.jsx';
import { BespokeBanner } from './BespokeBanner.jsx';
import { CakesCatalog } from './CakesCatalog.jsx';
import { CustomerReviews } from './CustomerReviews.jsx';
import { HeroSection } from './HeroSection.jsx';
import { InstagramGallery } from './InstagramGallery.jsx';
import { PromoBannerSection } from './PromoBannerSection.jsx';
import { WhyChooseUs } from './WhyChooseUs.jsx';

/**
 * Renders homepage sections dynamically based on Firestore `homepage` configuration.
 * Used on the public `/` storefront and inside the Admin Live Preview frames.
 */
export function HomepageRenderer({
  homepageConfig = DEFAULT_HOMEPAGE_CONFIG,
  storeConfig,
  theme,
  products,
  categories,
  reviews,
  gallery,
  currency,
  favorites,
  onToggleFavorite,
  onAddToCart,
  onQuickCustomize,
  onNavigateTab,
  onShowToast,
}) {
  const sections = homepageConfig?.sections || DEFAULT_HOMEPAGE_CONFIG.sections;

  return (
    <div>
      {sections
        .filter((sec) => sec.visible !== false)
        .map((sec) => {
          switch (sec.type) {
            case 'hero':
              return (
                <HeroSection
                  key={sec.id}
                  heroConfig={homepageConfig.hero}
                  storeConfig={storeConfig}
                  theme={theme}
                  onNavigateTab={onNavigateTab}
                />
              );
            case 'why-choose-us':
              return <WhyChooseUs key={sec.id} config={homepageConfig.whyChooseUs} />;
            case 'featured-catalog':
              return (
                <CakesCatalog
                  key={sec.id}
                  cakes={products}
                  categories={categories}
                  currency={currency}
                  storeConfig={storeConfig}
                  theme={theme}
                  onAddToCart={onAddToCart}
                  onQuickCustomize={onQuickCustomize}
                  favorites={favorites}
                  onToggleFavorite={onToggleFavorite}
                />
              );
            case 'bespoke-banner':
              return (
                <BespokeBanner
                  key={sec.id}
                  bannerConfig={homepageConfig.bespokeBanner}
                  onStartCustomizing={() => onNavigateTab?.('bespoke')}
                />
              );
            case 'promo-banner':
              return (
                <PromoBannerSection
                  key={sec.id}
                  promoConfig={sec.customConfig || homepageConfig.promoBanner}
                  onNavigateTab={onNavigateTab}
                />
              );
            case 'about-preview':
              return (
                <AboutSection
                  key={sec.id}
                  aboutConfig={homepageConfig.about}
                  storeConfig={storeConfig}
                  onOpenBespoke={() => onNavigateTab?.('bespoke')}
                />
              );
            case 'reviews':
              return (
                <CustomerReviews
                  key={sec.id}
                  testimonials={reviews}
                  storeConfig={storeConfig}
                  onShowToast={onShowToast}
                />
              );
            case 'gallery':
              return (
                <InstagramGallery
                  key={sec.id}
                  galleryItems={gallery}
                  storeConfig={storeConfig}
                />
              );
            default:
              return null;
          }
        })}
    </div>
  );
}
