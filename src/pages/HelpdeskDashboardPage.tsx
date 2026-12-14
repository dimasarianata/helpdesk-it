import React from 'react';
import { ArrowRight } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { PriorityLabel, StatusLabel } from '../components/StatusIndicator';
import { Ticket, UserAccount } from '../types';

interface HelpdeskDashboardPageProps {
  currentUser: UserAccount;
  tickets: Ticket[];
  loading: boolean;
  onManageTicket: (ticketId: string) => void;
  onGoToManageAll: () => void;
}

export const HelpdeskDashboardPage: React.FC<HelpdeskDashboardPageProps> = ({
  currentUser,
  tickets,
  loading,
  onManageTicket,
  onGoToManageAll,
}) => {
  const incoming = tickets.filter((t) => t.status === 'Open');
  const inProgress = tickets.filter((t) => t.status === 'In Progress');
  const completed = tickets.filter(
    (t) => t.status === 'Resolved' || t.status === 'Closed'
  );
  const myActive = tickets.filter(
    (t) => t.assigneeId === currentUser.uid && (t.status === 'Open' || t.status === 'In Progress')
  );
  const myHistory = tickets.filter(
    (t) => t.assigneeId === currentUser.uid && (t.status === 'Resolved' || t.status === 'Closed')
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Dashboard Helpdesk
          </h1>
          <p className="text-sm text-slate-600">
            Halo, {currentUser.name}. Kelola tiket masuk, perbarui status penanganan, dan berikan solusi kepada pelapor.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToManageAll}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0F2140] hover:bg-[#19335E] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <span>Buka Kelola Tiket</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Stat Cards */}
      <section aria-label="Statistik Penanganan Tiket">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            label="Tiket Masuk (Open)"
            value={incoming.length}
            helperText="Menunggu diambil oleh teknisi"
            accent="amber"
          />
          <StatCard
            label="Sedang Diproses (In Progress)"
            value={inProgress.length}
            helperText={`${myActive.length} tiket sedang Anda tangani`}
            accent="navy"
          />
          <StatCard
            label="Selesai (Resolved / Closed)"
            value={completed.length}
            helperText={`${myHistory.length} diselesaikan oleh Anda`}
            accent="emerald"
          />
        </div>
      </section>

      {/* Antrean Tiket Masuk & Diproses */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Antrean Tiket Masuk &amp; Sedang Diproses
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik Detail untuk mengambil tiket, memberikan tanggapan, atau memperbarui status
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToManageAll}
            className="text-xs font-semibold text-[#0F2140] hover:underline whitespace-nowrap shrink-0"
          >
            Semua Tiket ({tickets.length})
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Memuat antrean tiket dari database...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-6 whitespace-nowrap">Nomor Tiket</th>
                  <th className="py-3 px-4">Masalah &amp; Pelapor</th>
                  <th className="py-3 px-4 whitespace-nowrap">Kategori</th>
                  <th className="py-3 px-4 whitespace-nowrap">Prioritas</th>
                  <th className="py-3 px-4 whitespace-nowrap">Teknisi</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-6 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {[...incoming, ...inProgress].length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                      Seluruh tiket telah diselesaikan. Tidak ada antrean aktif saat ini.
                    </td>
                  </tr>
                ) : (
                  [...incoming, ...inProgress].map((ticket) => (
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
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {ticket.ownerName} · {ticket.ownerDepartment}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {ticket.category}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <PriorityLabel priority={ticket.priority} />
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {ticket.assigneeName || 'Belum diambil'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusLabel status={ticket.status} />
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onManageTicket(ticket.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] rounded-lg transition-colors whitespace-nowrap"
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
        )}
      </section>

      {/* Riwayat Penanganan Tiket */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">
            Riwayat Penanganan Tiket
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar tiket berstatus Resolved dan Closed
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6 whitespace-nowrap">Nomor Tiket</th>
                <th className="py-3 px-4">Masalah &amp; Pelapor</th>
                <th className="py-3 px-4 whitespace-nowrap">Teknisi</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-6 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {completed.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-slate-500">
                    Belum ada tiket yang selesai ditangani.
                  </td>
                </tr>
              ) : (
                completed.slice(0, 6).map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-6 font-mono text-xs font-semibold text-[#0F2140] tabular-nums whitespace-nowrap">
                      {ticket.ticketNumber}
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-medium text-slate-900 truncate">
                        {ticket.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {ticket.ownerName} · {ticket.updatedAtText}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {ticket.assigneeName || '-'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusLabel status={ticket.status} />
                    </td>
                    <td className="py-3 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onManageTicket(ticket.id)}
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
