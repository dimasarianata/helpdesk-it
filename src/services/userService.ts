import { deleteApp, initializeApp } from 'firebase/app';
import { createUserWithEmailAndPassword, getAuth, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, firebaseConfig } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';
import { FIELD_LIMITS, UserAccount, UserRole } from '../types';
import { formatTimestampId, logActivity } from './activityService';

export function subscribeAllUsers(
  onData: (users: UserAccount[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'users';
  const q = query(collection(db, path), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: UserAccount[] = snapshot.docs.map((d) => {
        const data = d.data();
        const created = formatTimestampId(data.createdAt);
        return {
          uid: d.id,
          name: String(data.name || ''),
          email: String(data.email || ''),
          role: (data.role as UserRole) || 'user',
          department: String(data.department || ''),
          active: Boolean(data.active),
          createdAtText: created.text,
          createdAtMs: created.ms,
        };
      });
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

export async function createAccountByAdmin(
  adminActor: UserAccount,
  payload: {
    name: string;
    email: string;
    password: string;
    department: string;
    role: UserRole;
  }
): Promise<void> {
  const cleanName = payload.name.trim();
  const cleanEmail = payload.email.trim();
  const cleanDept = payload.department.trim();

  if (cleanName.length < FIELD_LIMITS.NAME_MIN || cleanName.length > FIELD_LIMITS.NAME_MAX) {
    throw new Error('Nama lengkap harus terdiri dari 2 sampai 100 karakter.');
  }
  if (cleanDept.length < FIELD_LIMITS.DEPT_MIN || cleanDept.length > FIELD_LIMITS.DEPT_MAX) {
    throw new Error('Departemen harus terdiri dari 2 sampai 100 karakter.');
  }
  if (payload.password.length < 6) {
    throw new Error('Kata sandi awal minimal 6 karakter.');
  }

  // Secondary Firebase App prevents signing out the currently logged-in Admin
  const secondaryApp = initializeApp(firebaseConfig, `admin-provision-${Date.now()}`);
  const secondaryAuth = getAuth(secondaryApp);
  let createdUid = '';

  try {
    const cred = await createUserWithEmailAndPassword(
      secondaryAuth,
      cleanEmail,
      payload.password
    );
    createdUid = cred.user.uid;
    await signOut(secondaryAuth);
  } finally {
    await deleteApp(secondaryApp);
  }

  try {
    await setDoc(doc(db, 'users', createdUid), {
      uid: createdUid,
      name: cleanName,
      email: cleanEmail,
      department: cleanDept,
      role: payload.role,
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${createdUid}`);
  }

  await logActivity(adminActor, `Menambahkan akun ${payload.role}`, cleanEmail);
}

export async function updateUserByAdmin(
  adminActor: UserAccount,
  targetUser: UserAccount,
  updates: Partial<Pick<UserAccount, 'role' | 'active' | 'name' | 'department'>>
): Promise<void> {
  if (targetUser.uid === adminActor.uid) {
    throw new Error('Anda tidak diperbolehkan mengubah role atau status akun Anda sendiri.');
  }

  const userRef = doc(db, 'users', targetUser.uid);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.role !== undefined) payload.role = updates.role;
  if (updates.active !== undefined) payload.active = updates.active;
  if (updates.name !== undefined) {
    const cleanName = updates.name.trim();
    if (cleanName.length < FIELD_LIMITS.NAME_MIN || cleanName.length > FIELD_LIMITS.NAME_MAX) {
      throw new Error('Nama lengkap harus terdiri dari 2 sampai 100 karakter.');
    }
    payload.name = cleanName;
  }
  if (updates.department !== undefined) {
    const cleanDept = updates.department.trim();
    if (cleanDept.length < FIELD_LIMITS.DEPT_MIN || cleanDept.length > FIELD_LIMITS.DEPT_MAX) {
      throw new Error('Departemen harus terdiri dari 2 sampai 100 karakter.');
    }
    payload.department = cleanDept;
  }

  try {
    await updateDoc(userRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUser.uid}`);
  }

  if (updates.name !== undefined || updates.department !== undefined) {
    await logActivity(adminActor, 'Memperbarui data akun pengguna', targetUser.email);
  } else if (updates.role !== undefined) {
    await logActivity(adminActor, `Mengubah role menjadi ${updates.role}`, targetUser.email);
  } else if (updates.active !== undefined) {
    await logActivity(
      adminActor,
      updates.active ? 'Mengaktifkan akun' : 'Menonaktifkan akun',
      targetUser.email
    );
  }
}

export async function deleteUserByAdmin(
  adminActor: UserAccount,
  targetUser: UserAccount
): Promise<void> {
  if (targetUser.uid === adminActor.uid) {
    throw new Error('Anda tidak dapat menghapus akun Anda sendiri.');
  }

  const path = `users/${targetUser.uid}`;
  try {
    await deleteDoc(doc(db, 'users', targetUser.uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }

  await logActivity(adminActor, 'Menghapus profil pengguna', targetUser.email);
}
