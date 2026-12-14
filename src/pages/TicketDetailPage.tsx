import React, { useEffect, useState } from 'react';
import { ArrowLeft, MessageSquarePlus, CheckCircle2 } from 'lucide-react';
import { PriorityLabel, StatusLabel } from '../components/StatusIndicator';
import { formatIndonesianFirestoreError } from '../firebase/errorHandler';
import { subscribeTicketResponses } from '../services/ticketService';
import { FIELD_LIMITS, Ticket, TicketResponse } from '../types';

interface TicketDetailPageProps {
  ticket: Ticket | undefined;
  onBack: () => void;
  onAddReply: (ticket: Ticket, message: string) => Promise<void>;
}

export const TicketDetailPage: React.FC<TicketDetailPageProps> = ({
  ticket,
  onBack,
  onAddReply,
}) => {
  const [responses, setResponses] = useState<TicketResponse[]>([]);
  const [loadingResponses, setLoadingResponses] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ticket?.id) return;
    setLoadingResponses(true);
    const unsubscribe = subscribeTicketResponses(
      ticket.id,
      (items) => {
        setResponses(items);
        setLoadingResponses(false);
      },
      (err) => {
        setError(formatIndonesianFirestoreError(err));
        setLoadingResponses(false);
      }
    );
    return unsubscribe;
  }, [ticket?.id]);

  if (!ticket) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-800">
          Data tiket tidak ditemukan.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2140] rounded-lg"
        >
          Kembali ke Riwayat Tiket
        </button>
      </div>
    );
  }

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = replyText.trim();
    if (!clean) return;
    setSending(true);
    setError('');
    try {
      await onAddReply(ticket, clean);
      setReplyText('');
    } catch (err) {
      setError(formatIndonesianFirestoreError(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali</span>
          </button>
          <span className="font-mono text-sm font-semibold text-[#0F2140] tabular-nums truncate">
            {ticket.ticketNumber}
          </span>
        </div>
        <StatusLabel status={ticket.status} />
      </div>

      {/* Informasi Masalah */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {ticket.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span>
              Kategori: <strong className="text-slate-700">{ticket.category}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              Prioritas: <PriorityLabel priority={ticket.priority} />
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Dilaporkan: {ticket.createdAtText}</span>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <h2 className="text-xs font-semibold text-slate-500 mb-2">
            Deskripsi Kendala
          </h2>
          <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
            {ticket.description}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <p className="text-slate-500">Pelapor</p>
            <p className="font-semibold text-slate-900 mt-0.5">{ticket.ownerName}</p>
            <p className="text-slate-500">{ticket.ownerDepartment}</p>
          </div>
          <div>
            <p className="text-slate-500">Teknisi Penanggung Jawab</p>
            <p className="font-semibold text-slate-900 mt-0.5">
              {ticket.assigneeName || 'Menunggu penugasan'}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Pembaruan Terakhir</p>
            <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">
              {ticket.updatedAtText}
            </p>
          </div>
        </div>
      </section>

      {/* Catatan Penyelesaian */}
      {ticket.resolutionNote && (
        <section className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h2 className="text-sm font-bold">Catatan Penyelesaian Helpdesk</h2>
          </div>
          <p className="text-sm text-emerald-950 leading-relaxed whitespace-pre-line">
            {ticket.resolutionNote}
          </p>
        </section>
      )}

      {/* Tanggapan Helpdesk & Riwayat Komunikasi */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">
            Tanggapan Helpdesk &amp; Riwayat Komunikasi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Catatan pembaruan penanganan secara real-time dari tim IT Support
          </p>
        </div>

        <div className="p-6 space-y-5">
          {loadingResponses ? (
            <p className="text-sm text-slate-500">Memuat riwayat tanggapan...</p>
          ) : responses.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada tanggapan dari tim Helpdesk. Tiket Anda sedang berada dalam antrean pemeriksaan.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {responses.map((res) => (
                <div key={res.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-slate-900">
                        {res.authorName}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span
                        className={`font-semibold ${
                          res.authorRole === 'helpdesk' || res.authorRole === 'admin'
                            ? 'text-[#1E3A5F]'
                            : 'text-slate-600'
                        }`}
                      >
                        {res.authorRole === 'helpdesk'
                          ? 'Tim Helpdesk IT'
                          : res.authorRole === 'admin'
                          ? 'Administrator'
                          : 'Pelapor'}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {res.createdAtText}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {res.message}
                  </p>
                </div>
              ))}
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {ticket.status !== 'Closed' ? (
            <form
              onSubmit={handleSubmitReply}
              className="pt-4 border-t border-slate-200 space-y-3"
            >
              <label
                htmlFor="user-reply"
                className="block text-xs font-semibold text-slate-700"
              >
                Tambahkan Informasi / Balasan ke Helpdesk
              </label>
              <textarea
                id="user-reply"
                rows={3}
                maxLength={FIELD_LIMITS.MESSAGE_MAX}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Tulis informasi tambahan jika diperlukan oleh teknisi..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={sending || !replyText.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{sending ? 'Mengirim...' : 'Kirim Balasan'}</span>
                </button>
              </div>
            </form>
          ) : (
            <p className="pt-4 border-t border-slate-200 text-xs text-slate-500">
              Tiket ini berstatus Closed dan diskusi telah ditutup. Buat tiket baru jika mengalami kendala serupa.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
