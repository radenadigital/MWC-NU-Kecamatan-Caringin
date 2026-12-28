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
  PengurusRecord,
  RantingRecord,
  fetchAgendaItems,
  fetchPengurusList,
  fetchProgramList,
  fetchPublishedNews,
  fetchRantingList,
  getAdminRecord,
  programRecordToBidang,
} from '../lib/mwcnuService';
import {
  AGENDA_LIST,
  AgendaItem,
  PROGRAM_KERJA,
  ProgramBidang,
  RANTING_LIST,
  UNSUR_KEPENGURUSAN,
  WARTA_LIST,
  WartaItem,
} from '../data/mwcnuData';

const DEFAULT_PENGURUS: PengurusRecord[] = UNSUR_KEPENGURUSAN.flatMap((unsur) =>
  unsur.anggota.map((ang, idx) => ({
    id: `static-${unsur.id}-${idx + 1}`,
    nama: ang.nama,
    jabatan: ang.jabatan,
    unsur: unsur.id,
    keterangan: ang.keterangan,
    foto: '',
    urutan: idx + 1,
    authorUid: 'static',
  }))
);

const DEFAULT_RANTING: RantingRecord[] = RANTING_LIST.map((r, idx) => ({
  id: `static-ranting-${idx + 1}`,
  nama: r.nama,
  ketua: '',
  status: r.status,
  jadwal: r.jadwal,
  urutan: idx + 1,
  authorUid: 'static',
}));

interface MwcNuContextValue {
  // Public live data (with initial static fallback until DB is seeded)
  news: WartaItem[];
  agenda: AgendaItem[];
  pengurus: PengurusRecord[];
  ranting: RantingRecord[];
  programs: ProgramBidang[];
  usingLiveNews: boolean;
  usingLiveAgenda: boolean;
  usingLivePengurus: boolean;
  usingLiveRanting: boolean;
  usingLivePrograms: boolean;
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
  const [pengurus, setPengurus] = useState<PengurusRecord[]>(DEFAULT_PENGURUS);
  const [ranting, setRanting] = useState<RantingRecord[]>(DEFAULT_RANTING);
  const [programs, setPrograms] = useState<ProgramBidang[]>(PROGRAM_KERJA);
  const [usingLiveNews, setUsingLiveNews] = useState(false);
  const [usingLiveAgenda, setUsingLiveAgenda] = useState(false);
  const [usingLivePengurus, setUsingLivePengurus] = useState(false);
  const [usingLiveRanting, setUsingLiveRanting] = useState(false);
  const [usingLivePrograms, setUsingLivePrograms] = useState(false);
  const [loadingPublic, setLoadingPublic] = useState(true);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  const refreshPublicContent = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const [liveNews, liveAgenda, livePengurus, liveRanting, livePrograms] =
        await Promise.allSettled([
          fetchPublishedNews(),
          fetchAgendaItems(),
          fetchPengurusList(),
          fetchRantingList(),
          fetchProgramList(),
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

      if (livePengurus.status === 'fulfilled' && livePengurus.value.length > 0) {
        setPengurus(livePengurus.value);
        setUsingLivePengurus(true);
      } else {
        setPengurus(DEFAULT_PENGURUS);
        setUsingLivePengurus(false);
      }

      if (liveRanting.status === 'fulfilled' && liveRanting.value.length > 0) {
        setRanting(liveRanting.value);
        setUsingLiveRanting(true);
      } else {
        setRanting(DEFAULT_RANTING);
        setUsingLiveRanting(false);
      }

      if (livePrograms.status === 'fulfilled' && livePrograms.value.length > 0) {
        setPrograms(livePrograms.value.map(programRecordToBidang));
        setUsingLivePrograms(true);
      } else {
        setPrograms(PROGRAM_KERJA);
        setUsingLivePrograms(false);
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
        pengurus,
        ranting,
        programs,
        usingLiveNews,
        usingLiveAgenda,
        usingLivePengurus,
        usingLiveRanting,
        usingLivePrograms,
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
