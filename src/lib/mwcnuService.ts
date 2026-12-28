import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  handleFirestoreError,
} from './firebase';
import {
  AGENDA_LIST,
  AgendaItem,
  IMG_HERO_MUSYAWARAH,
  IMG_HERO_PENGAJIAN,
  IMG_KAJIAN_KITAB,
  IMG_PENDIDIKAN_MADRASAH,
  IMG_SOSIAL_BAKSOS,
  WARTA_LIST,
  WartaItem,
} from '../data/mwcnuData';

const LEGACY_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/mwcnu_hero_pengajian_1798428835356.jpg': IMG_HERO_PENGAJIAN,
  '/src/assets/images/mwcnu_hero_musyawarah_1798428835442.jpg': IMG_HERO_MUSYAWARAH,
  '/src/assets/images/mwcnu_kajian_kitab_1798428836670.jpg': IMG_KAJIAN_KITAB,
  '/src/assets/images/mwcnu_pendidikan_madrasah_1798428834155.jpg': IMG_PENDIDIKAN_MADRASAH,
  '/src/assets/images/mwcnu_sosial_baksos_1798428838379.jpg': IMG_SOSIAL_BAKSOS,
};

function mapNewsImage(gambar: string): string {
  return LEGACY_IMAGE_MAP[gambar] || gambar;
}

export const COLL_ADMINS = 'admins';
export const COLL_NEWS = 'mwcnu_news';
export const COLL_AGENDA = 'mwcnu_agenda';
export const COLL_ASPIRASI = 'mwcnu_aspirasi';

export const ASPIRASI_TOPIK_LIST = [
  'Usulan Program & Kegiatan',
  'Koordinasi Ranting (PRNU)',
  'Lembaga & Badan Otonom',
  'Kajian / Bahtsul Masail',
  'Sosial & Koin NU (LAZISNU)',
  'Pendidikan & Madrasah',
  'Silaturahmi / Lainnya',
] as const;

export type AspirasiTopik = (typeof ASPIRASI_TOPIK_LIST)[number];
export type AspirasiStatus = 'baru' | 'diproses' | 'selesai';
export type AdminRole = 'superadmin' | 'editor';

