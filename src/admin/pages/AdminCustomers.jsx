import React, { useMemo, useState } from 'react';
import { Eye, MessageCircle, Search, Users, X } from 'lucide-react';
import { saveCustomerNotes } from '../../services/orderService.js';
import { formatDateTime, formatPrice, getWhatsAppUrl } from '../../utils/formatters.js';
import { EmptyState, OrderStatusBadge, SectionHeader } from '../components/AdminUi.jsx';

export function AdminCustomers({
  customers = [],
  orders = [],
  storeConfig,
  hasPermission,
  onShowToast,
  onRefresh,
}) {
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [saving, setSaving] = useState(false);

  // Merge stored CRM profiles with live order history grouped by normalized phone
  const mergedCustomers = useMemo(() => {
    const map = new Map();

    const normalizeKey = (phone, fallbackName) => {
      const digits = String(phone || '').replace(/[^a-zA-Z0-9]/g, '');
      return digits.length >= 4 ? digits : `name-${String(fallbackName || 'guest').toLowerCase()}`;
    };

    customers.forEach((c) => {
      const key = normalizeKey(c.phone || c.id, c.name);
      map.set(key, {
        id: c.id || key,
        name: c.name || 'Customer',
        phone: c.phone || '',
        whatsappNumber: c.whatsappNumber || c.phone || '',
        email: c.email || '',
        lastDeliveryArea: c.lastDeliveryArea || '',
        lastDeliveryAddress: c.lastDeliveryAddress || '',
        notes: c.notes || '',
        createdAt: c.createdAt || null,
        orders: [],
      });
    });

    orders.forEach((o) => {
      const key = normalizeKey(o.customerPhone, o.customerName);
      const existing = map.get(key) || {
        id: key,
        name: o.customerName || 'Customer',
        phone: o.customerPhone || '',
        whatsappNumber: o.whatsappNumber || o.customerPhone || '',
        email: o.customerEmail || '',
        lastDeliveryArea: o.deliveryArea || '',
        lastDeliveryAddress: o.deliveryAddress || '',
        notes: '',
        createdAt: o.createdAt || null,
        orders: [],
      };
      existing.orders.push(o);
      if (!existing.name && o.customerName) existing.name = o.customerName;
      if (!existing.email && o.customerEmail) existing.email = o.customerEmail;
      if (!existing.lastDeliveryArea && o.deliveryArea) existing.lastDeliveryArea = o.deliveryArea;
      map.set(key, existing);
    });

    return Array.from(map.values()).sort((a, b) => b.orders.length - a.orders.length);
  }, [customers, orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mergedCustomers;
    return mergedCustomers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.lastDeliveryArea.toLowerCase().includes(q)
    );
  }, [mergedCustomers, search]);

  const openCustomerDrawer = (cust) => {
    setSelectedCustomer(cust);
    setNotesDraft(cust.notes || '');
  };

  const handleSaveNotes = async () => {
    if (!selectedCustomer) return;
    setSaving(true);
    try {
      await saveCustomerNotes(selectedCustomer.id, {
        name: selectedCustomer.name,
        phone: selectedCustomer.phone,
        whatsappNumber: selectedCustomer.whatsappNumber,
        email: selectedCustomer.email,
        lastDeliveryArea: selectedCustomer.lastDeliveryArea,
        lastDeliveryAddress: selectedCustomer.lastDeliveryAddress,
        totalOrders: selectedCustomer.orders.length || 1,
        notes: notesDraft,
        createdAt: selectedCustomer.createdAt,
      });
      onShowToast?.(`Saved notes for ${selectedCustomer.name}.`);
      setSelectedCustomer((prev) => (prev ? { ...prev, notes: notesDraft } : null));
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save customer notes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Customers CRM"
        subtitle="Real customer directory compiled from checkout records and order histories."
      />

      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, phone, email, or area..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#944552]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customer profiles yet"
          description="Customer contact records are created automatically when visitors complete checkout."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Customer</th>
                  <th className="py-3 px-4 font-semibold">Phone / WhatsApp</th>
                  <th className="py-3 px-4 font-semibold">Delivery Area</th>
                  <th className="py-3 px-4 font-semibold">Orders</th>
                  <th className="py-3 px-4 font-semibold">CRM Notes</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{c.name}</p>
                      {c.email && <p className="text-[11px] text-slate-400">{c.email}</p>}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{c.phone || '—'}</td>
                    <td className="py-3.5 px-4 text-slate-600">{c.lastDeliveryArea || 'Pickup / Unspecified'}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 tabular-nums">{c.orders.length}</td>
                    <td className="py-3.5 px-4 text-slate-500 truncate max-w-[200px]">{c.notes || '—'}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openCustomerDrawer(c)}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                          title="View Customer History & Notes"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {c.whatsappNumber && (
                          <button
                            type="button"
                            onClick={() =>
                              window.open(
                                getWhatsAppUrl(`Hello ${c.name}, greetings from ${storeConfig?.storeName || 'IstyCakes'}!`, c.whatsappNumber),
                                '_blank',
                                'noopener,noreferrer'
                              )
                            }
                            className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700"
                            title="WhatsApp Customer"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 space-y-5 text-xs">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selectedCustomer.name}</h3>
                <p className="text-slate-500">
                  {selectedCustomer.phone} {selectedCustomer.email ? `• ${selectedCustomer.email}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block font-bold text-slate-700">Customer Preferences / Allergies / CRM Notes</label>
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                disabled={!hasPermission('edit_customers')}
                placeholder="e.g. Prefers eggless vanilla sponge, daughter's birthday is October 14..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
              {hasPermission('edit_customers') && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white font-semibold disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save Customer Notes'}
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-800">Order History ({selectedCustomer.orders.length})</h4>
              {selectedCustomer.orders.length === 0 ? (
                <p className="text-slate-500 py-3">No orders linked yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {selectedCustomer.orders.map((ord) => (
                    <div key={ord.id} className="p-3 flex items-center justify-between bg-white">
                      <div>
                        <p className="font-bold text-slate-900">{ord.orderReference}</p>
                        <p className="text-slate-500">{formatDateTime(ord.createdAt)} • {ord.items?.length || 0} item(s)</p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="font-bold text-slate-900 tabular-nums">
                          {formatPrice(ord.total, ord.currency, storeConfig)}
                        </p>
                        <OrderStatusBadge status={ord.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
