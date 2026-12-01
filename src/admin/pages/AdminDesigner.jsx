import React, { useEffect, useState } from 'react';
import {
  Check,
  Monitor,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  UploadCloud,
} from 'lucide-react';
import { StorefrontThemeProvider } from '../../components/shared/StorefrontThemeProvider.jsx';
import { HomepageRenderer } from '../../components/storefront/HomepageRenderer.jsx';
import { Navbar } from '../../components/storefront/Navbar.jsx';
import { DEFAULT_THEME_CONFIG, FONT_OPTIONS, LAYOUT_PRESETS } from '../../config/themeConfig.js';
import {
  publishTheme,
  resetThemeToDefaults,
  restorePreviousTheme,
  saveThemeDraft,
} from '../../services/storeSettingsService.js';
import { ConfirmModal, SectionHeader } from '../components/AdminUi.jsx';

const COLOR_FIELDS = [
  ['primary', 'Primary Brand'],
  ['primaryHover', 'Primary Hover'],
  ['secondary', 'Secondary Accent'],
  ['accent', 'Gold / Highlight'],
  ['background', 'Page Background'],
  ['surface', 'Card Surface'],
  ['surfaceAlt', 'Soft Surface Alt'],
  ['heading', 'Heading Ink'],
  ['bodyText', 'Body Ink'],
  ['mutedText', 'Muted Ink'],
  ['buttonBg', 'Button Background'],
  ['buttonText', 'Button Text'],
  ['buttonHover', 'Button Hover'],
  ['border', 'Border / Divider'],
  ['gradientStart', 'Gradient Start'],
  ['gradientEnd', 'Gradient End'],
];

