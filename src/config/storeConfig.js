/**
 * Central Business Configuration
 * -----------------------------------------------------------------------------
 * Single source of truth for default business identity, contact channels,
 * currency rules, SEO defaults, and Cloudinary upload defaults.
 *
 * Precedence:
 *   1. Saved Firestore overrides in `business/default` (managed via /admin)
 *   2. Values defined here in `DEFAULT_STORE_CONFIG`
 *
 * Changing `storeName` here automatically updates Navbar, Hero, Footer,
 * About, Browser Title, SEO metadata, Dashboard branding, and WhatsApp receipts
 * unless explicitly overridden in Firestore Business Settings.
 */

export const STORE_ID = 'istycakes-lagos-001';

export const DEFAULT_STORE_CONFIG = {
  storeId: STORE_ID,
  storeName: 'IstyCakes',
  storeSuffix: '& Surprises',
  tagline: "Life's Sweetest Moments Deserve the Perfect Cake",
  whatsappNumber: '2348012345678',
  phone: '0801 234 5678',
  internationalPhone: '+234 801 234 5678',
  email: 'hello@istycakes.com',
  address: 'Lekki Phase 1, Lagos, Nigeria',
  instagram: '@istycakes_surprises',
  instagramUrl: 'https://instagram.com/istycakes_surprises',
  timezone: 'Africa/Lagos',
  defaultCurrency: 'NGN',
  currencies: {
    NGN: { code: 'NGN', symbol: '₦', label: 'Nigerian Naira', enabled: true, rateFromNGN: 1 },
    GBP: { code: 'GBP', symbol: '£', label: 'British Pound', enabled: true, rateFromNGN: 0.0005 },
    USD: { code: 'USD', symbol: '$', label: 'US Dollar', enabled: true, rateFromNGN: 0.00065 },
  },
  logoUrl: '',
  faviconUrl: '',
  openingHours: {
    weekdays: 'Mon – Fri: 8:00 AM – 6:30 PM',
    saturday: 'Saturday: 9:00 AM – 6:00 PM',
    sunday: 'Sunday: Pre-booked Pickups & Deliveries Only',
    holidays: 'Holiday slots book out early — reserve 72h ahead',
  },
  whatsappGreeting:
    "Hello {storeName}! I'm visiting your website and would like to inquire about ordering a cake for an upcoming celebration.",
  seo: {
    titleTemplate: '{storeName} {storeSuffix} — Artisanal Celebration Cakes',
    metaDescription:
      'Handcrafted artisanal cakes, bespoke cake builder, and luxury dessert centerpieces baked fresh to order in Lagos.',
    keywords: 'bespoke cakes, celebration cakes, wedding cakes Lagos, birthday cakes, cupcakes, patisserie',
    ogImage: '/src/assets/images/hero_signature_cake_1795858886209.jpg',
  },
  cloudinary: {
    cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '',
    uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '',
    folder: 'istycakes',
  },
  moderation: {
    autoApproveReviews: false,
  },
  orderPrefix: 'IC',
  ownerEmail: 'abdulsalamjamiu10@gmail.com',
};

export function getFullStoreTitle(config) {
  const name = config?.storeName || DEFAULT_STORE_CONFIG.storeName;
  const suffix = config?.storeSuffix ? ` ${config.storeSuffix}` : '';
  return `${name}${suffix}`.trim();
}
