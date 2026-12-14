import React, { useState } from 'react';
import { Search, PlusCircle } from 'lucide-react';
import { PriorityLabel, StatusLabel } from '../components/StatusIndicator';
import { TICKET_STATUSES, Ticket, TicketStatus } from '../types';

interface TicketHistoryPageProps {
  tickets: Ticket[];
  loading: boolean;
  onSelectTicket: (ticketId: string) => void;
  onCreateTicket: () => void;
}

const FILTER_OPTIONS: Array<'Semua' | TicketStatus> = [
  'Semua',
  ...TICKET_STATUSES,
];

export const TicketHistoryPage: React.FC<TicketHistoryPageProps> = ({
  tickets,
  loading,
  onSelectTicket,
  onCreateTicket,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | TicketStatus>('Semua');

  const filtered = tickets.filter((t) => {
    const matchesStatus = statusFilter === 'Semua' || t.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      t.ticketNumber.toLowerCase().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Riwayat Tiket
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Daftar seluruh tiket laporan masalah IT Anda beserta nomor tiket dan status penanganannya.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateTicket}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F2140] hover:bg-[#19335E] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Buat Tiket</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setStatusFilter(opt)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                statusFilter === opt
                  ? 'bg-white text-[#0F2140] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor atau judul tiket..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
          />
        </div>
      </div>

      {/* Table List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Memuat daftar tiket dari database...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800">
              Tidak ada tiket yang sesuai filter
            </p>
            <p className="text-xs text-slate-500">
              Ubah kata kunci pencarian, pilih filter status lainnya, atau buat tiket baru.
            </p>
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
                  <th className="py-3 px-4 whitespace-nowrap">Teknisi</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-6 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((ticket) => (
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
                        {ticket.createdAtText}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {ticket.category}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityLabel priority={ticket.priority} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {ticket.assigneeName || 'Belum ditugaskan'}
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
      </div>
    </div>
  );
};
