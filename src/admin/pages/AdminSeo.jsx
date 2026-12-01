import React, { useEffect, useState } from 'react';
import { Globe, Save } from 'lucide-react';
import { ImageUploader } from '../../components/shared/ImageUploader.jsx';
import { saveBusinessSettings } from '../../services/storeSettingsService.js';
import { SectionHeader } from '../components/AdminUi.jsx';

export function AdminSeo({ storeConfig, onShowToast }) {
  const [seo, setSeo] = useState(storeConfig.seo || {});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSeo(storeConfig.seo || {});
  }, [storeConfig]);

  const previewTitle = (seo.titleTemplate || '{storeName} {storeSuffix}')
    .replace(/\{storeName\}/g, storeConfig.storeName || 'IstyCakes')
    .replace(/\{storeSuffix\}/g, storeConfig.storeSuffix || '')
    .replace(/\s+/g, ' ')
    .trim();

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveBusinessSettings({ ...storeConfig, seo });
      onShowToast?.('SEO metadata & social share settings saved.');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save SEO settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <SectionHeader
        title="SEO & Social Share Settings"
        subtitle="Configure browser title templates, search descriptions, keywords, and OpenGraph social share cards."
        actions={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save SEO Settings'}
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Title Template (supports {'{storeName}'} and {'{storeSuffix}'})
            </label>
            <input
              type="text"
              value={seo.titleTemplate || ''}
              onChange={(e) => setSeo({ ...seo, titleTemplate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Meta Description</label>
            <textarea
              rows={3}
              value={seo.metaDescription || ''}
              onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Keywords (comma separated)</label>
            <input
              type="text"
              value={seo.keywords || ''}
              onChange={(e) => setSeo({ ...seo, keywords: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <ImageUploader
            value={seo.ogImage || ''}
            subFolder="seo"
            label="Social Share Cover Image (OpenGraph)"
            onChange={(url) => setSeo({ ...seo, ogImage: url })}
          />
        </div>

        {/* Search Result Preview */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#944552]" />
            Search Engine Listing Preview
          </h3>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <p className="text-[11px] text-slate-500">https://{storeConfig.storeId || 'yourbakery'}.web.app</p>
            <p className="text-base font-medium text-blue-700">{previewTitle}</p>
            <p className="text-xs text-slate-600 leading-relaxed">{seo.metaDescription}</p>
          </div>
        </div>
      </div>
    </form>
  );
}
