/**
 * Storefront Theme & Layout Presets Configuration
 * -----------------------------------------------------------------------------
 * Defines default brand colors, typography, component styling, and 5 distinct
 * layout presets that alter structural composition as well as visual styling.
 */

export const FONT_OPTIONS = [
  { id: 'DM Serif Display', label: 'DM Serif Display (Signature Serif)', stack: '"DM Serif Display", Georgia, serif', kind: 'serif' },
  { id: 'Playfair Display', label: 'Playfair Display (Editorial Luxury)', stack: '"Playfair Display", Georgia, serif', kind: 'serif' },
  { id: 'Cormorant Garamond', label: 'Cormorant Garamond (Haute Couture)', stack: '"Cormorant Garamond", Georgia, serif', kind: 'serif' },
  { id: 'Fraunces', label: 'Fraunces (Warm Artisanal)', stack: '"Fraunces", Georgia, serif', kind: 'serif' },
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Modern Clean)', stack: '"Plus Jakarta Sans", system-ui, sans-serif', kind: 'sans' },
  { id: 'Outfit', label: 'Outfit (Geometric Boutique)', stack: '"Outfit", system-ui, sans-serif', kind: 'sans' },
  { id: 'DM Sans', label: 'DM Sans (Crisp Minimal)', stack: '"DM Sans", system-ui, sans-serif', kind: 'sans' },
  { id: 'Lora', label: 'Lora (Classic Bakery Prose)', stack: '"Lora", Georgia, serif', kind: 'serif' },
];

export const DEFAULT_THEME_CONFIG = {
  presetId: 'modern-boutique',
  colors: {
    primary: '#944552',
    primaryHover: '#7a2e3b',
    secondary: '#d97d8a',
    accent: '#D4AF37',
    background: '#FDF4F5',
    surface: '#FFFFFF',
    surfaceAlt: '#FFF8F7',
    heading: '#2b1613',
    bodyText: '#534344',
    mutedText: '#79545c',
    buttonBg: '#944552',
    buttonText: '#FFFFFF',
    buttonHover: '#7a2e3b',
    border: '#ffd9dd',
    gradientStart: '#FFF8F7',
    gradientEnd: '#ffd9dd',
  },
  typography: {
    headingFont: 'DM Serif Display',
    bodyFont: 'Plus Jakarta Sans',
    headingSizeScale: 1,
    bodyFontSize: 15,
    headingWeight: 400,
    bodyWeight: 400,
    lineHeight: 1.6,
    letterSpacing: '0em',
  },
  components: {
    buttonShape: 'pill', // 'pill' | 'rounded' | 'square'
    buttonSize: 'md', // 'sm' | 'md' | 'lg'
    borderRadius: 16,
    cardRadius: 20,
    cardShadow: 'soft', // 'none' | 'soft' | 'elevated'
    imageAspectRatio: '4/3', // '4/3' | '1/1' | '3/4' | '16/10'
    sectionSpacing: 'comfortable', // 'compact' | 'comfortable' | 'airy'
    containerWidth: '1280px', // '1120px' | '1280px' | '1440px'
    productCardLayout: 'classic', // 'classic' | 'editorial' | 'minimal' | 'overlay'
    navStyle: 'split-pill', // 'split-pill' | 'centered-editorial' | 'minimal-bar' | 'dark-patisserie'
    gridColumns: 4, // 2 | 3 | 4
  },
  customCss: '',
};

