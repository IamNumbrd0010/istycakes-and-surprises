import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { ImageUploader } from '../../components/shared/ImageUploader.jsx';
import { saveBusinessSettings } from '../../services/storeSettingsService.js';
import { SectionHeader } from '../components/AdminUi.jsx';

export function AdminBusiness({ storeConfig, onShowToast }) {
  const [form, setForm] = useState(storeConfig);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(storeConfig);
  }, [storeConfig]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveBusinessSettings(form);
      onShowToast?.('Business profile, contact details, and currencies updated across storefront.');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save business settings.');
    } finally {
      setSaving(false);
    }
  };

  const updateCurrency = (code, field, val) => {
    setForm((prev) => ({
      ...prev,
      currencies: {
        ...(prev.currencies || {}),
        [code]: { ...(prev.currencies?.[code] || {}), [field]: val },
      },
    }));
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <SectionHeader
        title="Business Information & Multi-Currency"
        subtitle="Changes here update Navbar, Hero, Footer, About Us, WhatsApp messages, and browser branding simultaneously."
        actions={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Business Info'}
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        {/* Identity */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Brand Identity</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Store Name *</label>
              <input
                required
                type="text"
                value={form.storeName || ''}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Brand Suffix</label>
              <input
                type="text"
                value={form.storeSuffix || ''}
                onChange={(e) => setForm({ ...form, storeSuffix: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Tagline / Announcement Strip</label>
            <input
              type="text"
              value={form.tagline || ''}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <ImageUploader
            value={form.logoUrl || ''}
            subFolder="branding"
            label="Custom Logo Image (optional — falls back to signature cake emblem)"
            onChange={(url) => setForm({ ...form, logoUrl: url })}
          />
          <ImageUploader
            value={form.faviconUrl || ''}
            subFolder="branding"
            label="Browser Favicon Image"
            onChange={(url) => setForm({ ...form, faviconUrl: url })}
          />
        </div>

        {/* Contact & Channels */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Contact & Social Channels</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">WhatsApp Number (international digits)</label>
              <input
                type="text"
                value={form.whatsappNumber || ''}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="2348012345678"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Display Hotline Phone</label>
              <input
                type="text"
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                value={form.email || ''}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Instagram Handle</label>
              <input
                type="text"
                value={form.instagram || ''}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Bakery Studio Address</label>
            <input
              type="text"
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Default WhatsApp Greeting ({'{storeName}'})</label>
            <textarea
              rows={2}
              value={form.whatsappGreeting || ''}
              onChange={(e) => setForm({ ...form, whatsappGreeting: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        {/* Opening Hours */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Opening Hours</h3>
          {['weekdays', 'saturday', 'sunday', 'holidays'].map((k) => (
            <div key={k}>
              <label className="block font-semibold text-slate-700 mb-1 capitalize">{k}</label>
              <input
                type="text"
                value={form.openingHours?.[k] || ''}
                onChange={(e) =>
                  setForm({ ...form, openingHours: { ...(form.openingHours || {}), [k]: e.target.value } })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          ))}
        </div>

        {/* Currencies */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Currency Support & Fallback Rates</h3>
          <p className="text-slate-500">Enable currencies and set fallback conversion rates relative to NGN.</p>
          {['NGN', 'GBP', 'USD'].map((code) => {
            const c = form.currencies?.[code] || { code, enabled: true, rateFromNGN: 1 };
            return (
              <div key={code} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 font-bold text-slate-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={c.enabled !== false}
                    onChange={(e) => updateCurrency(code, 'enabled', e.target.checked)}
                  />
                  {code} ({c.symbol})
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Rate from NGN:</span>
                  <input
                    type="number"
                    step="0.00001"
                    value={c.rateFromNGN ?? 1}
                    disabled={code === 'NGN'}
                    onChange={(e) => updateCurrency(code, 'rateFromNGN', Number(e.target.value))}
                    className="w-28 px-2.5 py-1.5 border border-slate-200 rounded-lg disabled:bg-slate-50"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </form>
  );
}
