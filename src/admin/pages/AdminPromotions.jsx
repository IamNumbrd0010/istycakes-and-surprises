import React, { useState } from 'react';
import { Plus, TicketPercent, Trash2, X } from 'lucide-react';
import { deletePromotion, savePromotion } from '../../services/storeSettingsService.js';
import { ConfirmModal, EmptyState, SectionHeader } from '../components/AdminUi.jsx';

export function AdminPromotions({ promotions = [], onShowToast, onRefresh }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    value: 10,
    minOrderNGN: 0,
    minOrderGBP: 0,
    minOrderUSD: 0,
    startDate: '',
    endDate: '',
    usageLimit: 0,
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const openModal = (promo = null) => {
    if (promo) {
      setEditingId(promo.id);
      setForm({
        code: promo.code || promo.id,
        description: promo.description || '',
        discountType: promo.discountType || 'percentage',
        value: Number(promo.value || 0),
        minOrderNGN: Number(promo.minOrderNGN || 0),
        minOrderGBP: Number(promo.minOrderGBP || 0),
        minOrderUSD: Number(promo.minOrderUSD || 0),
        startDate: promo.startDate || '',
        endDate: promo.endDate || '',
        usageLimit: Number(promo.usageLimit || 0),
        isActive: promo.isActive !== false,
      });
    } else {
      setEditingId(null);
      setForm({
        code: '',
        description: '',
        discountType: 'percentage',
        value: 10,
        minOrderNGN: 20000,
        minOrderGBP: 15,
        minOrderUSD: 20,
        startDate: '',
        endDate: '',
        usageLimit: 0,
        isActive: true,
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await savePromotion(form, editingId);
      onShowToast?.(`Promo code ${form.code.toUpperCase()} saved.`);
      setModalOpen(false);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save promo code.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (promo) => {
    try {
      await savePromotion({ ...promo, isActive: promo.isActive === false }, promo.id);
      onShowToast?.(`Promo ${promo.code} ${promo.isActive === false ? 'activated' : 'paused'}.`);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to toggle promo.');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      await deletePromotion(confirmDelete.id);
      onShowToast?.(`Promo ${confirmDelete.code} deleted.`);
      setConfirmDelete(null);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to delete promo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Promotions & Discount Codes"
        subtitle="Create validated checkout promo codes with percentage or fixed discounts, minimum order amounts, and expiry windows."
        actions={
          <button
            type="button"
            onClick={() => openModal(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Create Promo Code
          </button>
        }
      />

      {promotions.length === 0 ? (
        <EmptyState
          icon={TicketPercent}
          title="No active promotions"
          description="Create a discount code like SWEET10 so customers can apply it directly on the checkout page."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {promotions.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-[#944552] font-mono font-bold text-sm">
                    {p.code}
                  </span>
                  <p className="text-slate-600 mt-2">{p.description || 'Storefront discount code'}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    p.isActive !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {p.isActive !== false ? 'Active' : 'Paused'}
                </span>
              </div>

              <div className="text-slate-600 space-y-1">
                <p>
                  Discount:{' '}
                  <strong className="text-slate-900">
                    {p.discountType === 'percentage' ? `${p.value}% off` : `${p.value} fixed off`}
                  </strong>
                </p>
                {p.endDate && <p>Valid until: {p.endDate}</p>}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => toggleActive(p)}
                  className="px-3 py-1 rounded-lg border border-slate-200 font-semibold hover:bg-slate-50"
                >
                  {p.isActive !== false ? 'Pause' : 'Activate'}
                </button>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => openModal(p)} className="px-3 py-1 rounded-lg border border-slate-200 font-semibold">
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(p)}
                    className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">{editingId ? `Edit ${form.code}` : 'New Promo Code'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Promo Code *</label>
                <input
                  required
                  disabled={Boolean(editingId)}
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="SWEET10"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono uppercase disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Discount Type</label>
                <select
                  value={form.discountType}
                  onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Discount Value *</label>
                <input
                  required
                  type="number"
                  min="0"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Usage Limit (0 = unlimited)</label>
                <input
                  type="number"
                  min="0"
                  value={form.usageLimit}
                  onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-600 mb-1">Min Order NGN</label>
                <input type="number" min="0" value={form.minOrderNGN} onChange={(e) => setForm({ ...form, minOrderNGN: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Min Order GBP</label>
                <input type="number" min="0" value={form.minOrderGBP} onChange={(e) => setForm({ ...form, minOrderGBP: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Min Order USD</label>
                <input type="number" min="0" value={form.minOrderUSD} onChange={(e) => setForm({ ...form, minOrderUSD: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 mb-1">Start Date</label>
                <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">End Date</label>
                <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Description</label>
              <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white font-semibold">
                {saving ? 'Saving...' : 'Save Promo Code'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmDelete)}
        title="Delete Promo Code?"
        message={`Permanently delete promo code ${confirmDelete?.code || ''}?`}
        confirmLabel="Delete Promo"
        destructive
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
