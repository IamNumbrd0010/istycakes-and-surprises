import React, { useEffect, useState } from 'react';
import { CalendarOff, Plus, Save, Trash2 } from 'lucide-react';
import { saveDeliverySettings } from '../../services/storeSettingsService.js';
import { SectionHeader } from '../components/AdminUi.jsx';

export function AdminDelivery({ deliverySettings, onShowToast }) {
  const [draft, setDraft] = useState(deliverySettings);
  const [newBlackoutDate, setNewBlackoutDate] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(deliverySettings);
  }, [deliverySettings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveDeliverySettings(draft);
      onShowToast?.('Delivery zones, pickup rules, and schedule saved.');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save delivery settings.');
    } finally {
      setSaving(false);
    }
  };

  const updateArea = (idx, field, val) => {
    setDraft((prev) => {
      const next = [...(prev.areas || [])];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, areas: next };
    });
  };

  const addArea = () => {
    setDraft((prev) => ({
      ...prev,
      areas: [
        ...(prev.areas || []),
        { id: `zone-${Date.now().toString(36)}`, name: 'New Delivery Zone', feeNGN: 5000, feeGBP: 4, feeUSD: 5, enabled: true },
      ],
    }));
  };

  const removeArea = (idx) => {
    setDraft((prev) => ({
      ...prev,
      areas: (prev.areas || []).filter((_, i) => i !== idx),
    }));
  };

  const addBlackoutDate = () => {
    if (!newBlackoutDate) return;
    if ((draft.unavailableDates || []).includes(newBlackoutDate)) return;
    setDraft((prev) => ({
      ...prev,
      unavailableDates: [...(prev.unavailableDates || []), newBlackoutDate].sort(),
    }));
    setNewBlackoutDate('');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Delivery Zones & Pickup Settings"
        subtitle="Set delivery fees across currencies, free delivery thresholds, studio pickup notes, advance lead times, and blackout dates."
        actions={
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Delivery Settings'}
          </button>
        }
      />

      <div className="space-y-6 text-xs">
        {/* Zones */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Delivery Areas & Multi-Currency Fees</h3>
            <button type="button" onClick={addArea} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold">
              <Plus className="w-3.5 h-3.5" /> Add Zone
            </button>
          </div>
          <div className="space-y-2.5">
            {(draft.areas || []).map((area, idx) => (
              <div key={area.id || idx} className="grid grid-cols-1 md:grid-cols-6 gap-2.5 p-3 rounded-xl border border-slate-200 items-center">
                <input
                  type="text"
                  value={area.name}
                  onChange={(e) => updateArea(idx, 'name', e.target.value)}
                  className="md:col-span-2 px-3 py-2 border border-slate-200 rounded-xl font-semibold"
                />
                <input
                  type="number"
                  min="0"
                  value={area.feeNGN}
                  onChange={(e) => updateArea(idx, 'feeNGN', Number(e.target.value))}
                  placeholder="Fee NGN"
                  className="px-3 py-2 border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={area.feeGBP}
                  onChange={(e) => updateArea(idx, 'feeGBP', Number(e.target.value))}
                  placeholder="Fee GBP"
                  className="px-3 py-2 border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={area.feeUSD}
                  onChange={(e) => updateArea(idx, 'feeUSD', Number(e.target.value))}
                  placeholder="Fee USD"
                  className="px-3 py-2 border border-slate-200 rounded-xl"
                />
                <div className="flex items-center justify-end gap-2">
                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={area.enabled !== false}
                      onChange={(e) => updateArea(idx, 'enabled', e.target.checked)}
                    />
                    Active
                  </label>
                  <button type="button" onClick={() => removeArea(idx)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Free Thresholds & Pickup */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Free Delivery Thresholds & Lead Time</h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-600 mb-1">Free NGN ≥</label>
                <input
                  type="number"
                  min="0"
                  value={draft.freeDeliveryThresholdNGN}
                  onChange={(e) => setDraft({ ...draft, freeDeliveryThresholdNGN: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Free GBP ≥</label>
                <input
                  type="number"
                  min="0"
                  value={draft.freeDeliveryThresholdGBP}
                  onChange={(e) => setDraft({ ...draft, freeDeliveryThresholdGBP: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Free USD ≥</label>
                <input
                  type="number"
                  min="0"
                  value={draft.freeDeliveryThresholdUSD}
                  onChange={(e) => setDraft({ ...draft, freeDeliveryThresholdUSD: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 mb-1">Minimum Advance Hours</label>
                <input
                  type="number"
                  min="0"
                  value={draft.minAdvanceHours}
                  onChange={(e) => setDraft({ ...draft, minAdvanceHours: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.pickupEnabled !== false}
                    onChange={(e) => setDraft({ ...draft, pickupEnabled: e.target.checked })}
                  />
                  Enable Studio Pickup
                </label>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Studio Pickup Instructions</label>
              <textarea
                rows={2}
                value={draft.pickupInstructions || ''}
                onChange={(e) => setDraft({ ...draft, pickupInstructions: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Preparation Notice Banner</label>
              <textarea
                rows={2}
                value={draft.preparationNotice || ''}
                onChange={(e) => setDraft({ ...draft, preparationNotice: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Time Slots & Blackout Dates */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">Delivery / Pickup Time Slots</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  placeholder="e.g. Morning (9:00 AM – 1:00 PM)"
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newSlot.trim()) return;
                    setDraft((p) => ({ ...p, timeSlots: [...(p.timeSlots || []), newSlot.trim()] }));
                    setNewSlot('');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-semibold"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(draft.timeSlots || []).map((slot, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                    {slot}
                    <button
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, timeSlots: p.timeSlots.filter((_, idx) => idx !== i) }))}
                      className="text-red-500 font-bold"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <CalendarOff className="w-4 h-4 text-[#944552]" />
                Unavailable / Blackout Dates
              </h3>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={newBlackoutDate}
                  onChange={(e) => setNewBlackoutDate(e.target.value)}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-xl"
                />
                <button type="button" onClick={addBlackoutDate} className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-semibold">
                  Block Date
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(draft.unavailableDates || []).length === 0 ? (
                  <p className="text-slate-400">No blackout dates configured.</p>
                ) : (
                  draft.unavailableDates.map((dt) => (
                    <span key={dt} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 text-[#944552] font-semibold">
                      {dt}
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({ ...p, unavailableDates: p.unavailableDates.filter((d) => d !== dt) }))
                        }
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
