import React, { useEffect, useState } from 'react';
import { Search, UserCheck, Save, CheckCircle2 } from 'lucide-react';
import { PriorityLabel, StatusLabel } from '../components/StatusIndicator';
import { formatIndonesianFirestoreError } from '../firebase/errorHandler';
import { subscribeTicketResponses } from '../services/ticketService';
import {
  FIELD_LIMITS,
  TICKET_STATUSES,
  Ticket,
  TicketResponse,
  TicketStatus,
  UserAccount,
} from '../types';

interface ManageTicketsPageProps {
  currentUser: UserAccount;
  tickets: Ticket[];
  loading: boolean;
  selectedTicketId: string | null;
  onSelectTicket: (ticketId: string) => void;
  onTakeTicket: (ticket: Ticket) => Promise<void>;
  onUpdateTicket: (
    ticket: Ticket,
    payload: {
      status: TicketStatus;
      responseMessage: string;
      resolutionNote: string;
    }
  ) => Promise<void>;
}

export const ManageTicketsPage: React.FC<ManageTicketsPageProps> = ({
  currentUser,
  tickets,
  loading,
  selectedTicketId,
  onSelectTicket,
  onTakeTicket,
  onUpdateTicket,
}) => {
  const [filterStatus, setFilterStatus] = useState<'Semua' | TicketStatus>('Semua');
  const [search, setSearch] = useState('');

  const filteredTickets = tickets.filter((t) => {
    const matchStatus = filterStatus === 'Semua' || t.status === filterStatus;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      t.ticketNumber.toLowerCase().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.ownerName.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const activeTicket =
    tickets.find((t) => t.id === selectedTicketId) ||
    filteredTickets[0] ||
    tickets[0];

  const [statusInput, setStatusInput] = useState<TicketStatus>(
    activeTicket?.status || 'Open'
  );
  const [responseMessage, setResponseMessage] = useState('');
  const [resolutionNote, setResolutionNote] = useState(
    activeTicket?.resolutionNote || ''
  );
  const [responses, setResponses] = useState<TicketResponse[]>([]);
  const [loadingResponses, setLoadingResponses] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (activeTicket) {
      setStatusInput(activeTicket.status);
      setResolutionNote(activeTicket.resolutionNote || '');
      setResponseMessage('');
      setActionError('');
    }
  }, [activeTicket?.id, activeTicket?.status, activeTicket?.resolutionNote]);

  useEffect(() => {
    if (!activeTicket?.id) {
      setResponses([]);
      return;
    }
    setLoadingResponses(true);
    const unsubscribe = subscribeTicketResponses(
      activeTicket.id,
      (items) => {
        setResponses(items);
        setLoadingResponses(false);
      },
      (err) => {
        setActionError(formatIndonesianFirestoreError(err));
        setLoadingResponses(false);
      }
    );
    return unsubscribe;
  }, [activeTicket?.id]);

  const isLockedForHelpdesk =
    activeTicket?.status === 'Closed' && currentUser.role !== 'admin';

  const handleTake = async () => {
    if (!activeTicket) return;
    setSubmitting(true);
    setActionError('');
    try {
      await onTakeTicket(activeTicket);
    } catch (err) {
      setActionError(formatIndonesianFirestoreError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    setSubmitting(true);
    setActionError('');
    try {
      await onUpdateTicket(activeTicket, {
        status: statusInput,
        responseMessage: responseMessage.trim(),
        resolutionNote: resolutionNote.trim(),
      });
      setResponseMessage('');
    } catch (err) {
      setActionError(formatIndonesianFirestoreError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkResolved = async () => {
    if (!activeTicket) return;
    setSubmitting(true);
    setActionError('');
    try {
      await onUpdateTicket(activeTicket, {
        status: 'Resolved',
        responseMessage:
          responseMessage.trim() ||
          'Masalah telah ditangani dan diselesaikan oleh tim Helpdesk IT.',
        resolutionNote:
          resolutionNote.trim() ||
          'Masalah telah ditangani dan diverifikasi berfungsi normal.',
      });
      setResponseMessage('');
    } catch (err) {
      setActionError(formatIndonesianFirestoreError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {currentUser.role === 'admin' ? 'Semua Tiket Sistem' : 'Kelola Tiket'}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Pilih tiket untuk melihat detail laporan, mengambil penugasan, mengubah status, dan mengirim tanggapan solusi.
        </p>
      </div>

      {/* Filter & Search */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(['Semua', ...TICKET_STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                filterStatus === st
                  ? 'bg-white text-[#0F2140] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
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
            placeholder="Cari nomor, judul, atau pelapor..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
          />
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-700">
              Daftar Tiket ({filteredTickets.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Memuat tiket dari database...
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Tidak ada tiket yang cocok dengan filter saat ini.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
              {filteredTickets.map((ticket) => {
                const isSelected = activeTicket?.id === ticket.id;
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => onSelectTicket(ticket.id)}
                    className={`w-full text-left p-4 transition-colors focus-visible:outline-none ${
                      isSelected
                        ? 'bg-slate-100/90'
                        : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-xs font-semibold text-[#0F2140] tabular-nums">
                        {ticket.ticketNumber}
                      </span>
                      <StatusLabel status={ticket.status} />
                    </div>
                    <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                      {ticket.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span>{ticket.ownerName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ticket.category}</span>
                      <span aria-hidden="true">·</span>
                      <PriorityLabel priority={ticket.priority} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Detail & Actions */}
        <div className="xl:col-span-7">
          {!activeTicket ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              Belum ada tiket yang dipilih atau tersedia.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              {/* Ticket Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="font-mono font-semibold text-[#0F2140] tabular-nums">
                      {activeTicket.ticketNumber}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <StatusLabel status={activeTicket.status} />
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <PriorityLabel priority={activeTicket.priority} />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {activeTicket.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {activeTicket.ownerName} ({activeTicket.ownerDepartment}) · {activeTicket.category} · Dibuat {activeTicket.createdAtText}
                  </p>
                </div>

                {!activeTicket.assigneeId && !isLockedForHelpdesk ? (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleTake}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#0F2140] hover:bg-[#19335E] disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Ambil Tiket</span>
                  </button>
                ) : (
                  <div className="text-xs text-right shrink-0">
                    <p className="text-slate-500">Teknisi Penanggung Jawab</p>
                    <p className="font-semibold text-[#0F2140]">
                      {activeTicket.assigneeName || 'Belum ditugaskan'}
                      {activeTicket.assigneeId === currentUser.uid ? ' (Anda)' : ''}
                    </p>
                  </div>
                )}
              </div>

              {/* Deskripsi Masalah */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold text-slate-500">
                  Deskripsi Masalah
                </h3>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {activeTicket.description}
                </p>
              </div>

              {/* Riwayat Tanggapan */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-xs font-semibold text-slate-500">
                  Riwayat Tanggapan ({responses.length})
                </h3>
                {loadingResponses ? (
                  <p className="text-xs text-slate-500">Memuat tanggapan...</p>
                ) : responses.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada tanggapan yang dikirim kepada pelapor.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                    {responses.map((res) => (
                      <div
                        key={res.id}
                        className="border-b border-slate-100 pb-2.5 last:border-0 last:pb-0 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-slate-800">
                            {res.authorName} (
                            {res.authorRole === 'helpdesk'
                              ? 'Helpdesk'
                              : res.authorRole === 'admin'
                              ? 'Admin'
                              : 'User'}
                            )
                          </span>
                          <span className="text-slate-400 tabular-nums">
                            {res.createdAtText}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                          {res.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {actionError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {actionError}
                </p>
              )}

              {isLockedForHelpdesk ? (
                <div className="pt-4 border-t border-slate-200 text-xs text-slate-600">
                  Tiket ini sudah berstatus <strong>Closed</strong>. Hanya Administrator yang dapat membuka kembali tiket yang sudah ditutup.
                </div>
              ) : (
                <form
                  onSubmit={handleSaveUpdate}
                  className="pt-5 border-t border-slate-200 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="manage-status"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Ubah Status Tiket
                      </label>
                      <select
                        id="manage-status"
                        value={statusInput}
                        onChange={(e) => setStatusInput(e.target.value as TicketStatus)}
                        className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
                      >
                        {TICKET_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="manage-response"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Tanggapan / Solusi untuk Pelapor (Opsional)
                    </label>
                    <textarea
                      id="manage-response"
                      rows={2}
                      maxLength={FIELD_LIMITS.MESSAGE_MAX}
                      value={responseMessage}
                      onChange={(e) => setResponseMessage(e.target.value)}
                      placeholder="Tulis tanggapan, pembaruan progres, atau solusi penanganan..."
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="manage-resolution"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Catatan Penyelesaian
                    </label>
                    <textarea
                      id="manage-resolution"
                      rows={3}
                      maxLength={FIELD_LIMITS.NOTE_MAX}
                      value={resolutionNote}
                      onChange={(e) => setResolutionNote(e.target.value)}
                      placeholder="Catat akar masalah dan langkah perbaikan yang dilakukan..."
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                    {statusInput !== 'Resolved' && statusInput !== 'Closed' && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleMarkResolved}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tandai Resolved</span>
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{submitting ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
