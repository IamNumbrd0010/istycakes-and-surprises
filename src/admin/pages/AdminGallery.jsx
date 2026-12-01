import React, { useState } from 'react';
import { Eye, EyeOff, Images, Plus, Trash2, X } from 'lucide-react';
import { ImageUploader } from '../../components/shared/ImageUploader.jsx';
import { SafeImage } from '../../components/shared/SafeImage.jsx';
import { deleteGalleryItem, saveGalleryItem } from '../../services/storeSettingsService.js';
import { ConfirmModal, EmptyState, SectionHeader } from '../components/AdminUi.jsx';

export function AdminGallery({ allGallery = [], onShowToast, onRefresh }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ image: '', caption: '', likes: 120, comments: 15, sortOrder: 1, isVisible: true });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const openModal = (item = null) => {
    if (item) {
      setEditingId(item.id);
      setForm({
        image: item.image || '',
        caption: item.caption || '',
        likes: Number(item.likes ?? 0),
        comments: Number(item.comments ?? 0),
        sortOrder: Number(item.sortOrder ?? 1),
        isVisible: item.isVisible !== false,
      });
    } else {
      setEditingId(null);
      setForm({ image: '', caption: '', likes: 100, comments: 10, sortOrder: allGallery.length + 1, isVisible: true });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.image) {
      onShowToast?.('Please upload or paste an image URL first.');
      return;
    }
    setSaving(true);
    try {
      await saveGalleryItem(form, editingId);
      onShowToast?.(editingId ? 'Gallery item updated.' : 'Gallery photo added.');
      setModalOpen(false);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save gallery item.');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (item) => {
    try {
      await saveGalleryItem({ ...item, isVisible: item.isVisible === false }, item.id);
      onShowToast?.('Gallery visibility updated.');
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to update visibility.');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      await deleteGalleryItem(confirmDelete.id);
      onShowToast?.('Gallery item removed.');
      setConfirmDelete(null);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to delete item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Instagram & Visual Gallery"
        subtitle="Manage gallery photos, captions, display order, and storefront visibility."
        actions={
          <button
            type="button"
            onClick={() => openModal(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Gallery Photo
          </button>
        }
      />

      {allGallery.length === 0 ? (
        <EmptyState icon={Images} title="No gallery items yet" description="Upload photos of recent cakes to showcase them on the storefront gallery." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {allGallery.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col text-xs">
              <div className="aspect-[4/3] relative bg-slate-100">
                <SafeImage src={item.image} alt={item.caption} className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-900/75 text-white text-[10px] font-bold">
                  #{item.sortOrder}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <p className="text-slate-700 line-clamp-2">{item.caption || 'No caption'}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleVisibility(item)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${
                      item.isVisible !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.isVisible !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {item.isVisible !== false ? 'Visible' : 'Hidden'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => openModal(item)} className="px-2.5 py-1 rounded-lg border border-slate-200 font-semibold">
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(item)}
                      className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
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
              <h3 className="text-base font-bold text-slate-900">{editingId ? 'Edit Gallery Item' : 'Add Gallery Photo'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <ImageUploader value={form.image} subFolder="gallery" label="Gallery Photo *" onChange={(url) => setForm({ ...form, image: url })} />
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Caption</label>
              <textarea rows={2} value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-600 mb-1">Likes</label>
                <input type="number" min="0" value={form.likes} onChange={(e) => setForm({ ...form, likes: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Comments</label>
                <input type="number" min="0" value={form.comments} onChange={(e) => setForm({ ...form, comments: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Sort Order</label>
                <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white font-semibold">
                {saving ? 'Saving...' : 'Save Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmDelete)}
        title="Delete Gallery Photo?"
        message="Remove this photo from your storefront gallery?"
        confirmLabel="Delete Photo"
        destructive
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
