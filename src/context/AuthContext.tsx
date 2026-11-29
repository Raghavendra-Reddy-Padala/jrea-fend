import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';
import { Tenant, IgAccountInfo } from '../types';
import { api } from '../api/client';

interface AuthContextType {
  user: User | null;
  tenant: Tenant | null;
  igAccount: IgAccountInfo | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<any>;
  register: (email: string, pass: string, name: string) => Promise<any>;
  loginWithGoogle: () => Promise<any>;
  resetPassword: (email: string) => Promise<any>;
  logout: () => Promise<void>;
  refreshTenantStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [igAccount, setIgAccount] = useState<IgAccountInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchTenantProfile = async () => {
    try {
      const res = await api.getMe();
      setTenant(res.tenant);
      setIgAccount(res.instagramAccount);
    } catch (err) {
      console.error('Failed to load tenant details from backend:', err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await fetchTenantProfile();
      } else {
        setTenant(null);
        setIgAccount(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = (email: string, pass: string) => signInWithEmailAndPassword(auth, email, pass);
  const register = (email: string, pass: string, name: string) =>
    createUserWithEmailAndPassword(auth, email, pass);
  const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
  const resetPassword = (email: string) => sendPasswordResetEmail(auth, email);
  const logout = async () => {
    await signOut(auth);
    setTenant(null);
    setIgAccount(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        tenant,
        igAccount,
        loading,
        login,
        register,
        loginWithGoogle,
        resetPassword,
        logout,
        refreshTenantStatus: fetchTenantProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
