import React from 'react';
import { PlusCircle, ArrowRight } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { PriorityLabel, StatusLabel } from '../components/StatusIndicator';
import { Ticket, UserAccount } from '../types';

interface UserDashboardPageProps {
  currentUser: UserAccount;
  tickets: Ticket[];
  loading: boolean;
  onCreateTicket: () => void;
  onViewHistory: () => void;
  onSelectTicket: (ticketId: string) => void;
}

export const UserDashboardPage: React.FC<UserDashboardPageProps> = ({
  currentUser,
  tickets,
  loading,
  onCreateTicket,
  onViewHistory,
  onSelectTicket,
}) => {
  const openCount = tickets.filter((t) => t.status === 'Open').length;
  const inProgressCount = tickets.filter((t) => t.status === 'In Progress').length;
  const doneCount = tickets.filter(
    (t) => t.status === 'Resolved' || t.status === 'Closed'
  ).length;
  const recentTickets = tickets.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header Banner Action */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Selamat datang, {currentUser.name}
          </h1>
          <p className="text-sm text-slate-600">
            Pantau status laporan kendala IT Anda atau ajukan tiket bantuan baru kepada tim Helpdesk.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateTicket}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0F2140] hover:bg-[#19335E] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F2140]"
        >
          <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Buat Tiket</span>
        </button>
      </div>

      {/* Ringkasan Tiket */}
      <section aria-label="Ringkasan Tiket">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Tiket Saya"
            value={tickets.length}
            helperText="Seluruh laporan yang pernah dikirim"
            accent="navy"
          />
          <StatCard
            label="Open"
            value={openCount}
            helperText="Menunggu antrean tim Helpdesk"
            accent="amber"
          />
          <StatCard
            label="In Progress"
            value={inProgressCount}
            helperText="Sedang ditangani teknisi IT"
            accent="navy"
          />
          <StatCard
            label="Resolved & Closed"
            value={doneCount}
            helperText="Masalah telah diselesaikan"
            accent="emerald"
          />
        </div>
      </section>

      {/* Tiket Terbaru */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Tiket Terbaru</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Daftar laporan terakhir yang Anda ajukan
            </p>
          </div>
          <button
            type="button"
            onClick={onViewHistory}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2140] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Lihat Semua Riwayat</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Memuat data tiket Anda dari database...
          </div>
        ) : recentTickets.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-700">
              Anda belum memiliki tiket laporan IT.
            </p>
            <p className="text-xs text-slate-500">
              Klik tombol Buat Tiket untuk melaporkan kendala teknis kepada tim Helpdesk.
            </p>
            <button
              type="button"
              onClick={onCreateTicket}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0F2140] text-white text-xs font-semibold rounded-lg hover:bg-[#19335E] transition-colors"
            >
              Buat Tiket Pertama
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-6 whitespace-nowrap">Nomor Tiket</th>
                  <th className="py-3 px-4">Judul Masalah</th>
                  <th className="py-3 px-4 whitespace-nowrap">Kategori</th>
                  <th className="py-3 px-4 whitespace-nowrap">Prioritas</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-6 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {recentTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-mono text-xs font-semibold text-[#0F2140] tabular-nums whitespace-nowrap">
                      {ticket.ticketNumber}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-medium text-slate-900 truncate">
                        {ticket.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        Dibuat {ticket.createdAtText}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {ticket.category}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityLabel priority={ticket.priority} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusLabel status={ticket.status} />
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectTicket(ticket.id)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#0F2140] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
