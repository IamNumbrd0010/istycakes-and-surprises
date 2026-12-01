import React, { useState } from 'react';
import { Check, EyeOff, Plus, Star, Trash2, X } from 'lucide-react';
import { ImageUploader } from '../../components/shared/ImageUploader.jsx';
import { SafeImage } from '../../components/shared/SafeImage.jsx';
import { deleteReview, saveAdminReview } from '../../services/storeSettingsService.js';
import { ConfirmModal, EmptyState, SectionHeader } from '../components/AdminUi.jsx';

export function AdminReviews({ allReviews = [], onShowToast, onRefresh }) {
  const [filter, setFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    location: 'Lagos',
    rating: 5,
    cakeOrdered: '',
    comment: '',
    avatar: '',
    status: 'approved',
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtered = allReviews.filter((r) => filter === 'ALL' || r.status === filter);

  const openModal = (rev = null) => {
    if (rev) {
      setEditingId(rev.id);
      setForm({
        name: rev.name || '',
        location: rev.location || '',
        rating: Number(rev.rating || 5),
        cakeOrdered: rev.cakeOrdered || '',
        comment: rev.comment || '',
        avatar: rev.avatar || '',
        status: rev.status || 'approved',
      });
    } else {
      setEditingId(null);
      setForm({ name: '', location: 'Lagos', rating: 5, cakeOrdered: '', comment: '', avatar: '', status: 'approved' });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveAdminReview(form, editingId);
      onShowToast?.(editingId ? 'Review updated.' : 'Review added.');
      setModalOpen(false);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save review.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (rev, status) => {
    try {
      await saveAdminReview({ ...rev, status }, rev.id);
      onShowToast?.(`Review marked ${status}.`);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to update review.');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      await deleteReview(confirmDelete.id);
      onShowToast?.('Review deleted.');
      setConfirmDelete(null);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to delete review.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Customer Reviews Moderation"
        subtitle="Approve customer-submitted reviews, hide spam, or highlight verified feedback."
        actions={
          <button
            type="button"
            onClick={() => openModal(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Review
          </button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {['ALL', 'pending', 'approved', 'hidden'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize ${
              filter === tab ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Star} title="No reviews in this view" description="Customer reviews submitted on the storefront appear here for moderation." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((rev) => (
            <div key={rev.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs text-xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <SafeImage src={rev.avatar} alt={rev.name} className="w-11 h-11 rounded-full object-cover border" />
                  <div>
                    <p className="font-bold text-slate-900">{rev.name}</p>
                    <p className="text-[11px] text-slate-500">{rev.location} • {rev.cakeOrdered}</p>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    rev.status === 'approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : rev.status === 'pending'
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {rev.status}
                </span>
              </div>

              <p className="text-slate-600 italic leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: Number(rev.rating || 5) }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  {rev.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(rev, 'approved')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold"
                    >
                      <Check className="w-3 h-3" /> Approve
                    </button>
                  )}
                  {rev.status !== 'hidden' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(rev, 'hidden')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold"
                    >
                      <EyeOff className="w-3 h-3" /> Hide
                    </button>
                  )}
                  <button type="button" onClick={() => openModal(rev)} className="px-2.5 py-1 rounded-lg border border-slate-200 font-semibold">
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(rev)}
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
              <h3 className="text-base font-bold text-slate-900">{editingId ? 'Edit Review' : 'Add Customer Review'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Customer Name *</label>
                <input required type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Location</label>
                <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Cake Ordered</label>
                <input type="text" value={form.cakeOrdered} onChange={(e) => setForm({ ...form, cakeOrdered: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Rating</label>
                <select value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} Stars</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Review Text *</label>
              <textarea required rows={3} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <ImageUploader value={form.avatar} subFolder="reviews" label="Avatar / Cake Photo" onChange={(url) => setForm({ ...form, avatar: url })} />
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white font-semibold">
                {saving ? 'Saving...' : 'Save Review'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmDelete)}
        title="Delete Review?"
        message={`Permanently delete the review from ${confirmDelete?.name || ''}?`}
        confirmLabel="Delete Review"
        destructive
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
