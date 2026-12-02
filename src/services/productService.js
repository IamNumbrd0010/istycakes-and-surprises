import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../config/firebase.js";
import { slugify } from "../utils/formatters.js";
import { logActivity } from "./activityService.js";

/**
 * Fetches all categories ordered by sortOrder.
 */
export async function fetchCategories() {
  try {
    const q = query(collection(db, "categories"), orderBy("sortOrder", "asc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "categories");
    return [];
  }
}

export async function saveCategory(categoryData, existingId = null) {
  const id = existingId || slugify(categoryData.slug || categoryData.name);
  const ref = doc(db, "categories", id);
  const payload = {
    name: String(categoryData.name || "")
      .trim()
      .slice(0, 100),
    slug: slugify(categoryData.slug || categoryData.name).slice(0, 100),
    description: String(categoryData.description || "").slice(0, 500),
    image: String(categoryData.image || "").slice(0, 600),
    sortOrder: Number(categoryData.sortOrder ?? 1),
    isVisible: Boolean(categoryData.isVisible ?? true),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(ref, payload);
      await logActivity({
        action: "Updated category",
        entityType: "category",
        entityId: id,
        details: payload.name,
      });
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      await logActivity({
        action: "Created category",
        entityType: "category",
        entityId: id,
        details: payload.name,
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      `categories/${id}`
    );
    return null;
  }
}

/**
 * Deletes a category safely. Reassigns any associated products first if targetCategoryId is supplied.
 */
export async function deleteCategorySafely(
  categoryId,
  reassignToCategory = null
) {
  try {
    const productsSnap = await getDocs(collection(db, "products"));
    const affectedProducts = productsSnap.docs.filter(
      (d) => d.data().categoryId === categoryId
    );

    if (affectedProducts.length > 0 && !reassignToCategory) {
      throw new Error(
        `This category has ${affectedProducts.length} product(s). Please choose a category to reassign them to first.`
      );
    }

    const batch = writeBatch(db);
    affectedProducts.forEach((pDoc) => {
      batch.update(pDoc.ref, {
        categoryId: reassignToCategory.id,
        categoryName: reassignToCategory.name,
        updatedAt: serverTimestamp(),
      });
    });
    batch.delete(doc(db, "categories", categoryId));
    await batch.commit();

    await logActivity({
      action: "Deleted category",
      entityType: "category",
      entityId: categoryId,
      details: reassignToCategory
        ? `Reassigned ${affectedProducts.length} products to ${reassignToCategory.name}`
        : "Empty category removed",
    });
  } catch (error) {
    if (error?.message?.includes("Please choose a category")) {
      throw error;
    }
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `categories/${categoryId}`
    );
  }
}

/**
 * Fetches all products ordered by sortOrder.
 */
export async function fetchProducts() {
  try {
    const q = query(collection(db, "products"), orderBy("sortOrder", "asc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "products");
    return [];
  }
}

export async function saveProduct(productData, existingId = null) {
  const id =
    existingId || `${slugify(productData.name)}-${Date.now().toString(36)}`;
  const ref = doc(db, "products", id);

  const images = Array.isArray(productData.images)
    ? productData.images.filter(Boolean).slice(0, 12)
    : [];
  const primaryImage = productData.primaryImage || images[0] || "";

  const payload = {
    name: String(productData.name || "")
      .trim()
      .slice(0, 160),
    categoryId: String(productData.categoryId || "signature").slice(0, 128),
    categoryName: String(productData.categoryName || "").slice(0, 120),
    shortDescription: String(productData.shortDescription || "").slice(0, 350),
    fullDescription: String(productData.fullDescription || "").slice(0, 2500),
    priceNGN: Number(productData.priceNGN || 0),
    priceGBP: Number(productData.priceGBP || 0),
    priceUSD: Number(productData.priceUSD || 0),
    discountPriceNGN: Number(productData.discountPriceNGN || 0),
    discountPriceGBP: Number(productData.discountPriceGBP || 0),
    discountPriceUSD: Number(productData.discountPriceUSD || 0),
    images,
    primaryImage: String(primaryImage).slice(0, 600),
    badge: String(productData.badge || "").slice(0, 60),
    servingSize: String(productData.servingSize || "").slice(0, 100),
    flavorNotes: Array.isArray(productData.flavorNotes)
      ? productData.flavorNotes.filter(Boolean).slice(0, 20)
      : [],
    dietary: Array.isArray(productData.dietary)
      ? productData.dietary.filter(Boolean).slice(0, 10)
      : [],
    // Legacy text variations are cleared. The storefront uses only priced sizeOptions.
    variations: [],
    sizeOptions: Array.isArray(productData.sizeOptions)
      ? productData.sizeOptions
          .slice(0, 50)
          .map((option, index) => ({
            id: String(option.id || `size-${index}`).slice(0, 80),
            size: String(option.size || option.label || "")
              .trim()
              .slice(0, 120),
            tiers: String(option.tiers ?? "")
              .trim()
              .slice(0, 40),
            servingSize: String(option.servingSize || "")
              .trim()
              .slice(0, 100),
            priceNGN: Math.max(0, Number(option.priceNGN || 0)),
            priceGBP: Math.max(0, Number(option.priceGBP || 0)),
            priceUSD: Math.max(0, Number(option.priceUSD || 0)),
            discountPriceNGN: Math.max(0, Number(option.discountPriceNGN || 0)),
            discountPriceGBP: Math.max(0, Number(option.discountPriceGBP || 0)),
            discountPriceUSD: Math.max(0, Number(option.discountPriceUSD || 0)),
            enabled: option.enabled !== false,
          }))
          .filter((option) => option.size)
      : [],
    isFeatured: Boolean(productData.isFeatured),
    isPopular: Boolean(productData.isPopular),
    isNew: Boolean(productData.isNew),
    isAvailable: Boolean(productData.isAvailable ?? true),
    isSoldOut: Boolean(productData.isSoldOut ?? false),
    trackStock: Boolean(productData.trackStock ?? false),
    stockQuantity: Number(productData.stockQuantity ?? 0),
    lowStockThreshold: Number(productData.lowStockThreshold ?? 3),
    preparationTime: String(
      productData.preparationTime || "24–48 hours notice"
    ).slice(0, 80),
    minOrderQuantity: Math.max(1, Number(productData.minOrderQuantity ?? 1)),
    rating: Number(productData.rating ?? 5.0),
    reviewCount: Number(productData.reviewCount ?? 0),
    sortOrder: Number(productData.sortOrder ?? 10),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(ref, payload);
      await logActivity({
        action: "Updated product",
        entityType: "product",
        entityId: id,
        details: payload.name,
      });
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      await logActivity({
        action: "Created product",
        entityType: "product",
        entityId: id,
        details: payload.name,
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      `products/${id}`
    );
    return null;
  }
}

export async function duplicateProduct(product) {
  const clone = {
    ...product,
    name: `${product.name} (Copy)`.slice(0, 160),
    sortOrder: Number(product.sortOrder || 10) + 1,
  };
  delete clone.id;
  delete clone.createdAt;
  delete clone.updatedAt;
  return saveProduct(clone, null);
}

export async function deleteProduct(productId, productName = "") {
  try {
    await deleteDoc(doc(db, "products", productId));
    await logActivity({
      action: "Deleted product",
      entityType: "product",
      entityId: productId,
      details: productName,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}