export interface AdminUserRecord {
  uid: string;
  email: string;
  name: string;
  role: AdminRole;
  addedBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface NewsRecord extends WartaItem {
  id: string;
  status: 'published' | 'draft';
  authorUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AgendaRecord extends AgendaItem {
  id: string;
  authorUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AspirasiRecord {
  id: string;
  kodeTiket: string;
  nama: string;
  kontak: string;
  unsur: string;
  topik: AspirasiTopik;
  pesan: string;
  status: AspirasiStatus;
  catatanAdmin: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

/** Generate clean safe Firestore doc ID and slug. */
export function makeSlug(text: string): string {
  const cleaned = text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
  return cleaned.length >= 3 ? cleaned : `publikasi-${Date.now()}`;
}

export function makeSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function isValidImageUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > 600) return false;
  return (
    /^https:\/\/.+/.test(trimmed) ||
    /^\/src\/assets\/images\/[a-zA-Z0-9_\-.]+$/.test(trimmed) ||
    /^\/assets\/[a-zA-Z0-9_\-.]+$/.test(trimmed)
  );
}

// ─── Admin Roster ────────────────────────────────────────────────────────────

export async function getAdminRecord(uid: string): Promise<AdminUserRecord | null> {
  const path = `${COLL_ADMINS}/${uid}`;
  try {
    const snap = await getDoc(doc(db, COLL_ADMINS, uid));
    if (!snap.exists()) return null;
    return snap.data() as AdminUserRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listAdmins(): Promise<AdminUserRecord[]> {
  try {
    const q = query(collection(db, COLL_ADMINS), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AdminUserRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLL_ADMINS);
  }
}

export async function upsertAdminRecord(params: {
  uid: string;
  email: string;
  name: string;
  role: AdminRole;
  addedBy: string;
}): Promise<void> {
  const uid = params.uid.trim();
  const path = `${COLL_ADMINS}/${uid}`;
  try {
    const ref = doc(db, COLL_ADMINS, uid);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        email: params.email.trim().slice(0, 160),
        name: params.name.trim().slice(0, 120),
        role: params.role,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        email: params.email.trim().slice(0, 160),
        name: params.name.trim().slice(0, 120),
        role: params.role,
        addedBy: params.addedBy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAdminRecord(uid: string): Promise<void> {
  const path = `${COLL_ADMINS}/${uid}`;
  try {
    await deleteDoc(doc(db, COLL_ADMINS, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ─── Berita & Publikasi Kegiatan (mwcnu_news) ────────────────────────────────

export async function fetchPublishedNews(): Promise<NewsRecord[]> {
  try {
    const q = query(
      collection(db, COLL_NEWS),
      where('status', '==', 'published'),
      limit(30)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data() as Omit<NewsRecord, 'id'>;
      return {
        id: d.id,
        ...data,
        gambar: mapNewsImage(data.gambar),
      };
    });
    items.sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() ?? 0;
      const tb = b.createdAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLL_NEWS);
  }
}

export async function fetchAllNewsAdmin(): Promise<NewsRecord[]> {
  try {
    const q = query(collection(db, COLL_NEWS), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data() as Omit<NewsRecord, 'id'>;
      return {
        id: d.id,
        ...data,
        gambar: mapNewsImage(data.gambar),
      };
    });
    items.sort((a, b) => {
      const ta = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
      const tb = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLL_NEWS);
  }
}

export interface SaveNewsInput {
  id?: string;
  judul: string;
  slug?: string;
  kategori: WartaItem['kategori'];
  tanggal: string;
  penulis: string;
  gambar: string;
  headline: boolean;
  ringkasan: string;
  isi: string[];
  status: 'published' | 'draft';
}

export async function saveNewsArticle(
  input: SaveNewsInput,
  authorUid: string
): Promise<string> {
  const cleanIsi = input.isi
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 25)
    .map((p) => p.slice(0, 4000));

  if (cleanIsi.length === 0) {
    throw new Error('Isi berita harus memiliki minimal satu paragraf.');
  }

  const judul = input.judul.trim().slice(0, 200);
  const slug = makeSlug(input.slug?.trim() || judul);
  const gambar = input.gambar.trim();
  if (!isValidImageUrl(gambar)) {
    throw new Error('URL foto harus diawali https:// atau memilih gambar bawaan.');
  }

  const payload = {
    slug,
    judul,
    kategori: input.kategori,
    tanggal: input.tanggal.trim().slice(0, 60),
    penulis: input.penulis.trim().slice(0, 100),
    gambar,
    headline: Boolean(input.headline),
    ringkasan: input.ringkasan.trim().slice(0, 500),
    isi: cleanIsi,
    status: input.status,
  };

  if (input.id) {
    const path = `${COLL_NEWS}/${input.id}`;
    try {
      await updateDoc(doc(db, COLL_NEWS, input.id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const newId = makeSafeDocId('warta');
    const path = `${COLL_NEWS}/${newId}`;
    try {
      await setDoc(doc(db, COLL_NEWS, newId), {
        ...payload,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return newId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteNewsArticle(id: string): Promise<void> {
  const path = `${COLL_NEWS}/${id}`;
  try {
    await deleteDoc(doc(db, COLL_NEWS, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ─── Agenda Kegiatan (mwcnu_agenda) ──────────────────────────────────────────

export async function fetchAgendaItems(): Promise<AgendaRecord[]> {
  try {
    const q = query(collection(db, COLL_AGENDA), limit(30));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AgendaRecord, 'id'>),
    }));
    items.sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() ?? 0;
      const tb = b.createdAt?.toMillis?.() ?? 0;
      return ta - tb;
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLL_AGENDA);
  }
}

export interface SaveAgendaInput {
  id?: string;
  hari: string;
  bulanTahun: string;
  judul: string;
  kategori: AgendaItem['kategori'];
  waktu: string;
  lokasi: string;
  penyelenggara: string;
  deskripsi: string;
}

export async function saveAgendaItem(
  input: SaveAgendaInput,
  authorUid: string
): Promise<string> {
  const payload = {
    hari: input.hari.trim().slice(0, 4),
    bulanTahun: input.bulanTahun.trim().toUpperCase().slice(0, 24),
    judul: input.judul.trim().slice(0, 180),
    kategori: input.kategori,
    waktu: input.waktu.trim().slice(0, 80),
    lokasi: input.lokasi.trim().slice(0, 180),
    penyelenggara: input.penyelenggara.trim().slice(0, 120),
    deskripsi: input.deskripsi.trim().slice(0, 600),
  };

  if (input.id) {
    const path = `${COLL_AGENDA}/${input.id}`;
    try {
      await updateDoc(doc(db, COLL_AGENDA, input.id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const newId = makeSafeDocId('agenda');
    const path = `${COLL_AGENDA}/${newId}`;
    try {
      await setDoc(doc(db, COLL_AGENDA, newId), {
        ...payload,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return newId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteAgendaItem(id: string): Promise<void> {
  const path = `${COLL_AGENDA}/${id}`;
  try {
    await deleteDoc(doc(db, COLL_AGENDA, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ─── Aspirasi Jamaah (mwcnu_aspirasi) ────────────────────────────────────────

export async function submitAspirasi(params: {
  kodeTiket: string;
  nama: string;
  kontak: string;
  unsur: string;
  topik: AspirasiTopik;
  pesan: string;
}): Promise<string> {
  const newId = makeSafeDocId('asp');
  const path = `${COLL_ASPIRASI}/${newId}`;
  try {
    await setDoc(doc(db, COLL_ASPIRASI, newId), {
      kodeTiket: params.kodeTiket.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40),
      nama: params.nama.trim().slice(0, 120),
      kontak: params.kontak.trim().slice(0, 160),
      unsur: params.unsur.trim().slice(0, 100),
      topik: params.topik,
      pesan: params.pesan.trim().slice(0, 2000),
      status: 'baru',
      catatanAdmin: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAspirasiAdmin(): Promise<AspirasiRecord[]> {
  try {
    const q = query(
      collection(db, COLL_ASPIRASI),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AspirasiRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLL_ASPIRASI);
  }
}

export async function updateAspirasiAdmin(
  id: string,
  status: AspirasiStatus,
  catatanAdmin: string
): Promise<void> {
  const path = `${COLL_ASPIRASI}/${id}`;
  try {
    await updateDoc(doc(db, COLL_ASPIRASI, id), {
      status,
      catatanAdmin: catatanAdmin.trim().slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAspirasiAdmin(id: string): Promise<void> {
  const path = `${COLL_ASPIRASI}/${id}`;
  try {
    await deleteDoc(doc(db, COLL_ASPIRASI, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ─── One-Time Explicit Seed (Triggered ONLY by Admin Button Click) ───────────

export async function seedInitialMwcNuDatabase(authorUid: string): Promise<{
  newsAdded: number;
  agendaAdded: number;
}> {
  const batch = writeBatch(db);
  let newsAdded = 0;
  let agendaAdded = 0;

  try {
    for (const item of WARTA_LIST) {
      const id = `seed-warta-${item.id}`;
      batch.set(doc(db, COLL_NEWS, id), {
        slug: makeSlug(item.slug),
        judul: item.judul.slice(0, 200),
        kategori: item.kategori,
        tanggal: item.tanggal.slice(0, 60),
        penulis: item.penulis.slice(0, 100),
        gambar: item.gambar,
        headline: Boolean(item.headline),
        ringkasan: item.ringkasan.slice(0, 500),
        isi: item.isi.slice(0, 25),
        status: 'published',
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      newsAdded += 1;
    }

    for (const ag of AGENDA_LIST) {
      const id = `seed-agenda-${ag.id}`;
      batch.set(doc(db, COLL_AGENDA, id), {
        hari: ag.hari.slice(0, 4),
        bulanTahun: ag.bulanTahun.slice(0, 24),
        judul: ag.judul.slice(0, 180),
        kategori: ag.kategori,
        waktu: ag.waktu.slice(0, 80),
        lokasi: ag.lokasi.slice(0, 180),
        penyelenggara: ag.penyelenggara.slice(0, 120),
        deskripsi: ag.deskripsi.slice(0, 600),
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      agendaAdded += 1;
    }

    await batch.commit();
    return { newsAdded, agendaAdded };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLL_NEWS}|${COLL_AGENDA}`);
  }
}
