import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../config/firebase.js';
import {
  DEFAULT_BESPOKE_OPTIONS,
  DEFAULT_CATEGORIES,
  DEFAULT_DELIVERY_SETTINGS,
  DEFAULT_GALLERY,
  DEFAULT_HOMEPAGE_CONFIG,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
} from '../config/layoutConfig.js';
import { DEFAULT_ROLES } from '../config/navigationConfig.js';
import { DEFAULT_STORE_CONFIG } from '../config/storeConfig.js';
import { DEFAULT_THEME_CONFIG } from '../config/themeConfig.js';
import { logActivity } from './activityService.js';

export async function fetchStorefrontBundle() {
  const safeGet = async (col, id) => {
    try {
      const snap = await getDoc(doc(db, col, id));
      return snap.exists() ? snap.data() : null;
    } catch {
      return null;
    }
  };

  const [business, themeDoc, homepageDoc, bespokeDoc, deliveryDoc] = await Promise.all([
    safeGet('business', 'default'),
    safeGet('themes', 'default'),
    safeGet('homepage', 'default'),
    safeGet('bespokeOptions', 'default'),
    safeGet('deliverySettings', 'default'),
  ]);

  return { business, themeDoc, homepageDoc, bespokeDoc, deliveryDoc };
}

export async function saveBusinessSettings(businessData) {
  try {
    const payload = {
      ...DEFAULT_STORE_CONFIG,
      ...businessData,
      storeId: businessData.storeId || DEFAULT_STORE_CONFIG.storeId,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'business', 'default'), payload, { merge: true });
    await logActivity({
      action: 'Updated business settings',
      entityType: 'business',
      entityId: 'default',
      details: payload.storeName,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'business/default');
  }
}

export async function saveThemeDraft(draftTheme, currentThemeDoc) {
  try {
    const payload = {
      published: currentThemeDoc?.published || DEFAULT_THEME_CONFIG,
      draft: draftTheme,
      previousPublished: currentThemeDoc?.previousPublished || DEFAULT_THEME_CONFIG,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'themes', 'default'), payload);
    await logActivity({ action: 'Saved theme draft', entityType: 'themes', entityId: 'default', details: draftTheme.presetId });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'themes/default');
  }
}

export async function publishTheme(draftTheme, currentPublishedTheme) {
  try {
    const payload = {
      published: draftTheme,
      draft: draftTheme,
      previousPublished: currentPublishedTheme || DEFAULT_THEME_CONFIG,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'themes', 'default'), payload);
    await logActivity({ action: 'Published storefront theme', entityType: 'themes', entityId: 'default', details: draftTheme.presetId });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'themes/default');
  }
}

export async function restorePreviousTheme(currentThemeDoc) {
  const backup = currentThemeDoc?.previousPublished || DEFAULT_THEME_CONFIG;
  return publishTheme(backup, currentThemeDoc?.published || DEFAULT_THEME_CONFIG);
}

export async function resetThemeToDefaults(currentPublishedTheme) {
  return publishTheme(DEFAULT_THEME_CONFIG, currentPublishedTheme);
}

export async function saveHomepageDraft(draftHomepage, currentHomepageDoc) {
  try {
    const payload = {
      published: currentHomepageDoc?.published || DEFAULT_HOMEPAGE_CONFIG,
      draft: draftHomepage,
      previousPublished: currentHomepageDoc?.previousPublished || DEFAULT_HOMEPAGE_CONFIG,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'homepage', 'default'), payload);
    await logActivity({ action: 'Saved homepage draft', entityType: 'homepage', entityId: 'default' });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'homepage/default');
  }
}

export async function publishHomepage(draftHomepage, currentPublishedHomepage) {
  try {
    const payload = {
      published: draftHomepage,
      draft: draftHomepage,
      previousPublished: currentPublishedHomepage || DEFAULT_HOMEPAGE_CONFIG,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'homepage', 'default'), payload);
    await logActivity({ action: 'Published homepage layout', entityType: 'homepage', entityId: 'default' });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'homepage/default');
  }
}

export async function saveBespokeOptions(bespokeData) {
  try {
    await setDoc(doc(db, 'bespokeOptions', 'default'), {
      ...bespokeData,
      updatedAt: serverTimestamp(),
    });
    await logActivity({ action: 'Updated bespoke builder options', entityType: 'bespokeOptions', entityId: 'default' });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'bespokeOptions/default');
  }
}