export function AdminDesigner({
  themeDoc,
  activeTheme,
  activeHomepage,
  storeConfig,
  products,
  categories,
  reviews,
  gallery,
  currency,
  onShowToast,
}) {
  const [draft, setDraft] = useState(() => themeDoc?.draft || activeTheme || DEFAULT_THEME_CONFIG);
  const [controlTab, setControlTab] = useState('presets');
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDraft(themeDoc?.draft || activeTheme || DEFAULT_THEME_CONFIG);
  }, [themeDoc, activeTheme]);

  const updateColor = (key, val) => {
    setDraft((prev) => ({
      ...prev,
      colors: { ...(prev.colors || {}), [key]: val },
    }));
  };

  const updateTypography = (key, val) => {
    setDraft((prev) => ({
      ...prev,
      typography: { ...(prev.typography || {}), [key]: val },
    }));
  };

  const updateComponent = (key, val) => {
    setDraft((prev) => ({
      ...prev,
      components: { ...(prev.components || {}), [key]: val },
    }));
  };

  const applyPreset = (preset) => {
    setDraft(JSON.parse(JSON.stringify(preset.theme)));
    onShowToast?.(`Applied "${preset.name}" preset to live draft preview.`);
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await saveThemeDraft(draft, themeDoc);
      onShowToast?.('Theme draft saved (not yet published to live shoppers).');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save theme draft.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      await publishTheme(draft, themeDoc?.published || activeTheme);
      onShowToast?.('Storefront design published live!');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to publish theme.');
    } finally {
      setSaving(false);
    }
  };

  const handleRestorePrevious = async () => {
    setSaving(true);
    try {
      await restorePreviousTheme(themeDoc);
      onShowToast?.('Restored previous published theme.');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to restore previous theme.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = async () => {
    setSaving(true);
    try {
      await resetThemeToDefaults(themeDoc?.published || activeTheme);
      setDraft(DEFAULT_THEME_CONFIG);
      setConfirmReset(false);
      onShowToast?.('Storefront design reset to IstyCakes default theme.');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to reset theme.');
    } finally {
      setSaving(false);
    }
  };

  const previewWidthClass =
    previewDevice === 'mobile'
      ? 'w-[390px] mx-auto border-[6px] border-slate-900 rounded-[2rem]'
      : previewDevice === 'tablet'
      ? 'w-[768px] mx-auto border-[6px] border-slate-800 rounded-2xl'
      : 'w-full border border-slate-200 rounded-2xl';

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Storefront Appearance & Layout Designer"
        subtitle="Customize structural presets, 16 brand colors, Google fonts, component geometry, and scoped CSS with real-time device previews."
        actions={
          <>
            <button
              type="button"
              onClick={handleRestorePrevious}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Previous
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              disabled={saving}
              className="px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-900"
            >
              Reset Design
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800"
            >
              <Save className="w-3.5 h-3.5" />
              Save Draft
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold"
            >
              <UploadCloud className="w-4 h-4" />
              {saving ? 'Publishing...' : 'Publish Live'}
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden text-xs">
          <div className="flex border-b border-slate-200 overflow-x-auto bg-slate-50">
            {[
              ['presets', 'Presets'],
              ['colors', 'Colors'],
              ['typography', 'Typography'],
              ['components', 'Components'],
              ['css', 'Custom CSS'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setControlTab(id)}
                className={`px-3.5 py-3 font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  controlTab === id
                    ? 'border-[#944552] text-[#944552] bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-4 max-h-[680px] overflow-y-auto space-y-4">
            {controlTab === 'presets' && (
              <div className="space-y-3">
                <p className="text-slate-500">
                  Selecting a preset updates colors, typography, hero composition, navigation style, and card layout together.
                </p>
                {LAYOUT_PRESETS.map((preset) => {
                  const isSelected = draft.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`w-full text-left p-4 rounded-xl border transition-all ${
                        isSelected
                          ? 'border-[#944552] bg-rose-50/40 ring-1 ring-[#944552]'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#944552]" />
                          {preset.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {isSelected ? <span className="inline-flex items-center gap-0.5 text-[#944552]"><Check className="w-3 h-3" /> Active</span> : preset.badge}
                        </span>
                      </div>
                      <p className="text-slate-500 mt-1 leading-relaxed">{preset.description}</p>
                      <div className="flex items-center gap-1.5 mt-2.5">
                        {[
                          preset.theme.colors.primary,
                          preset.theme.colors.secondary,
                          preset.theme.colors.accent,
                          preset.theme.colors.background,
                          preset.theme.colors.heading,
                        ].map((hex, i) => (
                          <span
                            key={i}
                            className="w-5 h-5 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {controlTab === 'colors' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {COLOR_FIELDS.map(([key, label]) => {
                  const val = draft.colors?.[key] || '#000000';
                  return (
                    <div key={key} className="p-2.5 rounded-xl border border-slate-200 space-y-1.5">
                      <label className="block font-semibold text-slate-700">{label}</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={val}
                          onChange={(e) => updateColor(key, e.target.value)}
                          className="w-8 h-8 rounded border border-slate-200 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => updateColor(key, e.target.value)}
                          className="flex-1 px-2 py-1 border border-slate-200 rounded-lg font-mono text-[11px]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {controlTab === 'typography' && (
              <div className="space-y-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Heading Font Family</label>
                  <select
                    value={draft.typography?.headingFont || 'DM Serif Display'}
                    onChange={(e) => updateTypography('headingFont', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>{f.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Body Font Family</label>
                  <select
                    value={draft.typography?.bodyFont || 'Plus Jakarta Sans'}
                    onChange={(e) => updateTypography('bodyFont', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>{f.label}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Heading Scale ({draft.typography?.headingSizeScale || 1}x)
                    </label>
                    <input
                      type="range"
                      min="0.85"
                      max="1.2"
                      step="0.02"
                      value={draft.typography?.headingSizeScale || 1}
                      onChange={(e) => updateTypography('headingSizeScale', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Body Font Size ({draft.typography?.bodyFontSize || 15}px)
                    </label>
                    <input
                      type="range"
                      min="13"
                      max="18"
                      step="1"
                      value={draft.typography?.bodyFontSize || 15}
                      onChange={(e) => updateTypography('bodyFontSize', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Heading Weight</label>
                    <select
                      value={draft.typography?.headingWeight || 400}
                      onChange={(e) => updateTypography('headingWeight', Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                    >
                      {[400, 500, 600, 700].map((w) => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Line Height</label>
                    <select
                      value={draft.typography?.lineHeight || 1.6}
                      onChange={(e) => updateTypography('lineHeight', Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                    >
                      {[1.4, 1.5, 1.6, 1.75].map((lh) => (
                        <option key={lh} value={lh}>{lh}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {controlTab === 'components' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Navbar Layout</label>
                    <select
                      value={draft.components?.navStyle || 'split-pill'}
                      onChange={(e) => updateComponent('navStyle', e.target.value)}
                      className="w-full px-2.5 py-2 border border-slate-200 rounded-xl bg-white"
                    >
                      <option value="split-pill">Split Pill Boutique</option>
                      <option value="centered-editorial">Centered Editorial</option>
                      <option value="minimal-bar">Minimal Clean Bar</option>
                      <option value="dark-patisserie">Dark Patisserie</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Product Card Layout</label>
                    <select
                      value={draft.components?.productCardLayout || 'classic'}
                      onChange={(e) => updateComponent('productCardLayout', e.target.value)}
                      className="w-full px-2.5 py-2 border border-slate-200 rounded-xl bg-white"
                    >
                      <option value="classic">Classic Bakery Card</option>
                      <option value="editorial">Editorial Gallery</option>
                      <option value="minimal">Soft Minimal</option>
                      <option value="overlay">Playful Overlay</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Catalog Columns</label>
                    <select
                      value={draft.components?.gridColumns || 4}
                      onChange={(e) => updateComponent('gridColumns', Number(e.target.value))}
                      className="w-full px-2.5 py-2 border border-slate-200 rounded-xl bg-white"
                    >
                      <option value={2}>2 Columns</option>
                      <option value={3}>3 Columns</option>
                      <option value={4}>4 Columns</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Button Shape</label>
                    <select
                      value={draft.components?.buttonShape || 'pill'}
                      onChange={(e) => updateComponent('buttonShape', e.target.value)}
                      className="w-full px-2.5 py-2 border border-slate-200 rounded-xl bg-white"
                    >
                      <option value="pill">Full Pill</option>
                      <option value="rounded">Soft Rounded</option>
                      <option value="square">Crisp Square</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Image Aspect Ratio</label>
                    <select
                      value={draft.components?.imageAspectRatio || '4/3'}
                      onChange={(e) => updateComponent('imageAspectRatio', e.target.value)}
                      className="w-full px-2.5 py-2 border border-slate-200 rounded-xl bg-white"
                    >
                      <option value="4/3">4:3 Classic</option>
                      <option value="1/1">1:1 Square</option>
                      <option value="3/4">3:4 Portrait</option>
                      <option value="16/10">16:10 Wide</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Card Shadow</label>
                    <select
                      value={draft.components?.cardShadow || 'soft'}
                      onChange={(e) => updateComponent('cardShadow', e.target.value)}
                      className="w-full px-2.5 py-2 border border-slate-200 rounded-xl bg-white"
                    >
                      <option value="none">Flat / Hairline</option>
                      <option value="soft">Soft Boutique</option>
                      <option value="elevated">Elevated</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Container Width</label>
                    <select
                      value={draft.components?.containerWidth || '1280px'}
                      onChange={(e) => updateComponent('containerWidth', e.target.value)}
                      className="w-full px-2.5 py-2 border border-slate-200 rounded-xl bg-white"
                    >
                      <option value="1120px">1120px Focused</option>
                      <option value="1280px">1280px Standard</option>
                      <option value="1440px">1440px Wide</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Card Radius ({draft.components?.cardRadius ?? 20}px)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="32"
                      value={draft.components?.cardRadius ?? 20}
                      onChange={(e) => updateComponent('cardRadius', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            )}

            {controlTab === 'css' && (
              <div className="space-y-2">
                <p className="text-slate-500">
                  Custom CSS is sanitized and automatically scoped inside <code>.storefront-scope</code> so it cannot disrupt the Admin Dashboard.
                </p>
                <textarea
                  rows={12}
                  value={draft.customCss || ''}
                  onChange={(e) => setDraft({ ...draft, customCss: e.target.value })}
                  placeholder={`.sf-heading {\n  letter-spacing: -0.02em;\n}`}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-[11px] bg-slate-950 text-emerald-300"
                />
              </div>
            )}
          </div>
        </div>

        {/* Live Responsive Preview Frame */}
        <div className="xl:col-span-7 space-y-3">
          <div className="bg-white rounded-2xl border border-slate-200 px-4 py-2.5 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">Live Draft Storefront Preview</span>
            <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {[
                ['desktop', Monitor, 'Desktop'],
                ['tablet', Tablet, 'Tablet'],
                ['mobile', Smartphone, 'Mobile'],
              ].map(([id, Icon, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPreviewDevice(id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${
                    previewDevice === id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-200/70 rounded-2xl p-3 overflow-x-auto">
            <div className={`${previewWidthClass} overflow-hidden shadow-xl bg-white transition-all duration-300`}>
              <div className="max-h-[650px] overflow-y-auto">
                <StorefrontThemeProvider theme={draft}>
                  <Navbar
                    activeTab="home"
                    onNavigateTab={() => {}}
                    storeConfig={storeConfig}
                    theme={draft}
                    cartCount={2}
                    currency={currency}
                    setCurrency={() => {}}
                    favoriteCount={1}
                    onOpenFavorites={() => {}}
                  />
                  <HomepageRenderer
                    homepageConfig={activeHomepage}
                    storeConfig={storeConfig}
                    theme={draft}
                    products={products}
                    categories={categories}
                    reviews={reviews}
                    gallery={gallery}
                    currency={currency}
                    favorites={[]}
                    onToggleFavorite={() => {}}
                    onAddToCart={() => onShowToast?.('Preview interaction')}
                    onQuickCustomize={() => {}}
                    onNavigateTab={() => {}}
                    onShowToast={onShowToast}
                  />
                </StorefrontThemeProvider>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Reset Storefront Design to Defaults?"
        message="This restores all colors, typography, layout preset, and custom CSS back to the original IstyCakes aesthetic. Products, orders, and customers remain untouched."
        confirmLabel="Reset Design"
        destructive
        loading={saving}
        onConfirm={handleResetDefault}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
