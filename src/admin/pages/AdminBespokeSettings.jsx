import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { ImageUploader } from '../../components/shared/ImageUploader.jsx';
import { SafeImage } from '../../components/shared/SafeImage.jsx';
import { saveBespokeOptions } from '../../services/storeSettingsService.js';
import { SectionHeader } from '../components/AdminUi.jsx';

export function AdminBespokeSettings({ bespokeOptions, onShowToast }) {
  const [draft, setDraft] = useState(bespokeOptions);
  const [activeSubTab, setActiveSubTab] = useState('sizes');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(bespokeOptions);
  }, [bespokeOptions]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveBespokeOptions(draft);
      onShowToast?.('Bespoke Cake Builder options published to storefront.');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save bespoke options.');
    } finally {
      setSaving(false);
    }
  };

  const updateListItem = (listKey, index, field, value) => {
    setDraft((prev) => {
      const list = [...(prev[listKey] || [])];
      list[index] = { ...list[index], [field]: value };
      return { ...prev, [listKey]: list };
    });
  };

  const removeListItem = (listKey, index) => {
    setDraft((prev) => ({
      ...prev,
      [listKey]: (prev[listKey] || []).filter((_, idx) => idx !== index),
    }));
  };

  const addListItem = (listKey, template) => {
    setDraft((prev) => ({
      ...prev,
      [listKey]: [...(prev[listKey] || []), { ...template, id: `${listKey}-${Date.now().toString(36)}` }],
    }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Bespoke Cake Builder Settings"
        subtitle="Configure custom cake bases, tier sizes, fillings, frostings, add-ons, inspiration presets, and multi-currency pricing."
        actions={
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Bespoke Options'}
          </button>
        }
      />

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          ['sizes', 'Sizes & Base Pricing'],
          ['bases', 'Cake Bases'],
          ['flavors', 'Fillings & Flavors'],
          ['frostings', 'Frosting Finishes'],
          ['addOns', 'Luxury Add-ons'],
          ['inspiration', 'Inspiration Presets & Rules'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveSubTab(id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeSubTab === id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 text-xs">
        {activeSubTab === 'sizes' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Cake Sizes & Base Tier Prices</h3>
              <button
                type="button"
                onClick={() =>
                  addListItem('sizes', { label: 'New Tier Size', serves: 'Serves 15–20', basePriceNGN: 50000, basePriceGBP: 40, basePriceUSD: 50, enabled: true })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Size
              </button>
            </div>
            {(draft.sizes || []).map((s, idx) => (
              <div key={s.id || idx} className="grid grid-cols-1 md:grid-cols-6 gap-2.5 p-3 rounded-xl border border-slate-200 items-center">
                <input
                  type="text"
                  value={s.label}
                  onChange={(e) => updateListItem('sizes', idx, 'label', e.target.value)}
                  placeholder="Size Label"
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg font-semibold"
                />
                <input
                  type="text"
                  value={s.serves}
                  onChange={(e) => updateListItem('sizes', idx, 'serves', e.target.value)}
                  placeholder="Serves..."
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                />
                <input
                  type="number"
                  value={s.basePriceNGN}
                  onChange={(e) => updateListItem('sizes', idx, 'basePriceNGN', Number(e.target.value))}
                  placeholder="NGN"
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                />
                <input
                  type="number"
                  step="0.5"
                  value={s.basePriceGBP}
                  onChange={(e) => updateListItem('sizes', idx, 'basePriceGBP', Number(e.target.value))}
                  placeholder="GBP"
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                />
                <input
                  type="number"
                  step="0.5"
                  value={s.basePriceUSD}
                  onChange={(e) => updateListItem('sizes', idx, 'basePriceUSD', Number(e.target.value))}
                  placeholder="USD"
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                />
                <div className="flex items-center justify-end gap-2">
                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={s.enabled !== false}
                      onChange={(e) => updateListItem('sizes', idx, 'enabled', e.target.checked)}
                    />
                    On
                  </label>
                  <button type="button" onClick={() => removeListItem('sizes', idx)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {(activeSubTab === 'bases' || activeSubTab === 'flavors' || activeSubTab === 'addOns') && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 capitalize">{activeSubTab} & Upgrade Prices</h3>
              <button
                type="button"
                onClick={() =>
                  addListItem(activeSubTab, { name: 'New Option', desc: '', priceNGN: 0, priceGBP: 0, priceUSD: 0, enabled: true })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Option
              </button>
            </div>
            {(draft[activeSubTab] || []).map((item, idx) => (
              <div key={item.id || idx} className="grid grid-cols-1 md:grid-cols-6 gap-2.5 p-3 rounded-xl border border-slate-200 items-center">
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateListItem(activeSubTab, idx, 'name', e.target.value)}
                  placeholder="Name"
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg font-semibold"
                />
                <input
                  type="text"
                  value={item.desc || ''}
                  onChange={(e) => updateListItem(activeSubTab, idx, 'desc', e.target.value)}
                  placeholder="Short description"
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                />
                <input
                  type="number"
                  value={item.priceNGN || 0}
                  onChange={(e) => updateListItem(activeSubTab, idx, 'priceNGN', Number(e.target.value))}
                  placeholder="+NGN"
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                />
                <input
                  type="number"
                  step="0.5"
                  value={item.priceGBP || 0}
                  onChange={(e) => updateListItem(activeSubTab, idx, 'priceGBP', Number(e.target.value))}
                  placeholder="+GBP"
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                />
                <input
                  type="number"
                  step="0.5"
                  value={item.priceUSD || 0}
                  onChange={(e) => updateListItem(activeSubTab, idx, 'priceUSD', Number(e.target.value))}
                  placeholder="+USD"
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                />
                <div className="flex items-center justify-end gap-2">
                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.enabled !== false}
                      onChange={(e) => updateListItem(activeSubTab, idx, 'enabled', e.target.checked)}
                    />
                    On
                  </label>
                  <button type="button" onClick={() => removeListItem(activeSubTab, idx)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeSubTab === 'frostings' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Frosting Finishes</h3>
              <button
                type="button"
                onClick={() => addListItem('frostings', { name: 'New Frosting Style', desc: '', enabled: true })}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Finish
              </button>
            </div>
            {(draft.frostings || []).map((f, idx) => (
              <div key={f.id || idx} className="grid grid-cols-1 md:grid-cols-3 gap-2.5 p-3 rounded-xl border border-slate-200 items-center">
                <input
                  type="text"
                  value={f.name}
                  onChange={(e) => updateListItem('frostings', idx, 'name', e.target.value)}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg font-semibold"
                />
                <input
                  type="text"
                  value={f.desc || ''}
                  onChange={(e) => updateListItem('frostings', idx, 'desc', e.target.value)}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                />
                <div className="flex items-center justify-end gap-3">
                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={f.enabled !== false}
                      onChange={(e) => updateListItem('frostings', idx, 'enabled', e.target.checked)}
                    />
                    Enabled
                  </label>
                  <button type="button" onClick={() => removeListItem('frostings', idx)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeSubTab === 'inspiration' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-200">
              <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.inscriptionEnabled !== false}
                  onChange={(e) => setDraft({ ...draft, inscriptionEnabled: e.target.checked })}
                />
                Allow Custom Cake Inscription Message
              </label>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Special Instructions Field Label</label>
                <input
                  type="text"
                  value={draft.specialInstructionsLabel || ''}
                  onChange={(e) => setDraft({ ...draft, specialInstructionsLabel: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Inspiration Gallery Presets</h3>
              <button
                type="button"
                onClick={() => addListItem('inspirationPresets', { name: 'New Style Inspiration', image: '' })}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Preset
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(draft.inspirationPresets || []).map((preset, idx) => (
                <div key={preset.id || idx} className="p-4 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center gap-3">
                    <SafeImage src={preset.image} alt={preset.name} className="w-16 h-16 rounded-xl object-cover border" />
                    <input
                      type="text"
                      value={preset.name}
                      onChange={(e) => updateListItem('inspirationPresets', idx, 'name', e.target.value)}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-xl font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => removeListItem('inspirationPresets', idx)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <ImageUploader
                    compact
                    value={preset.image}
                    subFolder="bespoke-presets"
                    label=""
                    onChange={(url) => updateListItem('inspirationPresets', idx, 'image', url)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
