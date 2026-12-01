import React, { useState } from 'react';
import { Edit3, Eye, EyeOff, FolderTree, Plus, Trash2, X } from 'lucide-react';
import { ImageUploader } from '../../components/shared/ImageUploader.jsx';
import { SafeImage } from '../../components/shared/SafeImage.jsx';
import { deleteCategorySafely, saveCategory } from '../../services/productService.js';
import { EmptyState, SectionHeader } from '../components/AdminUi.jsx';

export function AdminCategories({ categories = [], products = [], isCatalogUsingFallback, onShowToast }) {
  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', description: '', image: '', sortOrder: 1, isVisible: true });
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reassignTargetId, setReassignTargetId] = useState('');

  const productCountFor = (catId) => products.filter((p) => p.categoryId === catId).length;

  const openCreate = () => {
    setEditingId(null);
    setForm({
      name: '',
      slug: '',
      description: '',
      image: '',
      sortOrder: categories.length + 1,
      isVisible: true,
    });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name || '',
      slug: cat.slug || cat.id,
      description: cat.description || '',
      image: cat.image || '',
      sortOrder: Number(cat.sortOrder ?? 1),
      isVisible: cat.isVisible !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await saveCategory(form, editingId);
      onShowToast?.(editingId ? `Updated "${form.name}".` : `Created "${form.name}".`);
      setModalOpen(false);
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  const openSafeDelete = (cat) => {
    const others = categories.filter((c) => c.id !== cat.id);
    setDeleteTarget(cat);
    setReassignTargetId(others[0]?.id || '');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const count = productCountFor(deleteTarget.id);
    const reassignCat = categories.find((c) => c.id === reassignTargetId) || null;
    if (count > 0 && !reassignCat) {
      onShowToast?.('Please create another category to reassign products to before deleting this one.');
      return;
    }
    setSaving(true);
    try {
      await deleteCategorySafely(deleteTarget.id, count > 0 ? reassignCat : null);
      onShowToast?.(`Category "${deleteTarget.name}" removed safely.`);
      setDeleteTarget(null);
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to delete category.');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (cat) => {
    try {
      await saveCategory({ ...cat, isVisible: cat.isVisible === false }, cat.id);
      onShowToast?.(`"${cat.name}" ${cat.isVisible === false ? 'shown' : 'hidden'} on storefront.`);
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to update visibility.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Cake Categories"
        subtitle="Organize your storefront menu tabs, display order, and category imagery with safe product reassignment."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </button>
        }
      />

      {categories.length === 0 ? (
        <EmptyState icon={FolderTree} title="No categories yet" description="Create your first cake category to organize the catalog." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => {
            const count = productCountFor(cat.id);
            return (
              <div key={cat.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between gap-4">
                <div className="flex items-start gap-3">
                  <SafeImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 truncate">{cat.name}</h3>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        #{cat.sortOrder}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">{cat.description || 'No description'}</p>
                    <p className="text-[11px] font-semibold text-[#944552] mt-2">{count} product(s)</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                  <button
                    type="button"
                    onClick={() => toggleVisibility(cat)}
                    disabled={isCatalogUsingFallback}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium ${
                      cat.isVisible !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {cat.isVisible !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {cat.isVisible !== false ? 'Visible' : 'Hidden'}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                      title="Edit Category"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {!isCatalogUsingFallback && (
                      <button
                        type="button"
                        onClick={() => openSafeDelete(cat)}
                        className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Category Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">{editingId ? 'Edit Category' : 'New Category'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sort Order</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>

            <ImageUploader
              value={form.image}
              subFolder="categories"
              label="Category Thumbnail"
              onChange={(url) => setForm({ ...form, image: url })}
            />

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isVisible}
                onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
              />
              <span>Visible on Storefront</span>
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold">
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white font-semibold disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Safe Delete + Reassignment Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <h3 className="text-base font-bold text-slate-900">Delete Category &ldquo;{deleteTarget.name}&rdquo;?</h3>
            {productCountFor(deleteTarget.id) > 0 ? (
              <div className="space-y-3">
                <p className="text-slate-600">
                  This category currently contains <strong>{productCountFor(deleteTarget.id)} product(s)</strong>. Select a category to safely reassign them to before deletion:
                </p>
                <select
                  value={reassignTargetId}
                  onChange={(e) => setReassignTargetId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  {categories
                    .filter((c) => c.id !== deleteTarget.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
              </div>
            ) : (
              <p className="text-slate-600">This category is empty and can be deleted safely.</p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="px-4 py-2 rounded-xl bg-slate-100 font-semibold">
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold"
              >
                {saving ? 'Deleting...' : 'Confirm Safe Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
