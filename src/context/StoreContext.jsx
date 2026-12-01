import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { collection, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db, testFirestoreConnection } from '../config/firebase.js';
import {
  DEFAULT_BESPOKE_OPTIONS,
  DEFAULT_CATEGORIES,
  DEFAULT_DELIVERY_SETTINGS,
  DEFAULT_GALLERY,
  DEFAULT_HOMEPAGE_CONFIG,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
} from '../config/layoutConfig.js';
import { DEFAULT_STORE_CONFIG, getFullStoreTitle } from '../config/storeConfig.js';
import { DEFAULT_THEME_CONFIG } from '../config/themeConfig.js';

const StoreContext = createContext(null);

function deepMergeConfig(defaults, overrides) {
  if (!overrides || typeof overrides !== 'object') return defaults;
  const merged = { ...defaults };
  Object.keys(overrides).forEach((key) => {
    const val = overrides[key];
    if (val === undefined || val === null) return;
    if (
      typeof val === 'object' &&
      !Array.isArray(val) &&
      typeof defaults[key] === 'object' &&
      !Array.isArray(defaults[key]) &&
      defaults[key] !== null
    ) {
      merged[key] = deepMergeConfig(defaults[key], val);
    } else {
      merged[key] = val;
    }
  });
  return merged;
}

