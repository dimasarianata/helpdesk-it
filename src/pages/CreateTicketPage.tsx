import React, { useState } from 'react';
import { Send, ArrowLeft } from 'lucide-react';
import { formatIndonesianFirestoreError } from '../firebase/errorHandler';
import {
  FIELD_LIMITS,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TicketCategory,
  TicketPriority,
  UserAccount,
} from '../types';

interface CreateTicketPageProps {
  currentUser: UserAccount;
  onSubmitTicket: (data: {
    title: string;
    category: TicketCategory;
    priority: TicketPriority;
    description: string;
  }) => Promise<void>;
  onCancel: () => void;
}

export const CreateTicketPage: React.FC<CreateTicketPageProps> = ({
  currentUser,
  onSubmitTicket,
  onCancel,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TicketCategory>('Hardware');
  const [priority, setPriority] = useState<TicketPriority>('Medium');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();

    if (cleanTitle.length < FIELD_LIMITS.TITLE_MIN || cleanTitle.length > FIELD_LIMITS.TITLE_MAX) {
      setError(`Judul masalah harus terdiri dari ${FIELD_LIMITS.TITLE_MIN} hingga ${FIELD_LIMITS.TITLE_MAX} karakter.`);
      return;
    }
    if (cleanDesc.length < FIELD_LIMITS.DESC_MIN || cleanDesc.length > FIELD_LIMITS.DESC_MAX) {
      setError(`Deskripsi kendala harus terdiri dari ${FIELD_LIMITS.DESC_MIN} hingga ${FIELD_LIMITS.DESC_MAX} karakter.`);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSubmitTicket({
        title: cleanTitle,
        category,
        priority,
        description: cleanDesc,
      });
    } catch (err) {
      setError(formatIndonesianFirestoreError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Buat Tiket Bantuan IT
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Isi formulir di bawah ini untuk melaporkan kendala perangkat, jaringan, akun, atau aplikasi.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Kembali</span>
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
      >
        <div className="pb-4 border-b border-slate-100 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>
            Pelapor: <strong className="text-slate-800">{currentUser.name}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Departemen: <strong className="text-slate-800">{currentUser.department}</strong>
          </span>
        </div>

        {/* Judul Masalah */}
        <div>
          <label
            htmlFor="ticket-title"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            Judul Masalah
          </label>
          <input
            id="ticket-title"
            type="text"
            maxLength={FIELD_LIMITS.TITLE_MAX}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError('');
            }}
            placeholder="Contoh: Laptop tidak dapat terhubung ke Wi-Fi kantor"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
          />
        </div>

        {/* Kategori & Prioritas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="ticket-category"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Kategori Masalah
            </label>
            <select
              id="ticket-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TicketCategory)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
            >
              {TICKET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ticket-priority"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Prioritas
            </label>
            <select
              id="ticket-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
            >
              {TICKET_PRIORITIES.map((prio) => (
                <option key={prio} value={prio}>
                  {prio}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Deskripsi */}
        <div>
          <label
            htmlFor="ticket-description"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            Deskripsi Masalah
          </label>
          <textarea
            id="ticket-description"
            rows={5}
            maxLength={FIELD_LIMITS.DESC_MAX}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setError('');
            }}
            placeholder="Jelaskan kronologi kendala, lokasi ruangan/perangkat, atau pesan error yang muncul..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2140] focus:ring-1 focus:ring-[#0F2140]"
          />
        </div>

        {error && (
          <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
            {error}
          </p>
        )}

        <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2140] hover:bg-[#19335E] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F2140]"
          >
            <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{submitting ? 'Mengirim...' : 'Kirim Tiket'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
