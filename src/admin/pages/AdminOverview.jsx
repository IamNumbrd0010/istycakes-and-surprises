import React, { useMemo, useState } from 'react';
import {
  Cake,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  History,
  Package,
  Sparkles,
  Users,
} from 'lucide-react';
import { ORDER_STATUSES } from '../../config/navigationConfig.js';
import { initializeStarterStorefrontData } from '../../services/storeSettingsService.js';
import { formatDateTime, formatPrice } from '../../utils/formatters.js';
import { OrderStatusBadge, SectionHeader, StatCard } from '../components/AdminUi.jsx';

export function AdminOverview({
  orders = [],
  dbProducts = [],
  products = [],
  customers = [],
  activityLogs = [],
  storeConfig,
  isCatalogUsingFallback,
  hasPermission,
  onNavigateSection,
  onShowToast,
}) {
  const [seeding, setSeeding] = useState(false);

  const metrics = useMemo(() => {
    const byStatus = {};
    ORDER_STATUSES.forEach((s) => {
      byStatus[s] = 0;
    });
    orders.forEach((o) => {
      const s = o.status || 'New Order';
      byStatus[s] = (byStatus[s] || 0) + 1;
    });

    const activeProducts = dbProducts.filter((p) => p.isAvailable !== false && !p.isSoldOut).length;
    const soldOutProducts = dbProducts.filter((p) => p.isSoldOut).length;

    return {
      totalOrders: orders.length,
      newOrders: byStatus['New Order'] || 0,
      awaitingConfirmation: byStatus['Awaiting Confirmation'] || 0,
      confirmedPayments: byStatus['Payment Confirmed'] || 0,
      preparing: byStatus['Preparing'] || 0,
      completed: byStatus['Completed'] || 0,
      activeProducts,
      soldOutProducts,
      byStatus,
    };
  }, [orders, dbProducts]);

  // Build 7-day order volume bars strictly from real Firestore orders
  const dailySeries = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-GB', { weekday: 'short' });
      days.push({ key, label, count: 0 });
    }
    orders.forEach((o) => {
      let d;
      if (typeof o.createdAt?.toDate === 'function') d = o.createdAt.toDate();
      else if (o.createdAt) d = new Date(o.createdAt);
      if (!d || Number.isNaN(d.getTime())) return;
      const key = d.toISOString().split('T')[0];
      const slot = days.find((x) => x.key === key);
      if (slot) slot.count += 1;
    });
    const maxCount = Math.max(1, ...days.map((d) => d.count));
    return { days, maxCount };
  }, [orders]);

  const handleSeedStarter = async () => {
    setSeeding(true);
    try {
      await initializeStarterStorefrontData();
      onShowToast?.('Starter catalog, categories, bespoke builder, and settings initialized in Firestore.');
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to initialize starter catalog.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Dashboard Overview"
        subtitle={`Live operational snapshot for ${storeConfig?.storeName || 'IstyCakes'} from Firestore.`}
        actions={
          <>
            {hasPermission('view_orders') && (
              <button
                type="button"
                onClick={() => onNavigateSection('orders')}
                className="px-4 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold"
              >
                Manage Orders
              </button>
            )}
            {hasPermission('edit_storefront_appearance') && (
              <button
                type="button"
                onClick={() => onNavigateSection('designer')}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
              >
                Open Storefront Designer
              </button>
            )}
          </>
        }
      />

      {/* Non-intrusive Starter Catalog Initializer when Firestore products collection is empty */}
      {isCatalogUsingFallback && hasPermission('edit_business_settings') && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-950">Starter Storefront Content Ready to Save</h3>
              <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                Your storefront is currently displaying built-in starter cakes while your Firestore catalog is empty. Initialize the starter products, categories, reviews, gallery, and default roles into Firestore to edit them directly.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSeedStarter}
            disabled={seeding}
            className="shrink-0 px-4 py-2.5 rounded-xl bg-amber-900 hover:bg-amber-950 text-white text-xs font-semibold disabled:opacity-60"
          >
            {seeding ? 'Initializing...' : 'Initialize Starter Catalog'}
          </button>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Orders"
          value={metrics.totalOrders}
          hint={`${metrics.newOrders} new • ${metrics.awaitingConfirmation} awaiting confirmation`}
          icon={ClipboardList}
          tone="rose"
        />
        <StatCard
          label="Confirmed & In Kitchen"
          value={metrics.confirmedPayments + metrics.preparing}
          hint={`${metrics.confirmedPayments} paid • ${metrics.preparing} preparing`}
          icon={CreditCard}
          tone="indigo"
        />
        <StatCard
          label="Completed Orders"
          value={metrics.completed}
          hint="Delivered or collected"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Catalog & Customers"
          value={`${dbProducts.length || products.length} Cakes`}
          hint={`${customers.length} saved customer profiles`}
          icon={Cake}
          tone="amber"
        />
      </div>

      {/* Product Inventory & Order Status Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 7-Day Order Volume SVG Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">7-Day Order Volume</h2>
              <p className="text-xs text-slate-500">Live count of customer orders recorded over the last 7 days</p>
            </div>
            <span className="text-xs font-semibold text-slate-500">{orders.length} total</span>
          </div>

          <div className="h-44 flex items-end gap-3 pt-4">
            {dailySeries.days.map((d) => {
              const heightPct = Math.round((d.count / dailySeries.maxCount) * 100);
              return (
                <div key={d.key} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-semibold text-slate-600 tabular-nums">{d.count}</span>
                  <div className="w-full max-w-[44px] bg-slate-100 rounded-t-xl h-28 flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-t-xl bg-[#944552] transition-all duration-500"
                      style={{ height: `${Math.max(d.count > 0 ? 12 : 4, heightPct)}%`, opacity: d.count > 0 ? 1 : 0.25 }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Status Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Order Pipeline Breakdown</h2>
          <div className="space-y-2.5">
            {ORDER_STATUSES.map((status) => {
              const count = metrics.byStatus[status] || 0;
              const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
              return (
                <div key={status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-700 font-medium">{status}</span>
                    <span className="font-bold text-slate-900 tabular-nums">{count}</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#944552] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Split: Recent Orders + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Package className="w-4 h-4 text-[#944552]" />
              Recent Orders
            </h2>
            {hasPermission('view_orders') && (
              <button
                type="button"
                onClick={() => onNavigateSection('orders')}
                className="text-xs font-semibold text-[#944552] hover:underline"
              >
                View all
              </button>
            )}
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No orders placed yet. Orders submitted at checkout will appear here immediately.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {orders.slice(0, 5).map((order) => (
                <div key={order.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {order.orderReference} • {order.customerName}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {order.items?.length || 0} item(s) • {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <p className="text-xs font-bold text-slate-900 tabular-nums">
                      {formatPrice(order.total, order.currency, storeConfig)}
                    </p>
                    <OrderStatusBadge status={order.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-[#944552]" />
              Recent Staff Activity
            </h2>
            {hasPermission('view_activity_logs') && (
              <button
                type="button"
                onClick={() => onNavigateSection('activity')}
                className="text-xs font-semibold text-[#944552] hover:underline"
              >
                Full audit log
              </button>
            )}
          </div>

          {activityLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Administrative changes and updates will be recorded here automatically.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {activityLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{log.action}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {log.actorName || log.actorEmail} {log.details ? `— ${log.details}` : ''}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Product Health Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between">
          <span className="text-slate-500">Active Products</span>
          <strong className="text-slate-900 tabular-nums">{metrics.activeProducts}</strong>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between">
          <span className="text-slate-500">Sold Out</span>
          <strong className="text-rose-600 tabular-nums">{metrics.soldOutProducts}</strong>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between">
          <span className="text-slate-500">Ready / Out</span>
          <strong className="text-indigo-700 tabular-nums">
            {(metrics.byStatus['Ready for Collection'] || 0) + (metrics.byStatus['Out for Delivery'] || 0)}
          </strong>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between">
          <span className="text-slate-500">Customer Profiles</span>
          <strong className="text-slate-900 tabular-nums flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            {customers.length}
          </strong>
        </div>
      </div>
    </div>
  );
}