export function StoreProvider({ children }) {
  const [businessDoc, setBusinessDoc] = useState(null);
  const [themeDoc, setThemeDoc] = useState(null);
  const [homepageDoc, setHomepageDoc] = useState(null);
  const [bespokeDoc, setBespokeDoc] = useState(null);
  const [deliveryDoc, setDeliveryDoc] = useState(null);

  const [dbProducts, setDbProducts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [dbReviews, setDbReviews] = useState([]);
  const [dbGallery, setDbGallery] = useState([]);
  const [hasLoadedCatalog, setHasLoadedCatalog] = useState(false);

  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);

  const storagePrefix = DEFAULT_STORE_CONFIG.storeId;

  const [currency, setCurrency] = useState(() => {
    try {
      return localStorage.getItem(`${storagePrefix}_currency`) || DEFAULT_STORE_CONFIG.defaultCurrency;
    } catch {
      return DEFAULT_STORE_CONFIG.defaultCurrency;
    }
  });

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(`${storagePrefix}_cart`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(`${storagePrefix}_favorites`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const showToast = useCallback((message) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Persist cart, favorites, currency per storeId
  useEffect(() => {
    try {
      localStorage.setItem(`${storagePrefix}_cart`, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota issues
    }
  }, [cartItems, storagePrefix]);

  useEffect(() => {
    try {
      localStorage.setItem(`${storagePrefix}_favorites`, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota issues
    }
  }, [favorites, storagePrefix]);

  useEffect(() => {
    try {
      localStorage.setItem(`${storagePrefix}_currency`, currency);
    } catch {
      // Ignore storage quota issues
    }
  }, [currency, storagePrefix]);

  // Startup connection check + real-time public storefront listeners
  useEffect(() => {
    testFirestoreConnection();

    const unsubs = [];

    unsubs.push(
      onSnapshot(
        doc(db, 'business', 'default'),
        (snap) => {
          setBusinessDoc(snap.exists() ? snap.data() : null);
          setLoading(false);
        },
        () => setLoading(false)
      )
    );

    unsubs.push(
      onSnapshot(
        doc(db, 'themes', 'default'),
        (snap) => setThemeDoc(snap.exists() ? snap.data() : null),
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        doc(db, 'homepage', 'default'),
        (snap) => setHomepageDoc(snap.exists() ? snap.data() : null),
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        doc(db, 'bespokeOptions', 'default'),
        (snap) => setBespokeDoc(snap.exists() ? snap.data() : null),
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        doc(db, 'deliverySettings', 'default'),
        (snap) => setDeliveryDoc(snap.exists() ? snap.data() : null),
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'products'), orderBy('sortOrder', 'asc')),
        (snap) => {
          setDbProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          setHasLoadedCatalog(true);
        },
        () => setHasLoadedCatalog(true)
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'categories'), orderBy('sortOrder', 'asc')),
        (snap) => setDbCategories(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'reviews'),
        (snap) => setDbReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'gallery'), orderBy('sortOrder', 'asc')),
        (snap) => setDbGallery(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => {}
      )
    );

    return () => unsubs.forEach((u) => u && u());
  }, []);

  // Precedence: Firestore override -> central DEFAULT_STORE_CONFIG
  const storeConfig = useMemo(() => {
    return deepMergeConfig(DEFAULT_STORE_CONFIG, businessDoc);
  }, [businessDoc]);

  const activeTheme = useMemo(() => {
    return deepMergeConfig(DEFAULT_THEME_CONFIG, themeDoc?.published);
  }, [themeDoc]);

  const activeHomepage = useMemo(() => {
    return deepMergeConfig(DEFAULT_HOMEPAGE_CONFIG, homepageDoc?.published);
  }, [homepageDoc]);

  const bespokeOptions = useMemo(() => {
    return deepMergeConfig(DEFAULT_BESPOKE_OPTIONS, bespokeDoc);
  }, [bespokeDoc]);

  const deliverySettings = useMemo(() => {
    return deepMergeConfig(DEFAULT_DELIVERY_SETTINGS, deliveryDoc);
  }, [deliveryDoc]);

  // If Firestore products/categories/reviews/gallery have not been seeded yet, fall back gracefully to starter defaults for storefront continuity
  const isCatalogUsingFallback = hasLoadedCatalog && dbProducts.length === 0;
  const products = useMemo(() => {
    return dbProducts.length > 0 ? dbProducts : DEFAULT_PRODUCTS;
  }, [dbProducts]);

  const categories = useMemo(() => {
    return dbCategories.length > 0 ? dbCategories : DEFAULT_CATEGORIES;
  }, [dbCategories]);

  const reviews = useMemo(() => {
    if (dbReviews.length > 0) {
      return dbReviews.filter((r) => r.status === 'approved');
    }
    return DEFAULT_REVIEWS;
  }, [dbReviews]);

  const gallery = useMemo(() => {
    if (dbGallery.length > 0) {
      return dbGallery.filter((g) => g.isVisible);
    }
    return DEFAULT_GALLERY;
  }, [dbGallery]);

  // Sync browser document title, meta tags, and favicon dynamically with storeConfig
  useEffect(() => {
    const titleTemplate = storeConfig.seo?.titleTemplate || '{storeName} {storeSuffix} — Artisanal Celebration Cakes';
    const resolvedTitle = titleTemplate
      .replace(/\{storeName\}/g, storeConfig.storeName || DEFAULT_STORE_CONFIG.storeName)
      .replace(/\{storeSuffix\}/g, storeConfig.storeSuffix || '')
      .replace(/\s+/g, ' ')
      .trim();

    document.title = resolvedTitle || getFullStoreTitle(storeConfig);

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta && storeConfig.seo?.metaDescription) {
      descMeta.setAttribute('content', storeConfig.seo.metaDescription);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', resolvedTitle);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && storeConfig.seo?.metaDescription) {
      ogDesc.setAttribute('content', storeConfig.seo.metaDescription);
    }

    if (storeConfig.faviconUrl) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = storeConfig.faviconUrl;
    }
  }, [storeConfig]);

  // Cart & favorites helpers
  const addToCart = useCallback(
    (cartItem) => {
      setCartItems((prev) => [...prev, cartItem]);
      showToast(`Added "${cartItem.item?.name || 'Cake'}" to your selection.`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((cartId, newQty) => {
    if (newQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.cartId !== cartId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.cartId === cartId ? { ...item, quantity: newQty } : item))
    );
  }, []);

  const removeFromCart = useCallback(
    (cartId) => {
      setCartItems((prev) => prev.filter((item) => item.cartId !== cartId));
      showToast('Item removed from your selection.');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
    showToast('Selection tray cleared.');
  }, [showToast]);

  const toggleFavorite = useCallback(
    (productId) => {
      setFavorites((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from favourites.' : 'Saved to favourites.');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + Number(item.quantity || 1), 0),
    [cartItems]
  );

  const value = {
    loading,
    storeConfig,
    businessDoc,
    themeDoc,
    activeTheme,
    homepageDoc,
    activeHomepage,
    bespokeOptions,
    deliverySettings,
    products,
    dbProducts,
    isCatalogUsingFallback,
    categories,
    dbCategories,
    reviews,
    gallery,
    currency,
    setCurrency,
    cartItems,
    cartCount,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    favorites,
    toggleFavorite,
    toastMessage,
    setToastMessage,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
