import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';
import { FIELD_LIMITS, UserAccount, UserRole } from '../types';
import { formatTimestampId, logActivity } from './activityService';

const BOOTSTRAP_ADMIN_EMAIL = 'dimasarianto200605@gmail.com';

export function translateAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: string }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Email atau kata sandi tidak sesuai. Periksa kembali kredensial Anda.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/email-already-in-use':
      return 'Alamat email ini sudah terdaftar. Silakan masuk menggunakan akun tersebut.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan login. Silakan tunggu beberapa saat lalu coba lagi.';
    case 'auth/popup-closed-by-user':
      return 'Jendela login Google ditutup sebelum proses selesai.';
    case 'auth/operation-not-allowed':
      return 'Metode login Email/Password belum diaktifkan di Firebase Console. Aktifkan di Authentication -> Sign-in method -> Email/Password, atau gunakan tombol Masuk dengan Google.';
    default:
      return error instanceof Error
        ? error.message
        : 'Terjadi kesalahan saat proses autentikasi.';
  }
}

function mapDocToUserAccount(uid: string, data: Record<string, unknown>): UserAccount {
  const created = formatTimestampId(data.createdAt);
  return {
    uid,
    name: String(data.name || ''),
    email: String(data.email || ''),
    role: (data.role as UserRole) || 'user',
    department: String(data.department || 'Umum'),
    active: Boolean(data.active),
    createdAtText: created.text,
    createdAtMs: created.ms,
  };
}

export async function ensureUserProfile(
  firebaseUser: User,
  overrideName?: string,
  overrideDepartment?: string
): Promise<UserAccount> {
  const path = `users/${firebaseUser.uid}`;
  const userRef = doc(db, 'users', firebaseUser.uid);

  try {
    const isBootstrapAdmin =
      firebaseUser.emailVerified &&
      firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;

    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const existingData = snap.data();
      if (isBootstrapAdmin && existingData.role !== 'admin') {
        await updateDoc(userRef, {
          role: 'admin',
          updatedAt: serverTimestamp(),
        });
        return mapDocToUserAccount(firebaseUser.uid, {
          ...existingData,
          role: 'admin',
        });
      }
      return mapDocToUserAccount(firebaseUser.uid, existingData);
    }

    const assignedRole: UserRole = isBootstrapAdmin ? 'admin' : 'user';
    const rawName =
      overrideName?.trim() ||
      firebaseUser.displayName?.trim() ||
      firebaseUser.email?.split('@')[0] ||
      'Pengguna Baru';
    const safeName = rawName.slice(0, FIELD_LIMITS.NAME_MAX).padEnd(2, ' ');
    const safeDept = (overrideDepartment?.trim() || (isBootstrapAdmin ? 'Manajemen IT' : 'Karyawan Umum')).slice(
      0,
      FIELD_LIMITS.DEPT_MAX
    );

    const profilePayload = {
      uid: firebaseUser.uid,
      name: safeName,
      email: (firebaseUser.email || '').slice(0, 150),
      department: safeDept,
      role: assignedRole,
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(userRef, profilePayload);

    const createdProfile: UserAccount = {
      uid: firebaseUser.uid,
      name: safeName,
      email: profilePayload.email,
      department: safeDept,
      role: assignedRole,
      active: true,
      createdAtText: formatTimestampId(null).text,
      createdAtMs: Date.now(),
    };

    await logActivity(createdProfile, 'Mendaftar akun baru', firebaseUser.uid);
    return createdProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loginWithEmail(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerUserWithEmail(payload: {
  name: string;
  email: string;
  password: string;
  department: string;
}): Promise<UserAccount> {
  const cleanName = payload.name.trim();
  const cleanEmail = payload.email.trim();
  const cleanDept = payload.department.trim();

  if (cleanName.length < FIELD_LIMITS.NAME_MIN || cleanName.length > FIELD_LIMITS.NAME_MAX) {
    throw new Error('Nama lengkap harus terdiri dari 2 sampai 100 karakter.');
  }
  if (cleanDept.length < FIELD_LIMITS.DEPT_MIN || cleanDept.length > FIELD_LIMITS.DEPT_MAX) {
    throw new Error('Nama departemen harus terdiri dari 2 sampai 100 karakter.');
  }
  if (payload.password.length < 6) {
    throw new Error('Kata sandi minimal terdiri dari 6 karakter.');
  }

  const cred = await createUserWithEmailAndPassword(auth, cleanEmail, payload.password);
  await updateProfile(cred.user, { displayName: cleanName });
  return ensureUserProfile(cred.user, cleanName, cleanDept);
}

export async function loginWithGoogle(): Promise<UserAccount> {
  const cred = await signInWithPopup(auth, googleProvider);
  return ensureUserProfile(cred.user);
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}
