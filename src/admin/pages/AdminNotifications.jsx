import React from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { deleteNotification, markNotificationRead } from '../../services/activityService.js';
import { formatDateTime } from '../../utils/formatters.js';
import { EmptyState, SectionHeader } from '../components/AdminUi.jsx';

export function AdminNotifications({
  notifications = [],
  onNavigateSection,
  onShowToast,
  onRefresh,
}) {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((n) => !n.isRead);
    await Promise.all(unread.map((n) => markNotificationRead(n.id, true)));
    onShowToast?.('All notifications marked as read.');
    onRefresh?.();
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Notifications Center"
        subtitle={`${unreadCount} unread alert(s) from incoming storefront orders and team updates.`}
        actions={
          unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
            >
              <CheckCheck className="w-4 h-4" />
              Mark All as Read
            </button>
          )
        }
      />

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="New customer orders and status alerts will appear here automatically."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-xs text-xs">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex items-start justify-between gap-4 ${n.isRead ? 'bg-white' : 'bg-rose-50/40'}`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#944552]" />}
                  <p className="font-bold text-slate-900">{n.title}</p>
                  <span className="text-[11px] text-slate-400">{formatDateTime(n.createdAt)}</span>
                </div>
                <p className="text-slate-600">{n.message}</p>
                {n.referenceId && (
                  <button
                    type="button"
                    onClick={() => onNavigateSection('orders')}
                    className="text-[#944552] font-semibold hover:underline"
                  >
                    Open Orders ({n.referenceId})
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    await markNotificationRead(n.id, !n.isRead);
                    onRefresh?.();
                  }}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 font-semibold hover:bg-slate-50"
                >
                  {n.isRead ? 'Mark Unread' : 'Mark Read'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteNotification(n.id);
                    onRefresh?.();
                  }}
                  className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
