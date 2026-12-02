import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Cake,
  Copy,
  Edit3,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { ImageUploader } from "../../components/shared/ImageUploader.jsx";
import { SafeImage } from "../../components/shared/SafeImage.jsx";
import {
  deleteProduct,
  duplicateProduct,
  saveProduct,
} from "../../services/productService.js";
import {
  formatPrice,
  getProductStartingPrice,
} from "../../utils/formatters.js";
import {
  ConfirmModal,
  EmptyState,
  PaginationControls,
  SectionHeader,
} from "../components/AdminUi.jsx";

const PAGE_SIZE = 8;
const DIETARY_OPTIONS = ["eggless", "vegan", "gluten-free", "nut-free"];

function createEmptyProduct(categories) {
  const defaultCat = categories[0] || { id: "signature", name: "Signature" };
  return {
    name: "",
    categoryId: defaultCat.id,
    categoryName: defaultCat.name,
    shortDescription: "",
    fullDescription: "",
    priceNGN: 0,
    priceGBP: 0,
    priceUSD: 0,
    discountPriceNGN: 0,
    discountPriceGBP: 0,
    discountPriceUSD: 0,
    images: [],
    primaryImage: "",
    badge: "",
    servingSize: "",
    flavorNotes: ["Madagascar Vanilla", "Red Velvet"],
    dietary: [],
    variations: [],
    sizeOptions: [],
    isFeatured: true,
    isPopular: false,
    isNew: false,
    isAvailable: true,
    isSoldOut: false,
    trackStock: false,
    stockQuantity: 10,
    lowStockThreshold: 3,
    preparationTime: "24–48 hours notice",
    minOrderQuantity: 1,
    sortOrder: 10,
  };
}

