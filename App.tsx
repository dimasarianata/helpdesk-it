/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Menu, PlusCircle, CheckCircle2, X, ShieldAlert, LogOut } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar } from './components/Sidebar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { formatIndonesianFirestoreError } from './firebase/errorHandler';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CreateTicketPage } from './pages/CreateTicketPage';
import { HelpdeskDashboardPage } from './pages/HelpdeskDashboardPage';
import { LoginPage } from './pages/LoginPage';
import { ManageTicketsPage } from './pages/ManageTicketsPage';
import { ManageUsersPage } from './pages/ManageUsersPage';
import { ReportsPage } from './pages/ReportsPage';
import { TicketDetailPage } from './pages/TicketDetailPage';
import { TicketHistoryPage } from './pages/TicketHistoryPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { subscribeActivityLogs } from './services/activityService';
import {
  addTicketResponse,
  createTicket,
  subscribeTicketsForActor,
  takeTicket,
  updateTicketByStaff,
} from './services/ticketService';
import {
  createAccountByAdmin,
  deleteUserByAdmin,
  subscribeAllUsers,
  updateUserByAdmin,
} from './services/userService';
import {
  ActivityLog,
  PageId,
  Ticket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  UserAccount,
  UserRole,
} from './types';

function defaultPageForRole(role: UserRole): PageId {
  if (role === 'admin') return 'admin-dashboard';
  if (role === 'helpdesk') return 'helpdesk-dashboard';
  return 'user-dashboard';
}

