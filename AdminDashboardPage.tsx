import React from 'react';
import { ArrowRight } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { StatusLabel } from '../components/StatusIndicator';
import { ActivityLog, TICKET_CATEGORIES, Ticket, UserAccount } from '../types';

interface AdminDashboardPageProps {
  tickets: Ticket[];
  users: UserAccount[];
  logs: ActivityLog[];
  onGoToTickets: () => void;
  onSelectTicket: (ticketId: string) => void;
  onGoToUsers: () => void;
  onGoToReports: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  tickets,
  users,
  logs,
  onGoToTickets,
  onSelectTicket,
  onGoToUsers,
  onGoToReports,
}) => {
  const total = tickets.length;
  const openCount = tickets.filter((t) => t.status === 'Open').length;
  const inProgressCount = tickets.filter((t) => t.status === 'In Progress').length;
  const resolvedCount = tickets.filter(
    (t) => t.status === 'Resolved' || t.status === 'Closed'
  ).length;
  const completionRate = total > 0 ? Math.round((resolvedCount / total) * 100) : 0;
  const activeUsersCount = users.filter((u) => u.active).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Dashboard Admin
          </h1>
          <p className="text-sm text-slate-600">
            Pantau statistik seluruh tiket, kelola akun pengguna &amp; Helpdesk, dan awasi aktivitas sistem secara langsung.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onGoToUsers}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            Kelola Pengguna
          </button>
          <button
            type="button"
            onClick={onGoToReports}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] rounded-lg transition-colors whitespace-nowrap"
          >
            <span>Lihat Laporan</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Statistik Semua Tiket */}
      <section aria-label="Statistik Semua Tiket">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Semua Tiket"
            value={total}
            helperText={`${activeUsersCount} akun aktif terdaftar`}
            accent="navy"
          />
          <StatCard
            label="Open"
            value={openCount}
            helperText="Menunggu diambil teknisi"
            accent="amber"
          />
          <StatCard
            label="In Progress"
            value={inProgressCount}
            helperText="Sedang ditangani Helpdesk"
            accent="navy"
          />
          <StatCard
            label="Resolved & Closed"
            value={resolvedCount}
            helperText={`Tingkat penyelesaian ${completionRate}%`}
            accent="emerald"
          />
        </div>
      </section>

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kategori Breakdown */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Tiket per Kategori
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sebaran laporan berdasarkan kategori permasalahan
            </p>
          </div>

          <div className="space-y-4">
            {TICKET_CATEGORIES.map((category) => {
              const count = tickets.filter((t) => t.category === category).length;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800">{category}</span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {count} tiket ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0F2140] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Aktivitas Sistem */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">
              Aktivitas Sistem
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Log aktivitas pembuatan tiket, pembaruan status, dan administrasi akun
            </p>
          </div>

          <div className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto">
            {logs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Belum ada aktivitas sistem yang tercatat.
              </div>
            ) : (
              logs.slice(0, 10).map((log) => (
                <div
                  key={log.id}
                  className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-slate-800">
                      <span className="font-semibold text-slate-900">
                        {log.actorName}
                      </span>{' '}
                      <span className="text-slate-600">{log.action}</span>{' '}
                      <span className="font-mono text-xs font-semibold text-[#0F2140]">
                        {log.target}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Role: {log.actorRole}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                    {log.createdAtText}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Ringkasan Tiket Terbaru (Admin bisa langsung lihat detail / ubah status) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Seluruh Tiket Terbaru
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Akses cepat Admin untuk melihat detail atau mengubah status tiket
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToTickets}
            className="text-xs font-semibold text-[#0F2140] hover:underline whitespace-nowrap shrink-0"
          >
            Kelola Semua ({total})
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6 whitespace-nowrap">Nomor Tiket</th>
                <th className="py-3 px-4">Judul Masalah</th>
                <th className="py-3 px-4 whitespace-nowrap">Pelapor</th>
                <th className="py-3 px-4 whitespace-nowrap">Kategori</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-6 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {tickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                    Belum ada tiket di database.
                  </td>
                </tr>
              ) : (
                tickets.slice(0, 5).map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-6 font-mono text-xs font-semibold text-[#0F2140] tabular-nums whitespace-nowrap">
                      {ticket.ticketNumber}
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-medium text-slate-900 truncate">{ticket.title}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {ticket.ownerName}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {ticket.category}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusLabel status={ticket.status} />
                    </td>
                    <td className="py-3 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectTicket(ticket.id)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#0F2140] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
