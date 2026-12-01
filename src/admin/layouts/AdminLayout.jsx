import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Cake,
  ClipboardList,
  ExternalLink,
  FolderTree,
  Globe,
  History,
  Images,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Palette,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  TicketPercent,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_SECTIONS } from '../../config/navigationConfig.js';
import { getFullStoreTitle } from '../../config/storeConfig.js';

const ICON_MAP = {
  LayoutDashboard,
  ClipboardList,
  Users,
  Cake,
  FolderTree,
  Sparkles,
  Palette,
  LayoutTemplate,
  Star,
  Images,
  Truck,
  TicketPercent,
  Bell,
  BarChart3,
  ShieldCheck,
  History,
  Store,
  Globe,
  Settings,
};

export function AdminLayout({
  activeSection,
  onSelectSection,
  onViewStorefront,
  storeConfig,
  staffProfile,
  hasPermission,
  unreadNotifications = 0,
  onSignOut,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const allowedSections = ADMIN_SECTIONS.filter((sec) => hasPermission(sec.permission));
  const groupedSections = allowedSections.reduce((acc, sec) => {
    if (!acc[sec.group]) acc[sec.group] = [];
    acc[sec.group].push(sec);
    return acc;
  }, {});

  const currentSectionMeta = ADMIN_SECTIONS.find((s) => s.id === activeSection) || ADMIN_SECTIONS[0];
  const brandTitle = getFullStoreTitle(storeConfig);

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-950 text-slate-200">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-sm font-bold text-white truncate">{brandTitle}</p>
          <p className="text-[11px] text-rose-300/90 font-medium tracking-wide uppercase">Control Studio</p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {Object.entries(groupedSections).map(([groupName, items]) => (
          <div key={groupName}>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              {groupName}
            </p>
            <div className="space-y-0.5">
              {items.map((item) => {
                const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#944552] text-white shadow-sm'
                        : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'notifications' && unreadNotifications > 0 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white tabular-nums">
                        {unreadNotifications}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Signed-in Staff Footer */}
      <div className="p-3 border-t border-slate-800/80 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800">
          <p className="text-xs font-semibold text-white truncate">{staffProfile?.displayName || staffProfile?.email}</p>
          <div className="flex items-center justify-between gap-2 mt-0.5">
            <span className="text-[11px] text-rose-300 font-medium truncate">
              {staffProfile?.roleName || 'Staff'}
            </span>
            {staffProfile?.isOwner && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">
                Owner
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs text-slate-500 flex items-center gap-1.5 truncate">
              <span className="hidden sm:inline font-medium text-slate-400">Admin</span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="font-semibold text-slate-800 truncate">{currentSectionMeta?.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectSection('notifications')}
              className="relative p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#944552] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onViewStorefront}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Storefront</span>
              <span className="sm:hidden">Store</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
