import React, { useCallback, useEffect, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { AlertCircle, ArrowLeft, Lock, ShieldAlert } from 'lucide-react';
import { db } from '../config/firebase.js';
import { ADMIN_SECTIONS } from '../config/navigationConfig.js';
import { getFullStoreTitle } from '../config/storeConfig.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { fetchCustomers, fetchOrders } from '../services/orderService.js';
import { fetchRoles, fetchStaffInvites, fetchStaffMembers } from '../services/staffService.js';
import {
  fetchGallery,
  fetchPromotions,
  fetchReviews,
} from '../services/storeSettingsService.js';
import { NotificationToast } from '../components/storefront/NotificationToast.jsx';
import { AdminLayout } from './layouts/AdminLayout.jsx';
import { AdminActivityLogs } from './pages/AdminActivityLogs.jsx';
import { AdminBespokeSettings } from './pages/AdminBespokeSettings.jsx';
import { AdminBusiness } from './pages/AdminBusiness.jsx';
import { AdminCategories } from './pages/AdminCategories.jsx';
import { AdminCustomers } from './pages/AdminCustomers.jsx';
import { AdminDelivery } from './pages/AdminDelivery.jsx';
import { AdminDesigner } from './pages/AdminDesigner.jsx';
import { AdminGallery } from './pages/AdminGallery.jsx';
import { AdminHomepage } from './pages/AdminHomepage.jsx';
import { AdminNotifications } from './pages/AdminNotifications.jsx';
import { AdminOrders } from './pages/AdminOrders.jsx';
import { AdminOverview } from './pages/AdminOverview.jsx';
import { AdminProducts } from './pages/AdminProducts.jsx';
import { AdminPromotions } from './pages/AdminPromotions.jsx';
import { AdminReports } from './pages/AdminReports.jsx';
import { AdminReviews } from './pages/AdminReviews.jsx';
import { AdminSeo } from './pages/AdminSeo.jsx';
import { AdminSettings } from './pages/AdminSettings.jsx';
import { AdminStaff } from './pages/AdminStaff.jsx';

export function AdminApp({ activeSection = 'overview', navigate }) {
  const {
    firebaseUser,
    staffProfile,
    authReady,
    authError,
    isAuthorizedStaff,
    isOwner,
    hasPermission,
    signIn,
    signOut,
  } = useAuth();

  const {
    storeConfig,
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
    reviews,
    gallery,
    currency,
    toastMessage,
    setToastMessage,
    showToast,
  } = useStore();

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [staffInvites, setStaffInvites] = useState([]);
  const [roles, setRoles] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [allReviews, setAllReviews] = useState([]);
  const [allGallery, setAllGallery] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [signingIn, setSigningIn] = useState(false);

  const refreshAdminCollections = useCallback(async () => {
    if (!isAuthorizedStaff) return;

    const tasks = [];
    if (hasPermission('view_orders') || hasPermission('view_reports') || hasPermission('view_dashboard')) {
      tasks.push(fetchOrders().then(setOrders).catch(() => {}));
    }
    if (hasPermission('view_customers') || hasPermission('view_dashboard')) {
      tasks.push(fetchCustomers().then(setCustomers).catch(() => {}));
    }
    if (hasPermission('manage_staff') || hasPermission('manage_permissions')) {
      tasks.push(fetchStaffMembers().then(setStaffMembers).catch(() => {}));
      tasks.push(fetchStaffInvites().then(setStaffInvites).catch(() => {}));
      tasks.push(fetchRoles().then(setRoles).catch(() => {}));
    }
    if (hasPermission('edit_business_settings')) {
      tasks.push(fetchPromotions().then(setPromotions).catch(() => {}));
    }
    if (hasPermission('manage_reviews')) {
      tasks.push(fetchReviews(false).then(setAllReviews).catch(() => {}));
    }
    if (hasPermission('edit_homepage')) {
      tasks.push(fetchGallery(false).then(setAllGallery).catch(() => {}));
    }
    await Promise.all(tasks);
  }, [isAuthorizedStaff, hasPermission]);

  useEffect(() => {
    if (!isAuthorizedStaff) return;
    refreshAdminCollections();

    const unsubs = [];
    unsubs.push(
      onSnapshot(
        query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(50)),
        (snap) => setNotifications(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => {}
      )
    );

    if (hasPermission('view_orders') || hasPermission('view_dashboard')) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'orders'), orderBy('createdAt', 'desc')),
          (snap) => setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {}
        )
      );
    }

    if (hasPermission('view_activity_logs') || hasPermission('view_dashboard')) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(100)),
          (snap) => setActivityLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {}
        )
      );
    }

    return () => unsubs.forEach((u) => u && u());
  }, [isAuthorizedStaff, hasPermission, refreshAdminCollections]);

  const handleSelectSection = (sectionId) => {
    navigate(sectionId === 'overview' ? '/admin' : `/admin/${sectionId}`);
  };

  // Auth loading state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-4 border-[#944552]/20 border-t-[#944552] animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Verifying staff access...</p>
        </div>
      </div>
    );
  }

  // Unauthenticated Login Gate
  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-[#944552] flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#944552]">
              {getFullStoreTitle(storeConfig)}
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">Staff & Owner Control Studio</h1>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Sign in with an authorized Google account to manage orders, catalog, staff permissions, and storefront design.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2 text-left">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={async () => {
              setSigningIn(true);
              await signIn();
              setSigningIn(false);
            }}
            className="w-full py-3 px-4 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-sm font-semibold shadow-md disabled:opacity-60"
          >
            {signingIn ? 'Signing in...' : 'Sign in with Google'}
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  // Authenticated but unauthorized / suspended
  if (!isAuthorizedStaff) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-5 text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            {staffProfile?.isSuspended ? 'Staff Account Suspended' : 'Access Not Authorized'}
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Signed in as <strong>{firebaseUser.email}</strong>.{' '}
            {staffProfile?.isSuspended
              ? 'Your administrative access has been suspended by the store owner.'
              : 'This account does not have an active staff invite or permission profile for this store.'}
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={signOut}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold"
            >
              Sign Out & Switch Account
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Permission check for requested section
  const sectionMeta = ADMIN_SECTIONS.find((s) => s.id === activeSection) || ADMIN_SECTIONS[0];
  const hasSectionAccess = hasPermission(sectionMeta.permission);
  const unreadNotifications = notifications.filter((n) => !n.isRead).length;

  const renderSection = () => {
    if (!hasSectionAccess) {
      return (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">Permission Required</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Your role ({staffProfile?.roleName}) does not include permission to access &ldquo;{sectionMeta.label}&rdquo;.
          </p>
        </div>
      );
    }

    switch (sectionMeta.id) {
      case 'overview':
        return (
          <AdminOverview
            orders={orders}
            dbProducts={dbProducts}
            products={products}
            customers={customers}
            activityLogs={activityLogs}
            storeConfig={storeConfig}
            isCatalogUsingFallback={isCatalogUsingFallback}
            hasPermission={hasPermission}
            onNavigateSection={handleSelectSection}
            onShowToast={showToast}
          />
        );
      case 'orders':
        return (
          <AdminOrders
            orders={orders}
            storeConfig={storeConfig}
            hasPermission={hasPermission}
            onShowToast={showToast}
            onRefresh={refreshAdminCollections}
          />
        );
      case 'customers':
        return (
          <AdminCustomers
            customers={customers}
            orders={orders}
            storeConfig={storeConfig}
            hasPermission={hasPermission}
            onShowToast={showToast}
            onRefresh={refreshAdminCollections}
          />
        );
      case 'products':
        return (
          <AdminProducts
            products={products}
            categories={categories}
            storeConfig={storeConfig}
            isCatalogUsingFallback={isCatalogUsingFallback}
            hasPermission={hasPermission}
            onShowToast={showToast}
          />
        );
      case 'categories':
        return (
          <AdminCategories
            categories={categories}
            products={products}
            isCatalogUsingFallback={isCatalogUsingFallback}
            onShowToast={showToast}
          />
        );
      case 'bespoke':
        return <AdminBespokeSettings bespokeOptions={bespokeOptions} onShowToast={showToast} />;
      case 'designer':
        return (
          <AdminDesigner
            themeDoc={themeDoc}
            activeTheme={activeTheme}
            activeHomepage={activeHomepage}
            storeConfig={storeConfig}
            products={products}
            categories={categories}
            reviews={reviews}
            gallery={gallery}
            currency={currency}
            onShowToast={showToast}
          />
        );
      case 'homepage':
        return (
          <AdminHomepage
            homepageDoc={homepageDoc}
            activeHomepage={activeHomepage}
            activeTheme={activeTheme}
            storeConfig={storeConfig}
            products={products}
            categories={categories}
            reviews={reviews}
            gallery={gallery}
            currency={currency}
            onShowToast={showToast}
          />
        );
      case 'reviews':
        return (
          <AdminReviews
            allReviews={allReviews.length > 0 ? allReviews : reviews}
            onShowToast={showToast}
            onRefresh={refreshAdminCollections}
          />
        );
      case 'gallery':
        return (
          <AdminGallery
            allGallery={allGallery.length > 0 ? allGallery : gallery}
            onShowToast={showToast}
            onRefresh={refreshAdminCollections}
          />
        );
      case 'delivery':
        return <AdminDelivery deliverySettings={deliverySettings} onShowToast={showToast} />;
      case 'promotions':
        return (
          <AdminPromotions
            promotions={promotions}
            onShowToast={showToast}
            onRefresh={refreshAdminCollections}
          />
        );
      case 'notifications':
        return (
          <AdminNotifications
            notifications={notifications}
            onNavigateSection={handleSelectSection}
            onShowToast={showToast}
            onRefresh={refreshAdminCollections}
          />
        );
      case 'reports':
        return (
          <AdminReports
            orders={orders}
            storeConfig={storeConfig}
            hasPermission={hasPermission}
            onShowToast={showToast}
          />
        );
      case 'staff':
        return (
          <AdminStaff
            staffMembers={staffMembers}
            staffInvites={staffInvites}
            roles={roles}
            currentStaff={staffProfile}
            isOwner={isOwner}
            hasPermission={hasPermission}
            onShowToast={showToast}
            onRefresh={refreshAdminCollections}
          />
        );
      case 'activity':
        return <AdminActivityLogs activityLogs={activityLogs} />;
      case 'business':
        return <AdminBusiness storeConfig={storeConfig} onShowToast={showToast} />;
      case 'seo':
        return <AdminSeo storeConfig={storeConfig} onShowToast={showToast} />;
      case 'settings':
        return (
          <AdminSettings
            storeConfig={storeConfig}
            themeDoc={themeDoc}
            activeTheme={activeTheme}
            onShowToast={showToast}
            onRefresh={refreshAdminCollections}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <AdminLayout
        activeSection={sectionMeta.id}
        onSelectSection={handleSelectSection}
        onViewStorefront={() => navigate('/')}
        storeConfig={storeConfig}
        staffProfile={staffProfile}
        hasPermission={hasPermission}
        unreadNotifications={unreadNotifications}
        onSignOut={signOut}
      >
        {renderSection()}
      </AdminLayout>
      <NotificationToast message={toastMessage} onClose={() => setToastMessage(null)} />
    </>
  );
}
