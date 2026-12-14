import React from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  History,
  Inbox,
  Wrench,
  Users,
  BarChart3,
  LogOut,
  ShieldCheck,
  X,
  Ticket as TicketIcon,
} from 'lucide-react';
import { PageId, UserAccount, UserRole } from '../types';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  user: [
    { id: 'user-dashboard', label: 'Dashboard User', icon: LayoutDashboard },
    { id: 'create-ticket', label: 'Buat Tiket', icon: PlusCircle },
    { id: 'ticket-history', label: 'Riwayat Tiket', icon: History },
  ],
  helpdesk: [
    { id: 'helpdesk-dashboard', label: 'Dashboard Helpdesk', icon: Inbox },
    { id: 'manage-tickets', label: 'Kelola Tiket', icon: Wrench },
  ],
  admin: [
    { id: 'admin-dashboard', label: 'Dashboard Admin', icon: LayoutDashboard },
    { id: 'manage-tickets', label: 'Semua Tiket', icon: TicketIcon },
    { id: 'manage-users', label: 'Kelola Pengguna', icon: Users },
    { id: 'reports', label: 'Laporan', icon: BarChart3 },
  ],
};

interface SidebarProps {
  currentUser: UserAccount;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentUser,
  currentPage,
  onNavigate,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems = ROLE_NAV[currentUser.role];

  const roleTitle =
    currentUser.role === 'user'
      ? 'Portal Pengguna'
      : currentUser.role === 'helpdesk'
      ? 'Portal Helpdesk'
      : 'Portal Administrator';

  const initials = currentUser.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'IT';

  const isNavActive = (itemId: PageId) => {
    if (currentPage === 'ticket-detail' && itemId === 'ticket-history') {
      return true;
    }
    return currentPage === itemId;
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F2140] text-white w-64 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight text-white truncate">
              HelpDesk IT
            </p>
            <p className="text-[11px] text-slate-300 truncate">{roleTitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          aria-label="Tutup menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Navigasi Utama">
        <p className="px-3 pb-2 text-xs font-medium text-slate-400">
          Menu Utama
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                active
                  ? 'bg-white text-[#0F2140] font-semibold'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-[#0F2140]' : 'text-slate-300'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Account Footer */}
      <div className="p-4 border-t border-white/10 space-y-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/15 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">
              {currentUser.name}
            </p>
            <p className="text-xs text-slate-300 truncate">
              {currentUser.department}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-200 bg-white/10 hover:bg-white/15 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Keluar Akun</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 border-r border-slate-200 bg-[#0F2140]">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
};
