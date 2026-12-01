import React, { useMemo } from 'react';
import { DEFAULT_THEME_CONFIG, FONT_OPTIONS, sanitizeCustomCss } from '../../config/themeConfig.js';

function getFontStack(fontId) {
  const match = FONT_OPTIONS.find((f) => f.id === fontId);
  return match?.stack || `"${fontId}", serif`;
}

export function StorefrontThemeProvider({ theme = DEFAULT_THEME_CONFIG, children }) {
  const colors = { ...DEFAULT_THEME_CONFIG.colors, ...(theme?.colors || {}) };
  const typography = { ...DEFAULT_THEME_CONFIG.typography, ...(theme?.typography || {}) };
  const components = { ...DEFAULT_THEME_CONFIG.components, ...(theme?.components || {}) };

  const scopedCustomCss = useMemo(() => sanitizeCustomCss(theme?.customCss || ''), [theme?.customCss]);

  const buttonRadiusPx =
    components.buttonShape === 'pill'
      ? '9999px'
      : components.buttonShape === 'square'
      ? '4px'
      : `${Math.max(4, Number(components.borderRadius || 12))}px`;

  const cardShadowVal =
    components.cardShadow === 'none'
      ? 'none'
      : components.cardShadow === 'elevated'
      ? '0 20px 40px -10px rgba(43, 22, 19, 0.12)'
      : '0 10px 25px -5px rgba(43, 22, 19, 0.05)';

  const cssVars = {
    '--sf-primary': colors.primary,
    '--sf-primary-hover': colors.primaryHover,
    '--sf-secondary': colors.secondary,
    '--sf-accent': colors.accent,
    '--sf-bg': colors.background,
    '--sf-surface': colors.surface,
    '--sf-surface-alt': colors.surfaceAlt,
    '--sf-heading': colors.heading,
    '--sf-body': colors.bodyText,
    '--sf-muted': colors.mutedText,
    '--sf-btn-bg': colors.buttonBg,
    '--sf-btn-text': colors.buttonText,
    '--sf-btn-hover': colors.buttonHover,
    '--sf-border': colors.border,
    '--sf-grad-start': colors.gradientStart,
    '--sf-grad-end': colors.gradientEnd,
    '--sf-font-heading': getFontStack(typography.headingFont),
    '--sf-font-body': getFontStack(typography.bodyFont),
    '--sf-heading-scale': String(typography.headingSizeScale || 1),
    '--sf-body-size': `${typography.bodyFontSize || 15}px`,
    '--sf-heading-weight': String(typography.headingWeight || 400),
    '--sf-body-weight': String(typography.bodyWeight || 400),
    '--sf-line-height': String(typography.lineHeight || 1.6),
    '--sf-letter-spacing': typography.letterSpacing || '0em',
    '--sf-btn-radius': buttonRadiusPx,
    '--sf-radius': `${Number(components.borderRadius ?? 16)}px`,
    '--sf-card-radius': `${Number(components.cardRadius ?? 20)}px`,
    '--sf-card-shadow': cardShadowVal,
    '--sf-container-max': components.containerWidth || '1280px',
    fontFamily: getFontStack(typography.bodyFont),
    fontSize: `${typography.bodyFontSize || 15}px`,
    lineHeight: typography.lineHeight || 1.6,
    letterSpacing: typography.letterSpacing || '0em',
    backgroundColor: colors.background,
    color: colors.bodyText,
  };

  return (
    <div
      className="storefront-scope min-h-screen flex flex-col"
      data-preset={theme?.presetId || 'modern-boutique'}
      style={cssVars}
    >
      {scopedCustomCss && <style dangerouslySetInnerHTML={{ __html: scopedCustomCss }} />}
      {children}
    </div>
  );
}