function HelpDeskShell() {
  const { userProfile, authReady, authError, signOutSession } = useAuth();

  const [currentPage, setCurrentPage] = useState<PageId>('user-dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [dataError, setDataError] = useState<string | null>(null);

  // Sync default page when authenticated user changes
  useEffect(() => {
    if (userProfile) {
      setCurrentPage(defaultPageForRole(userProfile.role));
      setSelectedTicketId(null);
      setDataError(null);
    }
  }, [userProfile?.uid, userProfile?.role]);

  // Subscribe to Firestore tickets based on actor role
  useEffect(() => {
    if (!authReady || !userProfile || !userProfile.active) {
      setTickets([]);
      setTicketsLoading(false);
      return;
    }

    setTicketsLoading(true);
    const unsubscribe = subscribeTicketsForActor(
      userProfile,
      (items) => {
        setTickets(items);
        setTicketsLoading(false);
      },
      (err) => {
        setDataError(formatIndonesianFirestoreError(err));
        setTicketsLoading(false);
      }
    );

    return unsubscribe;
  }, [authReady, userProfile?.uid, userProfile?.role, userProfile?.active]);

  // Subscribe to Firestore users and activity logs for Admin only
  useEffect(() => {
    if (!authReady || !userProfile || !userProfile.active || userProfile.role !== 'admin') {
      setUsers([]);
      setLogs([]);
      setUsersLoading(false);
      return;
    }

    setUsersLoading(true);
    const unsubUsers = subscribeAllUsers(
      (items) => {
        setUsers(items);
        setUsersLoading(false);
      },
      (err) => {
        setDataError(formatIndonesianFirestoreError(err));
        setUsersLoading(false);
      }
    );

    const unsubLogs = subscribeActivityLogs(
      (items) => setLogs(items),
      (err) => setDataError(formatIndonesianFirestoreError(err))
    );

    return () => {
      unsubUsers();
      unsubLogs();
    };
  }, [authReady, userProfile?.uid, userProfile?.role, userProfile?.active]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  // Loading auth readiness gate
  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl px-6 py-5 text-sm font-medium text-slate-700">
          Memeriksa sesi autentikasi...
        </div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-red-700">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <h1 className="text-base font-bold">Gagal Memuat Akun</h1>
          </div>
          <p className="text-sm text-slate-600">{authError}</p>
          <button
            type="button"
            onClick={() => void signOutSession()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2140] rounded-lg"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Kembali ke Halaman Login</span>
          </button>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return <LoginPage />;
  }

  if (!userProfile.active) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-amber-700">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <h1 className="text-base font-bold">Akun Dinonaktifkan</h1>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Akun <strong>{userProfile.email}</strong> saat ini berstatus nonaktif. Silakan hubungi Administrator sistem untuk mengaktifkan kembali akun Anda.
          </p>
          <button
            type="button"
            onClick={() => void signOutSession()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] rounded-lg"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </div>
    );
  }

  // Action handlers wired to Firestore services
  const handleCreateTicket = async (payload: {
    title: string;
    category: TicketCategory;
    priority: TicketPriority;
    description: string;
  }) => {
    const created = await createTicket(userProfile, payload);
    setSelectedTicketId(created.id);
    setCurrentPage('ticket-detail');
    showToast(`Tiket ${created.ticketNumber} berhasil dikirim dan tersimpan.`);
  };

  const handleUserReply = async (ticket: Ticket, message: string) => {
    await addTicketResponse(ticket, userProfile, message);
    showToast('Balasan Anda berhasil dikirim.');
  };

  const handleTakeTicket = async (ticket: Ticket) => {
    await takeTicket(ticket, userProfile);
    showToast(`Tiket ${ticket.ticketNumber} berhasil Anda ambil.`);
  };

  const handleUpdateTicket = async (
    ticket: Ticket,
    payload: {
      status: TicketStatus;
      responseMessage: string;
      resolutionNote: string;
    }
  ) => {
    await updateTicketByStaff(ticket, userProfile, payload);
    showToast(`Tiket ${ticket.ticketNumber} berhasil diperbarui.`);
  };

  const handleAddUser = async (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    department: string;
  }) => {
    await createAccountByAdmin(userProfile, payload);
    showToast(`Akun ${payload.name} berhasil dibuat.`);
  };

  const handleToggleUserStatus = async (targetUser: UserAccount) => {
    try {
      await updateUserByAdmin(userProfile, targetUser, {
        active: !targetUser.active,
      });
      showToast(`Status akun ${targetUser.name} diperbarui.`);
    } catch (err) {
      showToast(formatIndonesianFirestoreError(err));
    }
  };

  const handleChangeUserRole = async (targetUser: UserAccount, role: UserRole) => {
    try {
      await updateUserByAdmin(userProfile, targetUser, { role });
      showToast(`Role ${targetUser.name} diubah menjadi ${role}.`);
    } catch (err) {
      showToast(formatIndonesianFirestoreError(err));
    }
  };

  const handleEditUser = async (
    targetUser: UserAccount,
    updates: { name: string; department: string; role: UserRole }
  ) => {
    await updateUserByAdmin(userProfile, targetUser, updates);
    showToast(`Data akun ${updates.name} berhasil diperbarui.`);
  };

  const handleDeleteUser = async (targetUser: UserAccount) => {
    try {
      await deleteUserByAdmin(userProfile, targetUser);
      showToast(`Akun ${targetUser.name} telah dihapus dari sistem.`);
    } catch (err) {
      showToast(formatIndonesianFirestoreError(err));
    }
  };

  const pageLabels: Record<PageId, string> = {
    login: 'Login',
    'user-dashboard': 'Dashboard User',
    'create-ticket': 'Buat Tiket',
    'ticket-history': 'Riwayat Tiket',
    'ticket-detail': 'Detail Tiket',
    'helpdesk-dashboard': 'Dashboard Helpdesk',
    'manage-tickets': userProfile.role === 'admin' ? 'Semua Tiket' : 'Kelola Tiket',
    'admin-dashboard': 'Dashboard Admin',
    'manage-users': 'Kelola Pengguna',
    reports: 'Laporan',
  };

  const portalLabel =
    userProfile.role === 'user'
      ? 'Portal User'
      : userProfile.role === 'helpdesk'
      ? 'Portal Helpdesk'
      : 'Portal Admin';

  const activeDetailTicket = tickets.find((t) => t.id === selectedTicketId);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        currentUser={userProfile}
        currentPage={currentPage}
        onNavigate={(page) => setCurrentPage(page)}
        onLogout={() => void signOutSession()}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2140]"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-slate-500 whitespace-nowrap hidden sm:inline">
                {portalLabel}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {pageLabels[currentPage]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {userProfile.role === 'user' && currentPage !== 'create-ticket' && (
              <button
                type="button"
                onClick={() => setCurrentPage('create-ticket')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Buat Tiket</span>
              </button>
            )}
            {userProfile.role === 'helpdesk' && currentPage !== 'manage-tickets' && (
              <button
                type="button"
                onClick={() => setCurrentPage('manage-tickets')}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Kelola Tiket
              </button>
            )}
            {userProfile.role === 'admin' && currentPage !== 'reports' && (
              <button
                type="button"
                onClick={() => setCurrentPage('reports')}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Laporan
              </button>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-4">
          {dataError && (
            <div className="bg-red-50 border border-red-200 text-red-800 text-xs font-medium px-4 py-3 rounded-xl flex items-center justify-between gap-3">
              <span>{dataError}</span>
              <button
                type="button"
                onClick={() => setDataError(null)}
                className="text-red-700 hover:text-red-900"
                aria-label="Tutup pesan error"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* USER ROUTES */}
          {userProfile.role === 'user' && currentPage === 'user-dashboard' && (
            <UserDashboardPage
              currentUser={userProfile}
              tickets={tickets}
              loading={ticketsLoading}
              onCreateTicket={() => setCurrentPage('create-ticket')}
              onViewHistory={() => setCurrentPage('ticket-history')}
              onSelectTicket={(id) => {
                setSelectedTicketId(id);
                setCurrentPage('ticket-detail');
              }}
            />
          )}

          {userProfile.role === 'user' && currentPage === 'create-ticket' && (
            <CreateTicketPage
              currentUser={userProfile}
              onSubmitTicket={handleCreateTicket}
              onCancel={() => setCurrentPage('user-dashboard')}
            />
          )}

          {userProfile.role === 'user' && currentPage === 'ticket-history' && (
            <TicketHistoryPage
              tickets={tickets}
              loading={ticketsLoading}
              onCreateTicket={() => setCurrentPage('create-ticket')}
              onSelectTicket={(id) => {
                setSelectedTicketId(id);
                setCurrentPage('ticket-detail');
              }}
            />
          )}

          {userProfile.role === 'user' && currentPage === 'ticket-detail' && (
            <TicketDetailPage
              ticket={activeDetailTicket}
              onBack={() => setCurrentPage('ticket-history')}
              onAddReply={handleUserReply}
            />
          )}

          {/* HELPDESK ROUTES */}
          {userProfile.role === 'helpdesk' &&
            currentPage === 'helpdesk-dashboard' && (
              <HelpdeskDashboardPage
                currentUser={userProfile}
                tickets={tickets}
                loading={ticketsLoading}
                onManageTicket={(id) => {
                  setSelectedTicketId(id);
                  setCurrentPage('manage-tickets');
                }}
                onGoToManageAll={() => setCurrentPage('manage-tickets')}
              />
            )}

          {(userProfile.role === 'helpdesk' || userProfile.role === 'admin') &&
            currentPage === 'manage-tickets' && (
              <ManageTicketsPage
                currentUser={userProfile}
                tickets={tickets}
                loading={ticketsLoading}
                selectedTicketId={selectedTicketId}
                onSelectTicket={(id) => setSelectedTicketId(id)}
                onTakeTicket={handleTakeTicket}
                onUpdateTicket={handleUpdateTicket}
              />
            )}

          {/* ADMIN ROUTES */}
          {userProfile.role === 'admin' && currentPage === 'admin-dashboard' && (
            <AdminDashboardPage
              tickets={tickets}
              users={users}
              logs={logs}
              onGoToTickets={() => setCurrentPage('manage-tickets')}
              onSelectTicket={(id) => {
                setSelectedTicketId(id);
                setCurrentPage('manage-tickets');
              }}
              onGoToUsers={() => setCurrentPage('manage-users')}
              onGoToReports={() => setCurrentPage('reports')}
            />
          )}

          {userProfile.role === 'admin' && currentPage === 'manage-users' && (
            <ManageUsersPage
              users={users}
              loading={usersLoading}
              currentUserId={userProfile.uid}
              onAddUser={handleAddUser}
              onToggleUserStatus={handleToggleUserStatus}
              onChangeUserRole={handleChangeUserRole}
              onEditUser={handleEditUser}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {userProfile.role === 'admin' && currentPage === 'reports' && (
            <ReportsPage tickets={tickets} />
          )}
        </main>
      </div>

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#0F2140] text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg border border-white/10 no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-1 text-slate-300 hover:text-white"
            aria-label="Tutup notifikasi"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <HelpDeskShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
