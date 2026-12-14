import {
  collection,
  doc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';
import {
  FIELD_LIMITS,
  Ticket,
  TicketCategory,
  TicketPriority,
  TicketResponse,
  TicketStatus,
  UserAccount,
} from '../types';
import { formatTimestampId, logActivity } from './activityService';

function mapTicketDoc(id: string, data: Record<string, unknown>): Ticket {
  const created = formatTimestampId(data.createdAt);
  const updated = formatTimestampId(data.updatedAt);

  return {
    id,
    ticketNumber: String(data.ticketNumber || ''),
    title: String(data.title || ''),
    category: (data.category as TicketCategory) || 'Other',
    priority: (data.priority as TicketPriority) || 'Medium',
    description: String(data.description || ''),
    status: (data.status as TicketStatus) || 'Open',
    ownerId: String(data.ownerId || ''),
    ownerName: String(data.ownerName || ''),
    ownerDepartment: String(data.ownerDepartment || ''),
    assigneeId: data.assigneeId ? String(data.assigneeId) : null,
    assigneeName: data.assigneeName ? String(data.assigneeName) : null,
    resolutionNote: String(data.resolutionNote || ''),
    responseCount: typeof data.responseCount === 'number' ? data.responseCount : 0,
    createdAtText: created.text,
    updatedAtText: updated.text,
    createdAtMs: created.ms,
    updatedAtMs: updated.ms,
  };
}

function generateTicketNumber(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `TIK-${year}-${suffix}`;
}

export function subscribeTicketsForActor(
  user: UserAccount,
  onData: (tickets: Ticket[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'tickets';
  const q =
    user.role === 'user'
      ? query(collection(db, path), where('ownerId', '==', user.uid), limit(100))
      : query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapTicketDoc(d.id, d.data()));
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeTicketResponses(
  ticketId: string,
  onData: (responses: TicketResponse[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `tickets/${ticketId}/responses`;
  const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: TicketResponse[] = snapshot.docs.map((d) => {
        const data = d.data();
        const created = formatTimestampId(data.createdAt);
        return {
          id: d.id,
          ticketId: String(data.ticketId || ticketId),
          authorId: String(data.authorId || ''),
          authorName: String(data.authorName || ''),
          authorRole: data.authorRole,
          message: String(data.message || ''),
          createdAtText: created.text,
          createdAtMs: created.ms,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createTicket(
  user: UserAccount,
  payload: {
    title: string;
    category: TicketCategory;
    priority: TicketPriority;
    description: string;
  }
): Promise<{ id: string; ticketNumber: string }> {
  const cleanTitle = payload.title.trim();
  const cleanDesc = payload.description.trim();

  if (cleanTitle.length < FIELD_LIMITS.TITLE_MIN || cleanTitle.length > FIELD_LIMITS.TITLE_MAX) {
    throw new Error('Judul masalah harus terdiri dari 3 sampai 160 karakter.');
  }
  if (cleanDesc.length < FIELD_LIMITS.DESC_MIN || cleanDesc.length > FIELD_LIMITS.DESC_MAX) {
    throw new Error('Deskripsi kendala harus terdiri dari 5 sampai 3000 karakter.');
  }

  const ticketRef = doc(collection(db, 'tickets'));
  const ticketNumber = generateTicketNumber();

  try {
    await setDoc(ticketRef, {
      ticketNumber,
      title: cleanTitle,
      category: payload.category,
      priority: payload.priority,
      description: cleanDesc,
      status: 'Open',
      ownerId: user.uid,
      ownerName: user.name.slice(0, FIELD_LIMITS.NAME_MAX),
      ownerDepartment: user.department.slice(0, FIELD_LIMITS.DEPT_MAX),
      assigneeId: null,
      assigneeName: null,
      resolutionNote: '',
      responseCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `tickets/${ticketRef.id}`);
  }

  await logActivity(user, 'Membuat tiket baru', ticketNumber);
  return { id: ticketRef.id, ticketNumber };
}

export async function addTicketResponse(
  ticket: Ticket,
  actor: UserAccount,
  message: string
): Promise<void> {
  const cleanMsg = message.trim();
  if (cleanMsg.length < FIELD_LIMITS.MESSAGE_MIN || cleanMsg.length > FIELD_LIMITS.MESSAGE_MAX) {
    throw new Error('Pesan tanggapan harus terdiri dari 1 sampai 2000 karakter.');
  }

  const ticketRef = doc(db, 'tickets', ticket.id);
  const responseRef = doc(collection(db, 'tickets', ticket.id, 'responses'));
  const batch = writeBatch(db);

  batch.set(responseRef, {
    ticketId: ticket.id,
    authorId: actor.uid,
    authorName: actor.name.slice(0, FIELD_LIMITS.NAME_MAX),
    authorRole: actor.role,
    message: cleanMsg,
    createdAt: serverTimestamp(),
  });

  batch.update(ticketRef, {
    responseCount: increment(1),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `tickets/${ticket.id}/responses/${responseRef.id}`);
  }

  await logActivity(actor, 'Mengirim tanggapan pada tiket', ticket.ticketNumber);
}

export async function takeTicket(ticket: Ticket, actor: UserAccount): Promise<void> {
  const ticketRef = doc(db, 'tickets', ticket.id);
  const nextStatus: TicketStatus =
    ticket.status === 'Open' ? 'In Progress' : ticket.status;

  try {
    await updateDoc(ticketRef, {
      assigneeId: actor.uid,
      assigneeName: actor.name.slice(0, FIELD_LIMITS.NAME_MAX),
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `tickets/${ticket.id}`);
  }

  await logActivity(actor, 'Mengambil penanganan tiket', ticket.ticketNumber);
}

export async function updateTicketByStaff(
  ticket: Ticket,
  actor: UserAccount,
  payload: {
    status: TicketStatus;
    resolutionNote: string;
    responseMessage: string;
  }
): Promise<void> {
  const cleanNote = payload.resolutionNote.trim().slice(0, FIELD_LIMITS.NOTE_MAX);
  const cleanMsg = payload.responseMessage.trim();

  if (cleanMsg.length > FIELD_LIMITS.MESSAGE_MAX) {
    throw new Error('Tanggapan tidak boleh melebihi 2000 karakter.');
  }

  const ticketRef = doc(db, 'tickets', ticket.id);
  const batch = writeBatch(db);

  const updateFields: Record<string, unknown> = {
    status: payload.status,
    assigneeId: ticket.assigneeId || actor.uid,
    assigneeName: ticket.assigneeName || actor.name.slice(0, FIELD_LIMITS.NAME_MAX),
    resolutionNote: cleanNote,
    updatedAt: serverTimestamp(),
  };

  if (cleanMsg.length > 0) {
    const responseRef = doc(collection(db, 'tickets', ticket.id, 'responses'));
    batch.set(responseRef, {
      ticketId: ticket.id,
      authorId: actor.uid,
      authorName: actor.name.slice(0, FIELD_LIMITS.NAME_MAX),
      authorRole: actor.role,
      message: cleanMsg,
      createdAt: serverTimestamp(),
    });
    updateFields.responseCount = increment(1);
  }

  batch.update(ticketRef, updateFields);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `tickets/${ticket.id}`);
  }

  const actionText =
    payload.status === 'Resolved'
      ? 'Menyelesaikan tiket'
      : payload.status === 'Closed'
      ? 'Menutup tiket'
      : `Mengubah status tiket menjadi ${payload.status}`;

  await logActivity(actor, actionText, ticket.ticketNumber);
}