export async function saveDeliverySettings(deliveryData) {
  try {
    await setDoc(doc(db, 'deliverySettings', 'default'), {
      ...deliveryData,
      updatedAt: serverTimestamp(),
    });
    await logActivity({ action: 'Updated delivery & pickup settings', entityType: 'deliverySettings', entityId: 'default' });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'deliverySettings/default');
  }
}

/**
 * Reviews CRUD
 */
export async function fetchReviews(onlyApproved = false) {
  try {
    const snap = await getDocs(collection(db, 'reviews'));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return onlyApproved ? list.filter((r) => r.status === 'approved') : list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
    return [];
  }
}

export async function submitCustomerReview(reviewData, autoApprove = false) {
  const id = `rev-${Date.now().toString(36)}`;
  try {
    await setDoc(doc(db, 'reviews', id), {
      name: String(reviewData.name || '').trim().slice(0, 100),
      location: String(reviewData.location || 'Lagos').trim().slice(0, 100),
      rating: Math.min(5, Math.max(1, Number(reviewData.rating || 5))),
      comment: String(reviewData.comment || '').trim().slice(0, 1200),
      cakeOrdered: String(reviewData.cakeOrdered || 'Custom Cake').trim().slice(0, 140),
      avatar: String(reviewData.avatar || '').slice(0, 600),
      status: autoApprove ? 'approved' : 'pending',
      date: new Date().toISOString().split('T')[0],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
    return null;
  }
}

export async function saveAdminReview(reviewData, existingId = null) {
  const id = existingId || `rev-${Date.now().toString(36)}`;
  try {
    const payload = {
      name: String(reviewData.name || '').trim().slice(0, 100),
      location: String(reviewData.location || '').trim().slice(0, 100),
      rating: Math.min(5, Math.max(1, Number(reviewData.rating || 5))),
      comment: String(reviewData.comment || '').trim().slice(0, 1200),
      cakeOrdered: String(reviewData.cakeOrdered || '').trim().slice(0, 140),
      avatar: String(reviewData.avatar || '').slice(0, 600),
      status: reviewData.status || 'approved',
      date: reviewData.date || new Date().toISOString().split('T')[0],
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, 'reviews', id), payload);
    } else {
      await setDoc(doc(db, 'reviews', id), { ...payload, createdAt: serverTimestamp() });
    }
    await logActivity({ action: existingId ? 'Updated review' : 'Added review', entityType: 'review', entityId: id, details: payload.name });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `reviews/${id}`);
    return null;
  }
}

export async function deleteReview(reviewId) {
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
    await logActivity({ action: 'Deleted review', entityType: 'review', entityId: reviewId });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
  }
}

/**
 * Gallery CRUD
 */
export async function fetchGallery(onlyVisible = false) {
  try {
    const q = query(collection(db, 'gallery'), orderBy('sortOrder', 'asc'));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return onlyVisible ? list.filter((g) => g.isVisible) : list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'gallery');
    return [];
  }
}

export async function saveGalleryItem(item, existingId = null) {
  const id = existingId || `gal-${Date.now().toString(36)}`;
  try {
    const payload = {
      image: String(item.image || '').slice(0, 600),
      caption: String(item.caption || '').slice(0, 600),
      likes: Number(item.likes ?? 0),
      comments: Number(item.comments ?? 0),
      sortOrder: Number(item.sortOrder ?? 1),
      isVisible: Boolean(item.isVisible ?? true),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, 'gallery', id), payload);
    } else {
      await setDoc(doc(db, 'gallery', id), { ...payload, createdAt: serverTimestamp() });
    }
    await logActivity({ action: existingId ? 'Updated gallery item' : 'Added gallery item', entityType: 'gallery', entityId: id });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gallery/${id}`);
    return null;
  }
}

export async function deleteGalleryItem(galleryId) {
  try {
    await deleteDoc(doc(db, 'gallery', galleryId));
    await logActivity({ action: 'Deleted gallery item', entityType: 'gallery', entityId: galleryId });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${galleryId}`);
  }
}

/**
 * Promotions CRUD
 */
