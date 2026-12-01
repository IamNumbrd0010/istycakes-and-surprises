import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { ImageUploader } from '../../components/shared/ImageUploader.jsx';
import { StorefrontThemeProvider } from '../../components/shared/StorefrontThemeProvider.jsx';
import { HomepageRenderer } from '../../components/storefront/HomepageRenderer.jsx';
import { DEFAULT_HOMEPAGE_CONFIG } from '../../config/layoutConfig.js';
import { publishHomepage, saveHomepageDraft } from '../../services/storeSettingsService.js';
import { SectionHeader } from '../components/AdminUi.jsx';

export function AdminHomepage({
  homepageDoc,
  activeHomepage,
  activeTheme,
  storeConfig,
  products,
  categories,
  reviews,
  gallery,
  currency,
  onShowToast,
}) {
  const [draft, setDraft] = useState(() => homepageDoc?.draft || activeHomepage || DEFAULT_HOMEPAGE_CONFIG);
  const [activeTab, setActiveTab] = useState('sections');
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(homepageDoc?.draft || activeHomepage || DEFAULT_HOMEPAGE_CONFIG);
  }, [homepageDoc, activeHomepage]);

  const moveSection = (idx, dir) => {
    setDraft((prev) => {
      const next = [...(prev.sections || [])];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, sections: next };
    });
  };

  const toggleSectionVisibility = (idx) => {
    setDraft((prev) => {
      const next = [...(prev.sections || [])];
      next[idx] = { ...next[idx], visible: next[idx].visible === false };
      return { ...prev, sections: next };
    });
  };

  const addPromoSection = () => {
    setDraft((prev) => ({
      ...prev,
      sections: [
        ...(prev.sections || []),
        {
          id: `promo-${Date.now().toString(36)}`,
          type: 'promo-banner',
          label: 'Custom Promotional Spotlight',
          visible: true,
          template: 'centered-ribbon',
        },
      ],
    }));
  };

  const removeSection = (idx) => {
    setDraft((prev) => ({
      ...prev,
      sections: (prev.sections || []).filter((_, i) => i !== idx),
    }));
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await saveHomepageDraft(draft, homepageDoc);
      onShowToast?.('Homepage draft saved.');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save homepage draft.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      await publishHomepage(draft, homepageDoc?.published || activeHomepage);
      onShowToast?.('Homepage sections & copy published live!');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to publish homepage.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Homepage Sections & Content Manager"
        subtitle="Reorder homepage sections, toggle visibility, edit hero & bespoke banners, and preview drafts before publishing."
        actions={
          <>
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            >
              <Eye className="w-3.5 h-3.5" />
              {showPreview ? 'Hide Preview' : 'Preview Draft'}
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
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
              {saving ? 'Publishing...' : 'Publish Homepage'}
            </button>
          </>
        }
      />

      {/* Editor Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          ['sections', 'Section Order & Visibility'],
          ['hero', 'Hero Showcase'],
          ['bespokeBanner', 'Bespoke Recreate Banner'],
          ['promoBanner', 'Promotional Spotlight'],
          ['whyChooseUs', 'Why Choose Us Pillars'],
          ['about', 'About Story Section'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
              activeTab === id ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Live Preview Panel */}
      {showPreview && (
        <div className="rounded-2xl border-2 border-[#944552]/40 overflow-hidden shadow-lg bg-white">
          <div className="bg-slate-900 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between">
            <span>Live Draft Homepage Preview</span>
            <button type="button" onClick={() => setShowPreview(false)} className="text-rose-300 hover:underline">
              Close Preview
            </button>
          </div>
          <div className="max-h-[540px] overflow-y-auto">
            <StorefrontThemeProvider theme={activeTheme}>
              <HomepageRenderer
                homepageConfig={draft}
                storeConfig={storeConfig}
                theme={activeTheme}
                products={products}
                categories={categories}
                reviews={reviews}
                gallery={gallery}
                currency={currency}
                favorites={[]}
                onToggleFavorite={() => {}}
                onAddToCart={() => {}}
                onQuickCustomize={() => {}}
                onNavigateTab={() => {}}
                onShowToast={onShowToast}
              />
            </StorefrontThemeProvider>
          </div>
        </div>
      )}

      {/* Editor Body */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs text-xs space-y-5">
        {activeTab === 'sections' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-slate-600">Drag-free section ordering and visibility toggles for your homepage layout.</p>
              <button
                type="button"
                onClick={addPromoSection}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Promo Section
              </button>
            </div>
            <div className="space-y-2">
              {(draft.sections || []).map((sec, idx) => (
                <div
                  key={sec.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/50"
                >
                  <div>
                    <p className="font-bold text-slate-900">{sec.label}</p>
                    <p className="text-[11px] text-slate-500">Type: {sec.type}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleSectionVisibility(idx)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${
                        sec.visible !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {sec.visible !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {sec.visible !== false ? 'Visible' : 'Hidden'}
                    </button>
                    <button type="button" onClick={() => moveSection(idx, -1)} className="p-1.5 rounded-lg border border-slate-200 bg-white">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => moveSection(idx, 1)} className="p-1.5 rounded-lg border border-slate-200 bg-white">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    {sec.type === 'promo-banner' && sec.id !== 'promo-banner' && (
                      <button type="button" onClick={() => removeSection(idx)} className="p-1.5 rounded-lg border border-red-200 text-red-600 bg-white">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'hero' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Eyebrow Text</label>
                <input
                  type="text"
                  value={draft.hero?.eyebrow || ''}
                  onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, eyebrow: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hero Background Style</label>
                <select
                  value={draft.hero?.backgroundStyle || 'soft-cream'}
                  onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, backgroundStyle: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  <option value="soft-cream">Soft Cream</option>
                  <option value="blush-gradient">Blush Gradient</option>
                  <option value="pure-white">Pure White</option>
                  <option value="dark-patisserie">Dark Patisserie</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={draft.hero?.heading || ''}
                  onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, heading: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Highlighted Heading Phrase</label>
                <input
                  type="text"
                  value={draft.hero?.highlightedHeading || ''}
                  onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, highlightedHeading: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hero Subtitle / Description</label>
              <textarea
                rows={3}
                value={draft.hero?.description || ''}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, description: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Primary Button Label</label>
                <input
                  type="text"
                  value={draft.hero?.primaryButtonText || ''}
                  onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, primaryButtonText: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Secondary Button Label</label>
                <input
                  type="text"
                  value={draft.hero?.secondaryButtonText || ''}
                  onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, secondaryButtonText: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <ImageUploader
              value={draft.hero?.image || ''}
              subFolder="homepage"
              label="Hero Featured Cake Image"
              onChange={(url) => setDraft({ ...draft, hero: { ...draft.hero, image: url } })}
            />
          </div>
        )}

        {activeTab === 'bespokeBanner' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Heading</label>
                <input
                  type="text"
                  value={draft.bespokeBanner?.heading || ''}
                  onChange={(e) => setDraft({ ...draft, bespokeBanner: { ...draft.bespokeBanner, heading: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Highlighted Heading</label>
                <input
                  type="text"
                  value={draft.bespokeBanner?.highlightedHeading || ''}
                  onChange={(e) => setDraft({ ...draft, bespokeBanner: { ...draft.bespokeBanner, highlightedHeading: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                value={draft.bespokeBanner?.description || ''}
                onChange={(e) => setDraft({ ...draft, bespokeBanner: { ...draft.bespokeBanner, description: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ImageUploader
                value={draft.bespokeBanner?.inspirationImage || ''}
                subFolder="homepage"
                label="Before / Inspiration Image"
                onChange={(url) => setDraft({ ...draft, bespokeBanner: { ...draft.bespokeBanner, inspirationImage: url } })}
              />
              <ImageUploader
                value={draft.bespokeBanner?.creationImage || ''}
                subFolder="homepage"
                label="After / Final Cake Creation Image"
                onChange={(url) => setDraft({ ...draft, bespokeBanner: { ...draft.bespokeBanner, creationImage: url } })}
              />
            </div>
          </div>
        )}

        {activeTab === 'promoBanner' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={draft.promoBanner?.eyebrow || ''}
                  onChange={(e) => setDraft({ ...draft, promoBanner: { ...draft.promoBanner, eyebrow: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Promo Code Hint</label>
                <input
                  type="text"
                  value={draft.promoBanner?.promoCodeHint || ''}
                  onChange={(e) => setDraft({ ...draft, promoBanner: { ...draft.promoBanner, promoCodeHint: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Banner Title</label>
              <input
                type="text"
                value={draft.promoBanner?.title || ''}
                onChange={(e) => setDraft({ ...draft, promoBanner: { ...draft.promoBanner, title: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Banner Subtitle</label>
              <textarea
                rows={2}
                value={draft.promoBanner?.subtitle || ''}
                onChange={(e) => setDraft({ ...draft, promoBanner: { ...draft.promoBanner, subtitle: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>
        )}

        {activeTab === 'whyChooseUs' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Why Choose Us Pillars</h3>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    whyChooseUs: {
                      ...prev.whyChooseUs,
                      items: [
                        ...(prev.whyChooseUs?.items || []),
                        { id: `wcu-${Date.now()}`, icon: 'Cake', title: 'New Pillar', description: '' },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Pillar
              </button>
            </div>
            {(draft.whyChooseUs?.items || []).map((item, idx) => (
              <div key={item.id || idx} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-xl border border-slate-200 items-center">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...draft.whyChooseUs.items];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setDraft({ ...draft, whyChooseUs: { ...draft.whyChooseUs, items: next } });
                  }}
                  className="px-3 py-2 border border-slate-200 rounded-xl font-semibold"
                />
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => {
                    const next = [...draft.whyChooseUs.items];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setDraft({ ...draft, whyChooseUs: { ...draft.whyChooseUs, items: next } });
                  }}
                  className="px-3 py-2 border border-slate-200 rounded-xl"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const next = draft.whyChooseUs.items.filter((_, i) => i !== idx);
                      setDraft({ ...draft, whyChooseUs: { ...draft.whyChooseUs, items: next } });
                    }}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'about' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">About Heading</label>
                <input
                  type="text"
                  value={draft.about?.heading || ''}
                  onChange={(e) => setDraft({ ...draft, about: { ...draft.about, heading: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Highlighted Heading</label>
                <input
                  type="text"
                  value={draft.about?.highlightedHeading || ''}
                  onChange={(e) => setDraft({ ...draft, about: { ...draft.about, highlightedHeading: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Lead Paragraph (supports {'{storeName}'})</label>
              <textarea
                rows={3}
                value={draft.about?.leadParagraph || ''}
                onChange={(e) => setDraft({ ...draft, about: { ...draft.about, leadParagraph: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Story Paragraph</label>
              <textarea
                rows={3}
                value={draft.about?.bodyParagraph || ''}
                onChange={(e) => setDraft({ ...draft, about: { ...draft.about, bodyParagraph: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ImageUploader
                value={draft.about?.imageLeft || ''}
                subFolder="about"
                label="Studio Photo Left"
                onChange={(url) => setDraft({ ...draft, about: { ...draft.about, imageLeft: url } })}
              />
              <ImageUploader
                value={draft.about?.imageRight || ''}
                subFolder="about"
                label="Studio Photo Right"
                onChange={(url) => setDraft({ ...draft, about: { ...draft.about, imageRight: url } })}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
