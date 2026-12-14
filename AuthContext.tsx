import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../firebase/config';
import { ensureUserProfile, logoutUser } from '../services/authService';
import { UserAccount } from '../types';

interface AuthContextValue {
  firebaseUser: User | null;
  userProfile: UserAccount | null;
  authReady: boolean;
  authError: string | null;
  refreshProfile: () => Promise<void>;
  signOutSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserAccount | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadProfile = async (user: User) => {
    try {
      setAuthError(null);
      const profile = await ensureUserProfile(user);
      setUserProfile(profile);
    } catch (error) {
      console.error('Gagal memuat profil pengguna:', error);
      setAuthError(
        'Gagal memuat profil pengguna dari database. Silakan coba masuk kembali.'
      );
      setUserProfile(null);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await loadProfile(user);
      } else {
        setUserProfile(null);
        setAuthError(null);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (auth.currentUser) {
      await loadProfile(auth.currentUser);
    }
  };

  const signOutSession = async () => {
    await logoutUser();
    setUserProfile(null);
    setFirebaseUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        userProfile,
        authReady,
        authError,
        refreshProfile,
        signOutSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return ctx;
}
