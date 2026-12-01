import React, { useEffect, useState } from 'react';
import { Cloud, Database, RotateCcw, Save, ShieldAlert } from 'lucide-react';
import {
  initializeStarterStorefrontData,
  resetConfigurationDefaults,
  resetDemonstrationContent,
  resetThemeToDefaults,
  saveBusinessSettings,
} from '../../services/storeSettingsService.js';
import { ConfirmModal, SectionHeader } from '../components/AdminUi.jsx';

export function AdminSettings({ storeConfig, themeDoc, activeTheme, onShowToast, onRefresh }) {
  const [cloudinary, setCloudinary] = useState(storeConfig.cloudinary || {});
  const [autoApproveReviews, setAutoApproveReviews] = useState(
    Boolean(storeConfig.moderation?.autoApproveReviews)
  );
  const [orderPrefix, setOrderPrefix] = useState(storeConfig.orderPrefix || 'IC');
  const [saving, setSaving] = useState(false);

  const [resetModal, setResetModal] = useState(null); // 'design' | 'content' | 'config' | null

  useEffect(() => {
    setCloudinary(storeConfig.cloudinary || {});
    setAutoApproveReviews(Boolean(storeConfig.moderation?.autoApproveReviews));
    setOrderPrefix(storeConfig.orderPrefix || 'IC');
  }, [storeConfig]);

  const handleSaveGeneral = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveBusinessSettings({
        ...storeConfig,
        cloudinary: {
          cloudName: String(cloudinary.cloudName || '').trim(),
          uploadPreset: String(cloudinary.uploadPreset || '').trim(),
          folder: String(cloudinary.folder || 'istycakes').trim(),
        },
        moderation: { autoApproveReviews },
        orderPrefix: String(orderPrefix || 'IC').toUpperCase().slice(0, 6),
      });
      onShowToast?.('General, Cloudinary upload, and moderation settings saved.');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedStarter = async () => {
    setSaving(true);
    try {
      await initializeStarterStorefrontData();
      onShowToast?.('Starter catalog, categories, bespoke options, and roles initialized in Firestore.');
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to initialize starter data.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmReset = async () => {
    setSaving(true);
    try {
      if (resetModal === 'design') {
        await resetThemeToDefaults(themeDoc?.published || activeTheme);
        onShowToast?.('Design Reset complete: Storefront theme restored to default.');
      } else if (resetModal === 'content') {
        await resetDemonstrationContent();
        onShowToast?.('Content Reset complete: Catalog, categories, reviews, and gallery cleared (orders & customers preserved).');
      } else if (resetModal === 'config') {
        await resetConfigurationDefaults();
        onShowToast?.('Configuration Reset complete: Business, delivery, and bespoke settings restored to defaults.');
      }
      setResetModal(null);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Reset failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="General Settings, Cloudinary & Reset Controls"
        subtitle="Configure unsigned Cloudinary image uploads, review moderation, order prefixes, starter seeding, and safe separated resets."
      />

      <form onSubmit={handleSaveGeneral} className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        {/* Cloudinary Unsigned Upload Setup */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-[#944552]" />
            <h3 className="text-sm font-bold text-slate-900">Cloudinary Image Uploads (Unsigned)</h3>
          </div>
          <p className="text-slate-500 leading-relaxed">
            Configure your Cloudinary Cloud Name and an Unsigned Upload Preset so staff can upload cake, gallery, and banner images directly from the browser without exposing any API secret.
          </p>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Cloudinary Cloud Name</label>
            <input
              type="text"
              value={cloudinary.cloudName || ''}
              onChange={(e) => setCloudinary({ ...cloudinary, cloudName: e.target.value })}
              placeholder="e.g. dxyz123abc"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Unsigned Upload Preset</label>
            <input
              type="text"
              value={cloudinary.uploadPreset || ''}
              onChange={(e) => setCloudinary({ ...cloudinary, uploadPreset: e.target.value })}
              placeholder="e.g. istycakes_unsigned"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Upload Folder</label>
            <input
              type="text"
              value={cloudinary.folder || 'istycakes'}
              onChange={(e) => setCloudinary({ ...cloudinary, folder: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        {/* Store Operations & Moderation */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Order References & Review Moderation</h3>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Order Reference Prefix</label>
              <input
                type="text"
                maxLength={6}
                value={orderPrefix}
                onChange={(e) => setOrderPrefix(e.target.value.toUpperCase())}
                placeholder="IC"
                className="w-40 px-3 py-2 border border-slate-200 rounded-xl font-mono uppercase"
              />
              <p className="text-[11px] text-slate-400 mt-1">Example: {orderPrefix || 'IC'}-261128-4821</p>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={autoApproveReviews}
                onChange={(e) => setAutoApproveReviews(e.target.checked)}
                className="mt-0.5"
              />
              <div>
                <span className="font-semibold text-slate-800 block">Auto-Approve Customer Reviews</span>
                <span className="text-[11px] text-slate-500">
                  When unchecked, new customer reviews stay in Pending Moderation until staff approve them.
                </span>
              </div>
            </label>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white font-semibold"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save General Settings'}
            </button>
          </div>
        </div>
      </form>

      {/* Starter Seed */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#944552] flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Initialize Starter Catalog & Default Roles</h3>
            <p className="text-slate-500 mt-0.5">
              Populates Firestore with starter cakes, categories, bespoke builder options, delivery zones, and default RBAC roles without touching orders or customers.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSeedStarter}
          disabled={saving}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold shrink-0"
        >
          {saving ? 'Running...' : 'Initialize Starter Data'}
        </button>
      </div>

      {/* Separated Safe Reset Controls */}
      <div className="bg-white rounded-2xl border border-red-200 p-5 shadow-xs space-y-4 text-xs">
        <div className="flex items-center gap-2 text-red-700">
          <ShieldAlert className="w-4 h-4" />
          <h3 className="text-sm font-bold">Separated Reset Controls (Orders & Customers Are Never Deleted)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 space-y-2 flex flex-col justify-between">
            <div>
              <p className="font-bold text-slate-900">1. Design Reset</p>
              <p className="text-slate-500 mt-1">Restores colors, fonts, layout preset, and custom CSS back to defaults.</p>
            </div>
            <button
              type="button"
              onClick={() => setResetModal('design')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Design
            </button>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 space-y-2 flex flex-col justify-between">
            <div>
              <p className="font-bold text-slate-900">2. Content Reset</p>
              <p className="text-slate-500 mt-1">Clears products, categories, reviews, and gallery items so you can start fresh.</p>
            </div>
            <button
              type="button"
              onClick={() => setResetModal('content')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-red-300 bg-red-50 text-red-700 font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear Catalog Content
            </button>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 space-y-2 flex flex-col justify-between">
            <div>
              <p className="font-bold text-slate-900">3. Configuration Reset</p>
              <p className="text-slate-500 mt-1">Restores business info, homepage copy, delivery zones, and bespoke defaults.</p>
            </div>
            <button
              type="button"
              onClick={() => setResetModal('config')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Configuration
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(resetModal)}
        title={
          resetModal === 'design'
            ? 'Confirm Design Reset?'
            : resetModal === 'content'
            ? 'Confirm Catalog Content Reset?'
            : 'Confirm Configuration Reset?'
        }
        message={
          resetModal === 'content'
            ? 'This removes all products, categories, reviews, and gallery items from Firestore. Real orders and customer records will NOT be deleted.'
            : 'This restores default settings without touching your orders or customer records.'
        }
        confirmLabel="Yes, Proceed"
        destructive={resetModal === 'content'}
        loading={saving}
        onConfirm={handleConfirmReset}
        onCancel={() => setResetModal(null)}
      />
    </div>
  );
}