export async function fetchPromotions() {
  try {
    const snap = await getDocs(collection(db, 'promotions'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'promotions');
    return [];
  }
}

export async function savePromotion(promoData, existingId = null) {
  const code = String(promoData.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!code || code.length < 2) throw new Error('Promo code must be at least 2 alphanumeric characters.');
  const id = existingId || code;
  try {
    const payload = {
      code,
      description: String(promoData.description || '').slice(0, 300),
      discountType: promoData.discountType === 'fixed' ? 'fixed' : 'percentage',
      value: Math.max(0, Number(promoData.value || 0)),
      minOrderNGN: Math.max(0, Number(promoData.minOrderNGN || 0)),
      minOrderGBP: Math.max(0, Number(promoData.minOrderGBP || 0)),
      minOrderUSD: Math.max(0, Number(promoData.minOrderUSD || 0)),
      startDate: String(promoData.startDate || '').slice(0, 30),
      endDate: String(promoData.endDate || '').slice(0, 30),
      usageLimit: Math.max(0, Number(promoData.usageLimit || 0)),
      usageCount: Math.max(0, Number(promoData.usageCount || 0)),
      isActive: Boolean(promoData.isActive ?? true),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, 'promotions', id), payload);
    } else {
      await setDoc(doc(db, 'promotions', id), { ...payload, createdAt: serverTimestamp() });
    }
    await logActivity({ action: existingId ? 'Updated promotion' : 'Created promotion', entityType: 'promotion', entityId: id, details: code });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `promotions/${id}`);
    return null;
  }
}

export async function deletePromotion(promoId) {
  try {
    await deleteDoc(doc(db, 'promotions', promoId));
    await logActivity({ action: 'Deleted promotion', entityType: 'promotion', entityId: promoId });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `promotions/${promoId}`);
  }
}

/**
 * Explicit Owner Starter Initialization & Separated Reset Capabilities
 * Never touches real `orders` or `customers`.
 */
export async function initializeStarterStorefrontData() {
  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'business', 'default'), {
      ...DEFAULT_STORE_CONFIG,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'themes', 'default'), {
      published: DEFAULT_THEME_CONFIG,
      draft: DEFAULT_THEME_CONFIG,
      previousPublished: DEFAULT_THEME_CONFIG,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'homepage', 'default'), {
      published: DEFAULT_HOMEPAGE_CONFIG,
      draft: DEFAULT_HOMEPAGE_CONFIG,
      previousPublished: DEFAULT_HOMEPAGE_CONFIG,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'bespokeOptions', 'default'), {
      ...DEFAULT_BESPOKE_OPTIONS,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'deliverySettings', 'default'), {
      ...DEFAULT_DELIVERY_SETTINGS,
      updatedAt: serverTimestamp(),
    });

    DEFAULT_CATEGORIES.forEach((cat) => {
      batch.set(doc(db, 'categories', cat.id), {
        ...cat,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    DEFAULT_PRODUCTS.forEach((prod) => {
      const { id, ...rest } = prod;
      batch.set(doc(db, 'products', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    DEFAULT_REVIEWS.forEach((rev) => {
      const { id, ...rest } = rev;
      batch.set(doc(db, 'reviews', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    DEFAULT_GALLERY.forEach((gal) => {
      const { id, ...rest } = gal;
      batch.set(doc(db, 'gallery', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    DEFAULT_ROLES.forEach((role) => {
      const { id, ...rest } = role;
      batch.set(doc(db, 'roles', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
    await logActivity({
      action: 'Initialized starter storefront catalog and configuration',
      entityType: 'system',
      entityId: 'starter-seed',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'starter-seed');
  }
}

/**
 * Content Reset: Removes demonstration products/reviews/gallery/categories without deleting orders or customers.
 */
export async function resetDemonstrationContent() {
  try {
    const collectionsToClear = ['products', 'categories', 'reviews', 'gallery'];
    for (const colName of collectionsToClear) {
      const snap = await getDocs(collection(db, colName));
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      if (!snap.empty) await batch.commit();
    }
    await logActivity({
      action: 'Cleared storefront catalog & media content (orders and customers preserved)',
      entityType: 'system',
      entityId: 'content-reset',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'content-reset');
  }
}

/**
 * Configuration Reset: Restores business, delivery, and bespoke settings to storeConfig defaults.
 */
export async function resetConfigurationDefaults() {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'business', 'default'), {
      ...DEFAULT_STORE_CONFIG,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'homepage', 'default'), {
      published: DEFAULT_HOMEPAGE_CONFIG,
      draft: DEFAULT_HOMEPAGE_CONFIG,
      previousPublished: DEFAULT_HOMEPAGE_CONFIG,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'bespokeOptions', 'default'), {
      ...DEFAULT_BESPOKE_OPTIONS,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'deliverySettings', 'default'), {
      ...DEFAULT_DELIVERY_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    await logActivity({
      action: 'Restored default business & storefront configuration',
      entityType: 'system',
      entityId: 'config-reset',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'config-reset');
  }
}
