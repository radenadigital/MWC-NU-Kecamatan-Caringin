import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  auth,
  signInAdminWithGoogle,
  signOutAdminAccount,
} from '../lib/firebase';
import {
  AdminRole,
  fetchAgendaItems,
  fetchPublishedNews,
  getAdminRecord,
} from '../lib/mwcnuService';
import {
  AGENDA_LIST,
  AgendaItem,
  WARTA_LIST,
  WartaItem,
} from '../data/mwcnuData';

interface MwcNuContextValue {
  // Public live data (with initial static fallback until DB is seeded)
  news: WartaItem[];
  agenda: AgendaItem[];
  usingLiveNews: boolean;
  usingLiveAgenda: boolean;
  loadingPublic: boolean;
  refreshPublicContent: () => Promise<void>;

  // Auth & RBAC state
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  adminRole: AdminRole | null;
  checkingAdmin: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const MwcNuContext = createContext<MwcNuContextValue | null>(null);

export const MwcNuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [news, setNews] = useState<WartaItem[]>(WARTA_LIST);
  const [agenda, setAgenda] = useState<AgendaItem[]>(AGENDA_LIST);
  const [usingLiveNews, setUsingLiveNews] = useState(false);
  const [usingLiveAgenda, setUsingLiveAgenda] = useState(false);
  const [loadingPublic, setLoadingPublic] = useState(true);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  const refreshPublicContent = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const [liveNews, liveAgenda] = await Promise.allSettled([
        fetchPublishedNews(),
        fetchAgendaItems(),
      ]);

      if (liveNews.status === 'fulfilled' && liveNews.value.length > 0) {
        setNews(liveNews.value);
        setUsingLiveNews(true);
      } else {
        setNews(WARTA_LIST);
        setUsingLiveNews(false);
      }

      if (liveAgenda.status === 'fulfilled' && liveAgenda.value.length > 0) {
        setAgenda(liveAgenda.value);
        setUsingLiveAgenda(true);
      } else {
        setAgenda(AGENDA_LIST);
        setUsingLiveAgenda(false);
      }
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicContent();
  }, [refreshPublicContent]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAdminRole(null);

      if (!nextUser) {
        setCheckingAdmin(false);
        setAuthReady(true);
        return;
      }

      setCheckingAdmin(true);
      try {
        if (
          nextUser.emailVerified &&
          nextUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
        ) {
          setAdminRole('superadmin');
        } else if (nextUser.emailVerified) {
          const rec = await getAdminRecord(nextUser.uid);
          setAdminRole(rec?.role ?? null);
        } else {
          setAdminRole(null);
        }
      } catch {
        setAdminRole(null);
      } finally {
        setCheckingAdmin(false);
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = useCallback(async () => {
    await signInAdminWithGoogle();
  }, []);

  const logout = useCallback(async () => {
    await signOutAdminAccount();
    setAdminRole(null);
  }, []);

  const isAdmin = adminRole === 'superadmin' || adminRole === 'editor';
  const isSuperAdmin = adminRole === 'superadmin';

  return (
    <MwcNuContext.Provider
      value={{
        news,
        agenda,
        usingLiveNews,
        usingLiveAgenda,
        loadingPublic,
        refreshPublicContent,
        authReady,
        user,
        isAdmin,
        isSuperAdmin,
        adminRole,
        checkingAdmin,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </MwcNuContext.Provider>
  );
};

export function useMwcNu(): MwcNuContextValue {
  const ctx = useContext(MwcNuContext);
  if (!ctx) {
    throw new Error('useMwcNu must be used within MwcNuProvider');
  }
  return ctx;
}