export function AdminProducts({
  products = [],
  categories = [],
  storeConfig,
  isCatalogUsingFallback,
  hasPermission,
  onShowToast,
}) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("sortOrder");
  const [page, setPage] = useState(1);

  const [editingId, setEditingId] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(() => createEmptyProduct(categories));
  const [flavorInput, setFlavorInput] = useState("");
  const [saving, setSaving] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (categoryFilter !== "ALL" && p.categoryId !== categoryFilter)
          return false;
        if (
          statusFilter === "available" &&
          (p.isAvailable === false || p.isSoldOut)
        )
          return false;
        if (statusFilter === "soldout" && !p.isSoldOut) return false;
        if (statusFilter === "featured" && !p.isFeatured) return false;
        if (!q) return true;
        return (
          (p.name || "").toLowerCase().includes(q) ||
          (p.shortDescription || "").toLowerCase().includes(q) ||
          (p.categoryName || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "price-desc")
          return (
            getProductStartingPrice(b, "NGN", storeConfig) -
            getProductStartingPrice(a, "NGN", storeConfig)
          );
        if (sortBy === "price-asc")
          return (
            getProductStartingPrice(a, "NGN", storeConfig) -
            getProductStartingPrice(b, "NGN", storeConfig)
          );
        if (sortBy === "name")
          return (a.name || "").localeCompare(b.name || "");
        return Number(a.sortOrder || 0) - Number(b.sortOrder || 0);
      });
  }, [products, search, categoryFilter, statusFilter, sortBy, storeConfig]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => {
    setEditingId(null);
    setForm(createEmptyProduct(categories));
    setEditorOpen(true);
  };

  const openEdit = (prod) => {
    setEditingId(prod.id);
    setForm({
      ...createEmptyProduct(categories),
      ...prod,
      images: Array.isArray(prod.images)
        ? prod.images
        : prod.primaryImage
        ? [prod.primaryImage]
        : [],
      flavorNotes: Array.isArray(prod.flavorNotes) ? prod.flavorNotes : [],
      dietary: Array.isArray(prod.dietary) ? prod.dietary : [],
      variations: [],
      sizeOptions: Array.isArray(prod.sizeOptions)
        ? prod.sizeOptions.map((option, index) => ({
            id: option.id || `size-${index}`,
            size: option.size || option.label || "",
            tiers: String(option.tiers ?? ""),
            servingSize: option.servingSize || "",
            priceNGN: Number(option.priceNGN || 0),
            priceGBP: Number(option.priceGBP || 0),
            priceUSD: Number(option.priceUSD || 0),
            discountPriceNGN: Number(option.discountPriceNGN || 0),
            discountPriceGBP: Number(option.discountPriceGBP || 0),
            discountPriceUSD: Number(option.discountPriceUSD || 0),
            enabled: option.enabled !== false,
          }))
        : [],
    });
    setEditorOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      onShowToast?.("Product name is required.");
      return;
    }
    const enabledSizeOptions = (form.sizeOptions || []).filter(
      (option) => option.enabled !== false
    );
    const incompleteSize = enabledSizeOptions.find(
      (option) =>
        !String(option.size || "").trim() || Number(option.priceNGN || 0) <= 0
    );
    if (incompleteSize) {
      onShowToast?.(
        "Every enabled size option needs a size description and a price greater than zero in NGN."
      );
      return;
    }
    setSaving(true);
    try {
      const cat = categories.find((c) => c.id === form.categoryId);
      const payload = {
        ...form,
        categoryName: cat?.name || form.categoryName || "Signature",
      };
      await saveProduct(payload, editingId);
      onShowToast?.(
        editingId ? `Updated "${form.name}".` : `Created "${form.name}".`
      );
      setEditorOpen(false);
    } catch (err) {
      onShowToast?.(err?.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (prod) => {
    try {
      await duplicateProduct(prod);
      onShowToast?.(`Duplicated "${prod.name}".`);
    } catch (err) {
      onShowToast?.(err?.message || "Unable to duplicate product.");
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      await deleteProduct(confirmDelete.id, confirmDelete.name);
      onShowToast?.(`Deleted "${confirmDelete.name}".`);
      setConfirmDelete(null);
    } catch (err) {
      onShowToast?.(err?.message || "Unable to delete product.");
    } finally {
      setSaving(false);
    }
  };

  const addImageToForm = (url) => {
    if (!url) return;
    setForm((prev) => {
      const nextImages = prev.images.includes(url)
        ? prev.images
        : [...prev.images, url];
      return {
        ...prev,
        images: nextImages,
        primaryImage: prev.primaryImage || nextImages[0] || "",
      };
    });
  };

  const moveImage = (idx, dir) => {
    setForm((prev) => {
      const arr = [...prev.images];
      const target = idx + dir;
      if (target < 0 || target >= arr.length) return prev;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      return { ...prev, images: arr };
    });
  };

  const removeImage = (url) => {
    setForm((prev) => {
      const next = prev.images.filter((img) => img !== url);
      return {
        ...prev,
        images: next,
        primaryImage:
          prev.primaryImage === url ? next[0] || "" : prev.primaryImage,
      };
    });
  };

  const toggleDietary = (tag) => {
    setForm((prev) => ({
      ...prev,
      dietary: prev.dietary.includes(tag)
        ? prev.dietary.filter((d) => d !== tag)
        : [...prev.dietary, tag],
    }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Products & Cake Catalog"
        subtitle="Manage multi-currency pricing, Cloudinary imagery, sizes, flavors, dietary tags, and stock availability."
        actions={
          hasPermission("create_products") && (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold">
              <Plus className="w-4 h-4" />
              Add New Product
            </button>
          )
        }
      />

      {isCatalogUsingFallback && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
          Showing starter preview products. Initialize the starter catalog from
          Overview/Settings or add a new product to save changes directly to
          Firestore.
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search cake name, category, or description..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#944552]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white">
          <option value="ALL">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white">
          <option value="ALL">All Statuses</option>
          <option value="available">Available</option>
          <option value="soldout">Sold Out</option>
          <option value="featured">Featured Only</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white">
          <option value="sortOrder">Display Order</option>
          <option value="name">Name A–Z</option>
          <option value="price-desc">Price High–Low</option>
          <option value="price-asc">Price Low–High</option>
        </select>
      </div>

      {/* Product List */}
      {paged.length === 0 ? (
        <EmptyState
          icon={Cake}
          title="No products match your filters"
          description="Try clearing the search query or create a new cake product."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Cake</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">
                    Prices (NGN / GBP / USD)
                  </th>
                  <th className="py-3 px-4 font-semibold">Flags & Stock</th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paged.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={p.primaryImage || p.images?.[0]}
                          alt={p.name}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate max-w-[220px]">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate max-w-[220px]">
                            {p.servingSize} • {p.preparationTime || "24–48h"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700">
                      {p.categoryName || p.categoryId}
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      <p className="font-bold text-slate-900">
                        {formatPrice(
                          getProductStartingPrice(p, "NGN", storeConfig),
                          "NGN",
                          storeConfig
                        )}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {formatPrice(p.priceGBP, "GBP", storeConfig)} •{" "}
                        {formatPrice(p.priceUSD, "USD", storeConfig)}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {p.isSoldOut ? (
                          <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-[10px] font-semibold">
                            Sold Out
                          </span>
                        ) : p.isAvailable === false ? (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                            Hidden
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                            Live
                          </span>
                        )}
                        {p.isFeatured && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-semibold">
                            Featured
                          </span>
                        )}
                        {p.trackStock && (
                          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                            Stock: {p.stockQuantity}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {hasPermission("edit_products") && (
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                            title="Edit Product">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {hasPermission("create_products") && (
                          <button
                            type="button"
                            onClick={() => handleDuplicate(p)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                            title="Duplicate Product">
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {hasPermission("delete_products") &&
                          !isCatalogUsingFallback && (
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(p)}
                              className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
                              title="Delete Product">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <PaginationControls
              page={page}
              totalPages={totalPages}
              totalItems={filtered.length}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* Product Editor Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId
                  ? `Edit Product — ${form.name}`
                  : "Create New Cake Product"}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-xs">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Product Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm({ ...form, categoryId: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Short Card Description
                  </label>
                  <textarea
                    rows={2}
                    value={form.shortDescription}
                    onChange={(e) =>
                      setForm({ ...form, shortDescription: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Full Modal Description
                  </label>
                  <textarea
                    rows={2}
                    value={form.fullDescription}
                    onChange={(e) =>
                      setForm({ ...form, fullDescription: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              {/* Base pricing is used only when the product has no size options. */}
              {form.sizeOptions.length === 0 && (
                <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/70">
                  <h4 className="font-bold text-slate-800">
                    Base Product Pricing
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    These prices apply when this product does not have
                    size-specific options. Add size options below to set a
                    separate price for each cake size and tier combination.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      ["priceNGN", "Price (NGN)", 1],
                      ["priceGBP", "Price (GBP, 0 = convert)", 0.5],
                      ["priceUSD", "Price (USD, 0 = convert)", 0.5],
                      ["discountPriceNGN", "Discount NGN (0 = none)", 1],
                      ["discountPriceGBP", "Discount GBP", 0.5],
                      ["discountPriceUSD", "Discount USD", 0.5],
                    ].map(([field, label, step]) => (
                      <div key={field}>
                        <label className="block text-slate-600 mb-1">
                          {label}
                        </label>
                        <input
                          type="number"
                          min="0"
                          step={step}
                          value={form[field] ?? 0}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              [field]: Number(e.target.value),
                            }))
                          }
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom size, tier and price options */}
              <div className="rounded-xl border border-slate-200 p-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-slate-800">
                      Custom Size &amp; Tier Pricing
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Add as many options as this product needs. Enter the exact
                      size, tiers and prices. No automatic price calculations
                      are used.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        priceNGN: 0,
                        priceGBP: 0,
                        priceUSD: 0,
                        discountPriceNGN: 0,
                        discountPriceGBP: 0,
                        discountPriceUSD: 0,
                        sizeOptions: [
                          ...prev.sizeOptions,
                          {
                            id: `size-${Date.now()}`,
                            size: "",
                            tiers: "1",
                            servingSize: "",
                            priceNGN: 0,
                            priceGBP: 0,
                            priceUSD: 0,
                            discountPriceNGN: 0,
                            discountPriceGBP: 0,
                            discountPriceUSD: 0,
                            enabled: true,
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#944552] text-white font-semibold shrink-0">
                    <Plus className="w-3.5 h-3.5" /> Add Size Option
                  </button>
                </div>

                {form.sizeOptions.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-slate-500">
                    No custom sizes added. Customers will see the base product
                    price without a size selector.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {form.sizeOptions.map((option, index) => (
                      <div
                        key={option.id || index}
                        className="rounded-xl border border-slate-200 p-3 sm:p-4 space-y-3 bg-slate-50/60">
                        <div className="flex items-center justify-between gap-2">
                          <h5 className="font-bold text-slate-800">
                            Size option {index + 1}
                          </h5>
                          <div className="flex items-center gap-3">
                            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600">
                              <input
                                type="checkbox"
                                checked={option.enabled !== false}
                                onChange={(e) =>
                                  setForm((prev) => ({
                                    ...prev,
                                    sizeOptions: prev.sizeOptions.map(
                                      (item, i) =>
                                        i === index
                                          ? {
                                              ...item,
                                              enabled: e.target.checked,
                                            }
                                          : item
                                    ),
                                  }))
                                }
                              />{" "}
                              Available
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  sizeOptions: prev.sizeOptions.filter(
                                    (_, i) => i !== index
                                  ),
                                }))
                              }
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                              aria-label="Remove size option">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-slate-600 mb-1">
                              Cake size / description *
                            </label>
                            <input
                              required
                              type="text"
                              placeholder={
                                "e.g. 5 inches, 6 × 8 inches, Heart-shaped 7 inches"
                              }
                              value={option.size}
                              onChange={(e) =>
                                setForm((prev) => ({
                                  ...prev,
                                  sizeOptions: prev.sizeOptions.map((item, i) =>
                                    i === index
                                      ? { ...item, size: e.target.value }
                                      : item
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-600 mb-1">
                              Number of tiers
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. 1, 2, 3 tiers"
                              value={option.tiers}
                              onChange={(e) =>
                                setForm((prev) => ({
                                  ...prev,
                                  sizeOptions: prev.sizeOptions.map((item, i) =>
                                    i === index
                                      ? { ...item, tiers: e.target.value }
                                      : item
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-600 mb-1">
                              Servings (optional)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Serves 10–15"
                              value={option.servingSize}
                              onChange={(e) =>
                                setForm((prev) => ({
                                  ...prev,
                                  sizeOptions: prev.sizeOptions.map((item, i) =>
                                    i === index
                                      ? { ...item, servingSize: e.target.value }
                                      : item
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {[
                            ["priceNGN", "Price (NGN)", 1],
                            ["priceGBP", "Price (GBP, 0 = convert)", 0.5],
                            ["priceUSD", "Price (USD, 0 = convert)", 0.5],
                          ].map(([field, label, step]) => (
                            <div key={field}>
                              <label className="block text-slate-600 mb-1">
                                {label} *
                              </label>
                              <input
                                required
                                type="number"
                                min="0"
                                step={step}
                                value={option[field] ?? 0}
                                onChange={(e) =>
                                  setForm((prev) => ({
                                    ...prev,
                                    sizeOptions: prev.sizeOptions.map(
                                      (item, i) =>
                                        i === index
                                          ? {
                                              ...item,
                                              [field]: Number(e.target.value),
                                            }
                                          : item
                                    ),
                                  }))
                                }
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                              />
                            </div>
                          ))}
                        </div>
                        <details className="text-[11px] text-slate-600">
                          <summary className="cursor-pointer font-semibold">
                            Optional promotional prices
                          </summary>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
                            {[
                              ["discountPriceNGN", "Discount NGN"],
                              ["discountPriceGBP", "Discount GBP"],
                              ["discountPriceUSD", "Discount USD"],
                            ].map(([field, label]) => (
                              <div key={field}>
                                <label className="block mb-1">
                                  {label} (0 = none)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.5"
                                  value={option[field] ?? 0}
                                  onChange={(e) =>
                                    setForm((prev) => ({
                                      ...prev,
                                      sizeOptions: prev.sizeOptions.map(
                                        (item, i) =>
                                          i === index
                                            ? {
                                                ...item,
                                                [field]: Number(e.target.value),
                                              }
                                            : item
                                      ),
                                    }))
                                  }
                                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                                />
                              </div>
                            ))}
                          </div>
                        </details>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Multi-Image Cloudinary Uploader */}
              <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                <h4 className="font-bold text-slate-800">
                  Product Images (Multi-Image & Primary Selection)
                </h4>
                <ImageUploader
                  subFolder="products"
                  label="Add Photo via Cloudinary or HTTPS URL"
                  onChange={(url) => addImageToForm(url)}
                />
                {form.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {form.images.map((imgUrl, idx) => {
                      const isPrimary = form.primaryImage === imgUrl;
                      return (
                        <div
                          key={imgUrl + idx}
                          className={`rounded-xl border p-2 space-y-2 ${
                            isPrimary
                              ? "border-[#944552] bg-rose-50/40"
                              : "border-slate-200"
                          }`}>
                          <SafeImage
                            src={imgUrl}
                            alt={form.name}
                            className="w-full h-24 object-cover rounded-lg"
                          />
                          <div className="flex items-center justify-between gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setForm({ ...form, primaryImage: imgUrl })
                              }
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold ${
                                isPrimary
                                  ? "bg-[#944552] text-white"
                                  : "bg-slate-100 text-slate-700"
                              }`}>
                              <Star className="w-3 h-3" />
                              {isPrimary ? "Primary" : "Set Main"}
                            </button>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => moveImage(idx, -1)}
                                className="p-1 hover:bg-slate-100 rounded">
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveImage(idx, 1)}
                                className="p-1 hover:bg-slate-100 rounded">
                                <ArrowDown className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeImage(imgUrl)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded">
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Metadata, Flavors, Variations & Dietary */}
              <div
                className={`grid grid-cols-1 ${
                  form.sizeOptions.length === 0
                    ? "md:grid-cols-3"
                    : "md:grid-cols-2"
                } gap-4`}>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Badge (optional)
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) =>
                      setForm({ ...form, badge: e.target.value })
                    }
                    placeholder="Bestseller, Luxury, New..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                {form.sizeOptions.length === 0 && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Serving Size Label (optional)
                    </label>
                    <input
                      type="text"
                      value={form.servingSize || ""}
                      onChange={(e) =>
                        setForm({ ...form, servingSize: e.target.value })
                      }
                      placeholder="e.g. Serves 10–12"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    />
                  </div>
                )}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Preparation Notice
                  </label>
                  <input
                    type="text"
                    value={form.preparationTime}
                    onChange={(e) =>
                      setForm({ ...form, preparationTime: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              {/* Flavor Notes & Variations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 p-3 space-y-2">
                  <label className="block font-semibold text-slate-700">
                    Flavor Options
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={flavorInput}
                      onChange={(e) => setFlavorInput(e.target.value)}
                      placeholder="Add flavor..."
                      className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!flavorInput.trim()) return;
                        setForm((p) => ({
                          ...p,
                          flavorNotes: [...p.flavorNotes, flavorInput.trim()],
                        }));
                        setFlavorInput("");
                      }}
                      className="px-3 py-1.5 bg-slate-900 text-white rounded-lg font-semibold">
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {form.flavorNotes.map((f, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-[#944552]">
                        {f}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              flavorNotes: p.flavorNotes.filter(
                                (_, idx) => idx !== i
                              ),
                            }))
                          }>
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dietary Tags & Visibility Toggles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 p-3 space-y-2">
                  <label className="block font-semibold text-slate-700">
                    Dietary Tags
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DIETARY_OPTIONS.map((tag) => (
                      <label
                        key={tag}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.dietary.includes(tag)}
                          onChange={() => toggleDietary(tag)}
                        />
                        <span className="capitalize">{tag}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-3 space-y-2">
                  <label className="block font-semibold text-slate-700">
                    Display & Inventory Flags
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      ["isAvailable", "Visible on Storefront"],
                      ["isFeatured", "Featured"],
                      ["isPopular", "Popular"],
                      ["isNew", "New Arrival"],
                      ["isSoldOut", "Mark Sold Out"],
                      ["trackStock", "Track Stock Qty"],
                    ].map(([key, label]) => (
                      <label
                        key={key}
                        className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(form[key])}
                          onChange={(e) =>
                            setForm({ ...form, [key]: e.target.checked })
                          }
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stockQuantity}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        stockQuantity: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">
                    Low Stock Alert
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.lowStockThreshold}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        lowStockThreshold: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">
                    Min Order Qty
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.minOrderQuantity}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        minOrderQuantity: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm({ ...form, sortOrder: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700">
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold disabled:opacity-60">
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Product"
                  : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmDelete)}
        title="Delete Product?"
        message={`Remove "${
          confirmDelete?.name || ""
        }" from the catalog? Existing past orders keep their immutable item snapshots.`}
        confirmLabel="Delete Product"
        destructive
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
