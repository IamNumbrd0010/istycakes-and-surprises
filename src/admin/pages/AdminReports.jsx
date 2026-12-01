import React, { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Clock, Download, TrendingUp } from 'lucide-react';
import { ORDER_STATUSES } from '../../config/navigationConfig.js';
import { exportToCsv, formatDateTime, formatPrice } from '../../utils/formatters.js';
import { SectionHeader, StatCard } from '../components/AdminUi.jsx';

const CONFIRMED_PAYMENT_STATUSES = [
  'Payment Confirmed',
  'Preparing',
  'Ready for Collection',
  'Out for Delivery',
  'Completed',
];

export function AdminReports({ orders = [], storeConfig, hasPermission, onShowToast }) {
  const [selectedCurrency, setSelectedCurrency] = useState(storeConfig?.defaultCurrency || 'NGN');

  const reportData = useMemo(() => {
    const matchingCurrencyOrders = orders.filter((o) => (o.currency || 'NGN') === selectedCurrency);

    const confirmedOrders = matchingCurrencyOrders.filter((o) =>
      CONFIRMED_PAYMENT_STATUSES.includes(o.status)
    );
    const pendingOrders = matchingCurrencyOrders.filter((o) =>
      ['New Order', 'Awaiting Confirmation', 'Awaiting Payment'].includes(o.status)
    );

    const confirmedRevenue = confirmedOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const pendingPipelineValue = pendingOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const averageConfirmedOrder =
      confirmedOrders.length > 0 ? confirmedRevenue / confirmedOrders.length : 0;

    // Popular ordered products across all non-cancelled orders
    const productStats = new Map();
    orders
      .filter((o) => o.status !== 'Cancelled')
      .forEach((o) => {
        (o.items || []).forEach((item) => {
          const key = item.name || item.productId || 'Custom Cake';
          const prev = productStats.get(key) || { name: key, quantity: 0, orderCount: 0 };
          prev.quantity += Number(item.quantity || 1);
          prev.orderCount += 1;
          productStats.set(key, prev);
        });
      });

    const topProducts = Array.from(productStats.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 8);

    const statusCounts = ORDER_STATUSES.map((status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
    }));

    return {
      totalInCurrency: matchingCurrencyOrders.length,
      confirmedCount: confirmedOrders.length,
      pendingCount: pendingOrders.length,
      confirmedRevenue,
      pendingPipelineValue,
      averageConfirmedOrder,
      topProducts,
      statusCounts,
    };
  }, [orders, selectedCurrency]);

  const handleExportCsv = () => {
    if (orders.length === 0) {
      onShowToast?.('No orders to export yet.');
      return;
    }
    const rows = orders.map((o) => ({
      OrderReference: o.orderReference,
      CreatedAt: formatDateTime(o.createdAt),
      CustomerName: o.customerName,
      CustomerPhone: o.customerPhone,
      Fulfillment: o.deliveryType,
      DeliveryArea: o.deliveryArea || '',
      EventDate: o.eventDate || '',
      Currency: o.currency,
      Subtotal: o.subtotal,
      Discount: o.discountAmount || 0,
      DeliveryFee: o.deliveryFee || 0,
      Total: o.total,
      Status: o.status,
      RevenueConfirmed: CONFIRMED_PAYMENT_STATUSES.includes(o.status) ? 'Yes' : 'No',
    }));
    exportToCsv(`istycakes-orders-${new Date().toISOString().split('T')[0]}.csv`, rows);
    onShowToast?.('Orders & revenue report exported to CSV.');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Reports & Revenue Analytics"
        subtitle="Only orders marked Payment Confirmed or further count as Confirmed Revenue; awaiting orders appear separately as Pipeline."
        actions={
          <div className="flex items-center gap-2">
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              <option value="NGN">NGN (₦)</option>
              <option value="GBP">GBP (£)</option>
              <option value="USD">USD ($)</option>
            </select>
            {hasPermission('export_reports') && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            )}
          </div>
        }
      />

      {/* Revenue KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label={`Confirmed Revenue (${selectedCurrency})`}
          value={formatPrice(reportData.confirmedRevenue, selectedCurrency, storeConfig)}
          hint={`${reportData.confirmedCount} paid order(s)`}
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label={`Pending Pipeline (${selectedCurrency})`}
          value={formatPrice(reportData.pendingPipelineValue, selectedCurrency, storeConfig)}
          hint={`${reportData.pendingCount} awaiting payment`}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Avg Confirmed Order"
          value={formatPrice(reportData.averageConfirmedOrder, selectedCurrency, storeConfig)}
          hint={`Across ${reportData.confirmedCount} paid orders`}
          icon={TrendingUp}
          tone="rose"
        />
        <StatCard
          label="Total All-Time Orders"
          value={orders.length}
          hint={`${reportData.totalInCurrency} in ${selectedCurrency}`}
          icon={BarChart3}
          tone="indigo"
        />
      </div>

      {/* Popular Products & Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Most Ordered Cakes & Creations</h3>
          {reportData.topProducts.length === 0 ? (
            <p className="text-slate-500 py-6 text-center">No order item volume recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {reportData.topProducts.map((p, idx) => (
                <div key={p.name} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-rose-50 text-[#944552] font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-slate-800">{p.name}</span>
                  </div>
                  <span className="font-bold text-slate-900 tabular-nums">{p.quantity} qty</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Order Status Breakdown (All Currencies)</h3>
          <div className="space-y-2.5">
            {reportData.statusCounts.map((s) => (
              <div key={s.status} className="flex items-center justify-between py-1 border-b border-slate-50 last:border-0">
                <span className="text-slate-700 font-medium">{s.status}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-bold text-slate-900 tabular-nums">
                  {s.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
