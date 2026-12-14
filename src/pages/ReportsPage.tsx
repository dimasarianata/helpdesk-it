import React from 'react';
import { Download, Printer } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { TICKET_CATEGORIES, TICKET_STATUSES, Ticket } from '../types';

interface ReportsPageProps {
  tickets: Ticket[];
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ tickets }) => {
  const total = tickets.length;
  const completed = tickets.filter(
    (t) => t.status === 'Resolved' || t.status === 'Closed'
  ).length;
  const active = total - completed;
  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const statusRows = TICKET_STATUSES.map((status) => {
    const count = tickets.filter((t) => t.status === status).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { status, count, pct };
  });

  const categoryRows = TICKET_CATEGORIES.map((category) => {
    const list = tickets.filter((t) => t.category === category);
    const openCount = list.filter((t) => t.status === 'Open').length;
    const inProgressCount = list.filter((t) => t.status === 'In Progress').length;
    const resolvedCount = list.filter((t) => t.status === 'Resolved').length;
    const closedCount = list.filter((t) => t.status === 'Closed').length;
    const pct = total > 0 ? Math.round((list.length / total) * 100) : 0;
    return {
      category,
      total: list.length,
      openCount,
      inProgressCount,
      resolvedCount,
      closedCount,
      pct,
    };
  });

  const handleExportCsv = () => {
    const headers = [
      'Nomor Tiket',
      'Judul Masalah',
      'Kategori',
      'Prioritas',
      'Status',
      'Pelapor',
      'Departemen',
      'Teknisi',
      'Tanggal Dibuat',
    ];
    const rows = tickets.map((t) => [
      t.ticketNumber,
      `"${t.title.replace(/"/g, '""')}"`,
      t.category,
      t.priority,
      t.status,
      `"${t.ownerName.replace(/"/g, '""')}"`,
      `"${t.ownerDepartment.replace(/"/g, '""')}"`,
      `"${(t.assigneeName || '-').replace(/"/g, '""')}"`,
      `"${t.createdAtText}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'laporan-tiket-helpdesk-it.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Laporan Rekapitulasi Tiket
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Ringkasan jumlah tiket berdasarkan status penanganan dan kategori masalah IT.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cetak Laporan</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* Ringkasan KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Tiket Tercatat"
          value={total}
          helperText="Seluruh kategori dan status"
          accent="navy"
        />
        <StatCard
          label="Tiket Aktif (Open & In Progress)"
          value={active}
          helperText="Sedang menunggu atau ditangani"
          accent="amber"
        />
        <StatCard
          label="Persentase Penyelesaian"
          value={`${completionPct}%`}
          helperText={`${completed} dari ${total} tiket Resolved/Closed`}
          accent="emerald"
        />
      </div>

      {/* Rekap Status & Rekap Kategori */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Rekap Berdasarkan Status */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">
              Rekap Berdasarkan Status
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Proporsi tiket pada setiap status penanganan
            </p>
          </div>
          <div className="p-6 space-y-5">
            {statusRows.map((row) => {
              const barColor =
                row.status === 'Open'
                  ? 'bg-amber-600'
                  : row.status === 'In Progress'
                  ? 'bg-[#1E3A5F]'
                  : row.status === 'Resolved'
                  ? 'bg-emerald-600'
                  : 'bg-slate-500';
              return (
                <div key={row.status} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-800">
                      {row.status}
                    </span>
                    <span className="font-mono text-xs text-slate-600 tabular-nums">
                      {row.count} tiket · {row.pct}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Rekap Berdasarkan Kategori */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">
              Rekap Berdasarkan Kategori
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Rincian jumlah tiket per bidang layanan IT
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-6">Kategori</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Open</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">In Progress</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Resolved</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Closed</th>
                  <th className="py-3 px-6 text-right whitespace-nowrap">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {categoryRows.map((row) => (
                  <tr
                    key={row.category}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-medium text-slate-900">
                      {row.category}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs text-amber-700 tabular-nums">
                      {row.openCount}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs text-[#1E3A5F] tabular-nums">
                      {row.inProgressCount}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs text-emerald-700 tabular-nums">
                      {row.resolvedCount}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                      {row.closedCount}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono text-xs font-bold text-slate-900 tabular-nums">
                      {row.total} ({row.pct}%)
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50 text-xs font-bold text-slate-900">
                  <td className="py-3 px-6">Total Keseluruhan</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {tickets.filter((t) => t.status === 'Open').length}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {tickets.filter((t) => t.status === 'In Progress').length}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {tickets.filter((t) => t.status === 'Resolved').length}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {tickets.filter((t) => t.status === 'Closed').length}
                  </td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums">
                    {total} (100%)
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