export const LAYOUT_PRESETS = [
  {
    id: 'modern-boutique',
    name: 'Modern Boutique Bakery',
    description: 'Signature IstyCakes aesthetic: split campaign hero, warm blush surfaces, 4-column rounded product cards, and soft shadows.',
    badge: 'IstyCakes Signature',
    theme: {
      ...DEFAULT_THEME_CONFIG,
      presetId: 'modern-boutique',
    },
  },
  {
    id: 'minimal-luxury',
    name: 'Minimal Luxury',
    description: 'Centered editorial hero, generous breathing room, crisp ivory canvas, hairline borders, 3-column gallery product grid, and clean centered nav.',
    badge: 'Editorial',
    theme: {
      presetId: 'minimal-luxury',
      colors: {
        primary: '#1E1B18',
        primaryHover: '#36302B',
        secondary: '#A67C52',
        accent: '#C5A059',
        background: '#FAF8F5',
        surface: '#FFFFFF',
        surfaceAlt: '#F4F0EA',
        heading: '#181512',
        bodyText: '#4A443F',
        mutedText: '#7D746B',
        buttonBg: '#1E1B18',
        buttonText: '#FFFFFF',
        buttonHover: '#36302B',
        border: '#E6DFD5',
        gradientStart: '#FAF8F5',
        gradientEnd: '#EDE6DA',
      },
      typography: {
        headingFont: 'Cormorant Garamond',
        bodyFont: 'DM Sans',
        headingSizeScale: 1.08,
        bodyFontSize: 15,
        headingWeight: 600,
        bodyWeight: 400,
        lineHeight: 1.65,
        letterSpacing: '0.01em',
      },
      components: {
        buttonShape: 'square',
        buttonSize: 'md',
        borderRadius: 4,
        cardRadius: 6,
        cardShadow: 'none',
        imageAspectRatio: '3/4',
        sectionSpacing: 'airy',
        containerWidth: '1120px',
        productCardLayout: 'editorial',
        navStyle: 'centered-editorial',
        gridColumns: 3,
      },
      customCss: '',
    },
  },
  {
    id: 'playful-colorful',
    name: 'Playful & Colourful',
    description: 'Energetic berry & pistachio celebration palette, bold rounded corners, expressive asymmetric hero mosaic, and vibrant action buttons.',
    badge: 'Vibrant',
    theme: {
      presetId: 'playful-colorful',
      colors: {
        primary: '#C83E6B',
        primaryHover: '#A32D54',
        secondary: '#F4978E',
        accent: '#E09F3E',
        background: '#FFF9F2',
        surface: '#FFFFFF',
        surfaceAlt: '#FFF0F3',
        heading: '#2D142C',
        bodyText: '#51344D',
        mutedText: '#85607E',
        buttonBg: '#C83E6B',
        buttonText: '#FFFFFF',
        buttonHover: '#A32D54',
        border: '#F7CAD0',
        gradientStart: '#FFF9F2',
        gradientEnd: '#FFE5EC',
      },
      typography: {
        headingFont: 'Fraunces',
        bodyFont: 'Outfit',
        headingSizeScale: 1.04,
        bodyFontSize: 15,
        headingWeight: 700,
        bodyWeight: 400,
        lineHeight: 1.55,
        letterSpacing: '-0.01em',
      },
      components: {
        buttonShape: 'pill',
        buttonSize: 'lg',
        borderRadius: 24,
        cardRadius: 28,
        cardShadow: 'elevated',
        imageAspectRatio: '1/1',
        sectionSpacing: 'comfortable',
        containerWidth: '1280px',
        productCardLayout: 'overlay',
        navStyle: 'split-pill',
        gridColumns: 4,
      },
      customCss: '',
    },
  },
  {
    id: 'soft-elegant',
    name: 'Soft & Elegant',
    description: 'Romantic sage & dusty rose palette, delicate framed hero, refined serif typography, and calm 3-column showcase cards.',
    badge: 'Romantic',
    theme: {
      presetId: 'soft-elegant',
      colors: {
        primary: '#7D4F50',
        primaryHover: '#633C3D',
        secondary: '#B5838D',
        accent: '#C9ADA7',
        background: '#F9F5F3',
        surface: '#FFFFFF',
        surfaceAlt: '#F3ECE9',
        heading: '#352627',
        bodyText: '#5E4B4C',
        mutedText: '#8C7576',
        buttonBg: '#7D4F50',
        buttonText: '#FFFFFF',
        buttonHover: '#633C3D',
        border: '#E5D8D5',
        gradientStart: '#F9F5F3',
        gradientEnd: '#EFE4E1',
      },
      typography: {
        headingFont: 'Playfair Display',
        bodyFont: 'Plus Jakarta Sans',
        headingSizeScale: 1.02,
        bodyFontSize: 15,
        headingWeight: 600,
        bodyWeight: 400,
        lineHeight: 1.65,
        letterSpacing: '0em',
      },
      components: {
        buttonShape: 'rounded',
        buttonSize: 'md',
        borderRadius: 12,
        cardRadius: 16,
        cardShadow: 'soft',
        imageAspectRatio: '4/3',
        sectionSpacing: 'airy',
        containerWidth: '1280px',
        productCardLayout: 'minimal',
        navStyle: 'minimal-bar',
        gridColumns: 3,
      },
      customCss: '',
    },
  },
  {
    id: 'premium-patisserie',
    name: 'Premium Patisserie',
    description: 'Deep cocoa & champagne gold patisserie aesthetic with dark header framing, wide cinematic hero, and crisp rectangular cards.',
    badge: 'Haute Patisserie',
    theme: {
      presetId: 'premium-patisserie',
      colors: {
        primary: '#6B2D38',
        primaryHover: '#501F28',
        secondary: '#9E6240',
        accent: '#D4AF37',
        background: '#F7F3EE',
        surface: '#FFFFFF',
        surfaceAlt: '#EFE8DF',
        heading: '#221512',
        bodyText: '#4B3A35',
        mutedText: '#78625B',
        buttonBg: '#221512',
        buttonText: '#FFFFFF',
        buttonHover: '#6B2D38',
        border: '#DFD4C8',
        gradientStart: '#221512',
        gradientEnd: '#3E2520',
      },
      typography: {
        headingFont: 'Playfair Display',
        bodyFont: 'Lora',
        headingSizeScale: 1.05,
        bodyFontSize: 15,
        headingWeight: 700,
        bodyWeight: 400,
        lineHeight: 1.65,
        letterSpacing: '0em',
      },
      components: {
        buttonShape: 'rounded',
        buttonSize: 'md',
        borderRadius: 8,
        cardRadius: 10,
        cardShadow: 'soft',
        imageAspectRatio: '16/10',
        sectionSpacing: 'comfortable',
        containerWidth: '1440px',
        productCardLayout: 'editorial',
        navStyle: 'dark-patisserie',
        gridColumns: 3,
      },
      customCss: '',
    },
  },
];

