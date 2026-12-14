import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';
import { ActivityLog, UserAccount } from '../types';

export function formatTimestampId(ts: unknown): { text: string; ms: number } {
  if (ts instanceof Timestamp) {
    const date = ts.toDate();
    return {
      text: date.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      ms: date.getTime(),
    };
  }
  const now = new Date();
  return {
    text: now.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    ms: now.getTime(),
  };
}

export async function logActivity(
  actor: Pick<UserAccount, 'uid' | 'name' | 'role'>,
  action: string,
  target: string
): Promise<void> {
  const path = 'activity_logs';
  try {
    const logRef = doc(collection(db, path));
    await setDoc(logRef, {
      actorId: actor.uid,
      actorName: actor.name.slice(0, 100),
      actorRole: actor.role,
      action: action.slice(0, 150),
      target: target.slice(0, 128),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Log error without breaking primary UX if needed, or report structured info
    console.error('Gagal mencatat aktivitas sistem:', error);
  }
}

export function subscribeActivityLogs(
  onData: (logs: ActivityLog[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'activity_logs';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ActivityLog[] = snapshot.docs.map((d) => {
        const data = d.data();
        const formatted = formatTimestampId(data.createdAt);
        return {
          id: d.id,
          actorId: String(data.actorId || ''),
          actorName: String(data.actorName || ''),
          actorRole: data.actorRole,
          action: String(data.action || ''),
          target: String(data.target || ''),
          createdAtText: formatted.text,
          createdAtMs: formatted.ms,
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
