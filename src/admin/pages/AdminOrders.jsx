import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  Eye,
  MessageCircle,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ORDER_STATUSES } from '../../config/navigationConfig.js';
import { deleteOrder, updateOrderStatus } from '../../services/orderService.js';
import { formatDateTime, formatPrice, getWhatsAppUrl } from '../../utils/formatters.js';
import { SafeImage } from '../../components/shared/SafeImage.jsx';
import {
  ConfirmModal,
  EmptyState,
  OrderStatusBadge,
  PaginationControls,
  SectionHeader,
} from '../components/AdminUi.jsx';

const PAGE_SIZE = 10;

export function AdminOrders({ orders = [], storeConfig, hasPermission, onShowToast, onRefresh }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [fulfillmentFilter, setFulfillmentFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editStatus, setEditStatus] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editWhatsappStatus, setEditWhatsappStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders
      .filter((o) => {
        if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
        if (fulfillmentFilter !== 'ALL' && o.deliveryType !== fulfillmentFilter) return false;
        if (!q) return true;
        return (
          (o.orderReference || '').toLowerCase().includes(q) ||
          (o.customerName || '').toLowerCase().includes(q) ||
          (o.customerPhone || '').toLowerCase().includes(q) ||
          (o.deliveryArea || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'amount-desc') return Number(b.total || 0) - Number(a.total || 0);
        if (sortBy === 'amount-asc') return Number(a.total || 0) - Number(b.total || 0);
        const tA = typeof a.createdAt?.toMillis === 'function' ? a.createdAt.toMillis() : new Date(a.createdAt || 0).getTime();
        const tB = typeof b.createdAt?.toMillis === 'function' ? b.createdAt.toMillis() : new Date(b.createdAt || 0).getTime();
        return sortBy === 'oldest' ? tA - tB : tB - tA;
      });
  }, [orders, search, statusFilter, fulfillmentFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pagedOrders = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openOrderModal = (order) => {
    setSelectedOrder(order);
    setEditStatus(order.status || 'New Order');
    setEditNotes(order.internalNotes || '');
    setEditWhatsappStatus(order.whatsappHandoffStatus || 'Awaiting Customer Send');
  };

  const handleSaveOrderChanges = async () => {
    if (!selectedOrder) return;
    setSaving(true);
    try {
      await updateOrderStatus(selectedOrder.id, editStatus, editNotes, editWhatsappStatus);
      onShowToast?.(`Order ${selectedOrder.orderReference} updated.`);
      setSelectedOrder(null);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to update order.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteOrder = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      await deleteOrder(confirmDelete.id);
      onShowToast?.(`Order ${confirmDelete.orderReference} deleted.`);
      setConfirmDelete(null);
      if (selectedOrder?.id === confirmDelete.id) setSelectedOrder(null);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to delete order.');
    } finally {
      setSaving(false);
    }
  };

  const openCustomerWhatsApp = (order) => {
    const phone = order.whatsappNumber || order.customerPhone || '';
    const msg = `Hello ${order.customerName || ''}! Regarding your ${storeConfig?.storeName || 'IstyCakes'} order ${order.orderReference} (${formatPrice(order.total, order.currency, storeConfig)}): `;
    window.open(getWhatsAppUrl(msg, phone), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Orders Management"
        subtitle="Track incoming WhatsApp orders, verify payments, update kitchen progress, and message customers."
      />

      {/* Filter Bar */}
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
            placeholder="Search order ref, customer name, phone, or area..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#944552]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        >
          <option value="ALL">All Statuses ({orders.length})</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={fulfillmentFilter}
          onChange={(e) => {
            setFulfillmentFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        >
          <option value="ALL">All Fulfillment</option>
          <option value="delivery">Delivery</option>
          <option value="pickup">Studio Pickup</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="amount-desc">Highest Total</option>
          <option value="amount-asc">Lowest Total</option>
        </select>
      </div>

      {/* Orders Table */}
      {pagedOrders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No matching orders"
          description="When customers check out on the storefront, orders are saved directly here with their unique reference."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Order Ref</th>
                  <th className="py-3 px-4 font-semibold">Customer</th>
                  <th className="py-3 px-4 font-semibold">Items</th>
                  <th className="py-3 px-4 font-semibold">Fulfillment</th>
                  <th className="py-3 px-4 font-semibold">Total</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{order.orderReference}</p>
                      <p className="text-[11px] text-slate-400">{formatDateTime(order.createdAt)}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">{order.customerName}</p>
                      <p className="text-[11px] text-slate-500">{order.customerPhone}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {order.items?.length || 0} item(s)
                      {order.items?.[0]?.name && (
                        <p className="text-[11px] text-slate-400 truncate max-w-[180px]">{order.items[0].name}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="capitalize font-medium text-slate-700">{order.deliveryType || 'delivery'}</span>
                      {order.eventDate && <p className="text-[11px] text-slate-400">For {order.eventDate}</p>}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 tabular-nums">
                      {formatPrice(order.total, order.currency, storeConfig)}
                    </td>
                    <td className="py-3.5 px-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openOrderModal(order)}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                          title="View & Manage Order"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openCustomerWhatsApp(order)}
                          className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                          title="Message Customer on WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>
                        {hasPermission('delete_orders') && (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(order)}
                            className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
                            title="Delete Order"
                          >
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
            <PaginationControls page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
          </div>
        </div>
      )}

      {/* Order Detail & Status Drawer/Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Order {selectedOrder.orderReference}</h3>
                <p className="text-xs text-slate-500">Placed {formatDateTime(selectedOrder.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-xs">
              {/* Customer & Fulfillment Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 p-4 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Customer Contact</p>
                  <p className="text-sm font-bold text-slate-900">{selectedOrder.customerName}</p>
                  <p className="text-slate-600">Phone: {selectedOrder.customerPhone}</p>
                  {selectedOrder.whatsappNumber && <p className="text-slate-600">WhatsApp: {selectedOrder.whatsappNumber}</p>}
                  {selectedOrder.customerEmail && <p className="text-slate-600">Email: {selectedOrder.customerEmail}</p>}
                  <button
                    type="button"
                    onClick={() => openCustomerWhatsApp(selectedOrder)}
                    className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Message Customer on WhatsApp
                  </button>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Fulfillment Details</p>
                  <p className="font-semibold text-slate-900 capitalize">
                    {selectedOrder.deliveryType === 'pickup' ? 'Studio Pickup' : 'Doorstep Delivery'}
                  </p>
                  {selectedOrder.deliveryArea && <p className="text-slate-600">Zone: {selectedOrder.deliveryArea}</p>}
                  {selectedOrder.deliveryAddress && <p className="text-slate-600">Address: {selectedOrder.deliveryAddress}</p>}
                  <p className="text-slate-600">
                    Needed: {selectedOrder.eventDate || 'Not specified'}{' '}
                    {selectedOrder.eventTimeSlot ? `(${selectedOrder.eventTimeSlot})` : ''}
                  </p>
                  {selectedOrder.specialNotes && (
                    <p className="text-amber-800 bg-amber-50 p-2 rounded-lg mt-1">
                      Note: {selectedOrder.specialNotes}
                    </p>
                  )}
                </div>
              </div>

              {/* Immutable Item Snapshots */}
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 font-bold text-slate-700">
                  Ordered Items (Snapshot at Checkout)
                </div>
                <div className="divide-y divide-slate-100">
                  {(selectedOrder.items || []).map((item, idx) => (
                    <div key={idx} className="p-4 flex items-start gap-3">
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <p className="font-bold text-slate-900">{item.name}</p>
                        <p className="text-slate-500">
                          Qty {item.quantity} × {formatPrice(item.unitPrice, selectedOrder.currency, storeConfig)}
                        </p>
                        {item.selectedSize && <p className="text-slate-600">Size: {item.selectedSize}</p>}
                        {item.selectedFlavor && <p className="text-slate-600">Flavor: {item.selectedFlavor}</p>}
                        {item.customDetails?.frosting && <p className="text-slate-600">Finish: {item.customDetails.frosting}</p>}
                        {item.customDetails?.addOns?.length > 0 && (
                          <p className="text-slate-600">Add-ons: {item.customDetails.addOns.join(', ')}</p>
                        )}
                        {item.customMessage && (
                          <p className="text-rose-700 font-medium">Inscription: &ldquo;{item.customMessage}&rdquo;</p>
                        )}
                      </div>
                      <p className="font-bold text-slate-900 tabular-nums">
                        {formatPrice(item.lineTotal, selectedOrder.currency, storeConfig)}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 space-y-1 text-right">
                  <p className="text-slate-600">
                    Subtotal: {formatPrice(selectedOrder.subtotal, selectedOrder.currency, storeConfig)}
                  </p>
                  {Number(selectedOrder.discountAmount || 0) > 0 && (
                    <p className="text-emerald-700">
                      Discount ({selectedOrder.promoCode}): -
                      {formatPrice(selectedOrder.discountAmount, selectedOrder.currency, storeConfig)}
                    </p>
                  )}
                  <p className="text-slate-600">
                    Delivery: {formatPrice(selectedOrder.deliveryFee, selectedOrder.currency, storeConfig)}
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    Total: {formatPrice(selectedOrder.total, selectedOrder.currency, storeConfig)} ({selectedOrder.currency})
                  </p>
                </div>
              </div>

              {/* Status & Internal Notes Editor */}
              {hasPermission('update_order_status') && (
                <div className="rounded-xl border border-slate-200 p-4 space-y-4 bg-slate-50/70">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Order Status</label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">WhatsApp Handoff</label>
                      <select
                        value={editWhatsappStatus}
                        onChange={(e) => setEditWhatsappStatus(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                      >
                        <option value="Awaiting Customer Send">Awaiting Customer Send</option>
                        <option value="Received on WhatsApp">Received on WhatsApp</option>
                        <option value="Confirmed with Customer">Confirmed with Customer</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Internal Kitchen / Staff Notes</label>
                    <textarea
                      rows={3}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Bank transfer reference, rider dispatch instructions, allergy notes..."
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(null)}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveOrderChanges}
                      disabled={saving}
                      className="px-5 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white font-semibold disabled:opacity-60"
                    >
                      {saving ? 'Saving...' : 'Save Order Changes'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmDelete)}
        title="Delete Order Record?"
        message={`This permanently removes order ${confirmDelete?.orderReference || ''} from Firestore. This cannot be undone.`}
        confirmLabel="Delete Order"
        destructive
        loading={saving}
        onConfirm={handleDeleteOrder}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