/**
 * Sanitizes and scopes custom storefront CSS so it can never execute scripts,
 * load external stylesheets, or affect the administrative dashboard UI.
 */
export function sanitizeCustomCss(rawCss) {
  if (!rawCss || typeof rawCss !== 'string') return '';
  let cleaned = rawCss
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@import[^;]*;?/gi, '')
    .replace(/@charset[^;]*;?/gi, '')
    .replace(/expression\s*\([^)]*\)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/behavior\s*:[^;]*;?/gi, '')
    .replace(/-moz-binding\s*:[^;]*;?/gi, '')
    .replace(/url\s*\(\s*(['"]?)\s*(?!https:\/\/|\/src\/assets\/)[^)]*\)/gi, 'none');

  // Trim excessive payload
  cleaned = cleaned.slice(0, 8000);

  // Prefix plain rules with .storefront-scope so admin styles stay isolated
  return cleaned
    .split('}')
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return '';
      const braceIdx = trimmed.indexOf('{');
      if (braceIdx === -1) return '';
      const selectorPart = trimmed.slice(0, braceIdx).trim();
      const bodyPart = trimmed.slice(braceIdx + 1).trim();
      if (!selectorPart || !bodyPart) return '';
      if (selectorPart.startsWith('@')) {
        return `${selectorPart} { ${bodyPart} }`;
      }
      const scopedSelectors = selectorPart
        .split(',')
        .map((sel) => {
          const s = sel.trim();
          if (!s) return '';
          if (s.startsWith('.storefront-scope')) return s;
          if (s === 'body' || s === 'html' || s === ':root') return '.storefront-scope';
          return `.storefront-scope ${s}`;
        })
        .filter(Boolean)
        .join(', ');
      return `${scopedSelectors} { ${bodyPart} }`;
    })
    .filter(Boolean)
    .join('\n');
}
