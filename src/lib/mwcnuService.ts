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
  PROGRAM_KERJA,
  ProgramBidang,
  RANTING_LIST,
  UNSUR_KEPENGURUSAN,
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
export const COLL_PENGURUS = 'mwcnu_pengurus';
export const COLL_RANTING = 'mwcnu_ranting';
export const COLL_PROGRAM = 'mwcnu_program';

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

export type PengurusUnsurId = 'mustasyar' | 'syuriyah' | 'awan' | 'tanfidziyah';

export interface PengurusRecord {
  id: string;
  nama: string;
  jabatan: string;
  unsur: PengurusUnsurId;
  keterangan: string;
  foto: string;
  urutan: number;
  authorUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface RantingRecord {
  id: string;
  nama: string;
  ketua: string;
  status: string;
  jadwal: string;
  urutan: number;
  authorUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ProgramKegiatanItem {
  judul: string;
  uraian: string;
  target: string;
}

export interface ProgramRecord {
  id: string;
  kode: string;
  nomor: string;
  nama: string;
  singkat: string;
  deskripsi: string;
  gambar: string;
  sasaran: string;
  poin: string[];
  urutan: number;
  authorUid: string;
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
  if (!trimmed || trimmed.length > 240000) return false;
  return (
    /^https:\/\/.+/.test(trimmed) ||
    /^\/src\/assets\/images\/[a-zA-Z0-9_\-.]+$/.test(trimmed) ||
    /^\/assets\/[a-zA-Z0-9_\-.]+$/.test(trimmed) ||
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)
  );
}

export function encodeProgramPoin(items: ProgramKegiatanItem[]): string[] {
  return items
    .map((item) => {
      const judul = item.judul.trim();
      const uraian = item.uraian.trim();
      const target = item.target.trim();
      if (!judul && !uraian) return '';
      return [judul || 'Kegiatan', uraian || '-', target || 'Berkelanjutan']
        .join(' || ')
        .slice(0, 600);
    })
    .filter(Boolean)
    .slice(0, 15);
}

export function decodeProgramPoin(poin: string[]): ProgramKegiatanItem[] {
  return (poin || [])
    .map((raw) => {
      const parts = String(raw).split(' || ');
      return {
        judul: (parts[0] || '').trim(),
        uraian: (parts[1] || '').trim(),
        target: (parts[2] || '').trim(),
      };
    })
    .filter((it) => it.judul || it.uraian);
}

export function programRecordToBidang(rec: ProgramRecord): ProgramBidang {
  return {
    id: rec.kode,
    nomor: rec.nomor,
    nama: rec.nama,
    singkat: rec.singkat,
    deskripsi: rec.deskripsi,
    gambar: mapNewsImage(rec.gambar),
    sasaran: rec.sasaran,
    kegiatan: decodeProgramPoin(rec.poin),
  };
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
    throw new Error('Foto harus berupa upload gambar yang valid, URL https://, atau gambar bawaan.');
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

// ─── Pengurus (mwcnu_pengurus) ───────────────────────────────────────────────

export async function fetchPengurusList(): Promise<PengurusRecord[]> {
  try {
    const q = query(collection(db, COLL_PENGURUS), limit(80));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data() as Omit<PengurusRecord, 'id'>;
      return {
        id: d.id,
        ...data,
        foto: data.foto ? mapNewsImage(data.foto) : '',
      };
    });
    items.sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0) || a.nama.localeCompare(b.nama));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLL_PENGURUS);
  }
}

export interface SavePengurusInput {
  id?: string;
  nama: string;
  jabatan: string;
  unsur: PengurusUnsurId;
  keterangan: string;
  foto: string;
  urutan: number;
}

export async function savePengurusMember(
  input: SavePengurusInput,
  authorUid: string
): Promise<string> {
  const foto = input.foto.trim();
  if (foto && !isValidImageUrl(foto)) {
    throw new Error('Foto pengurus tidak valid. Gunakan upload foto atau tautan https://.');
  }
  const urutan = Math.max(0, Math.min(999, Math.round(Number(input.urutan) || 0)));
  const payload = {
    nama: input.nama.trim().slice(0, 120),
    jabatan: input.jabatan.trim().slice(0, 100),
    unsur: input.unsur,
    keterangan: input.keterangan.trim().slice(0, 180),
    foto,
    urutan,
  };

  if (input.id) {
    const path = `${COLL_PENGURUS}/${input.id}`;
    try {
      await updateDoc(doc(db, COLL_PENGURUS, input.id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const newId = makeSafeDocId('pengurus');
    const path = `${COLL_PENGURUS}/${newId}`;
    try {
      await setDoc(doc(db, COLL_PENGURUS, newId), {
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

export async function deletePengurusMember(id: string): Promise<void> {
  const path = `${COLL_PENGURUS}/${id}`;
  try {
    await deleteDoc(doc(db, COLL_PENGURUS, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ─── PRNU / Ranting (mwcnu_ranting) ──────────────────────────────────────────

export async function fetchRantingList(): Promise<RantingRecord[]> {
  try {
    const q = query(collection(db, COLL_RANTING), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<RantingRecord, 'id'>),
    }));
    items.sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0) || a.nama.localeCompare(b.nama));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLL_RANTING);
  }
}

export interface SaveRantingInput {
  id?: string;
  nama: string;
  ketua: string;
  status: string;
  jadwal: string;
  urutan: number;
}

export async function saveRantingItem(
  input: SaveRantingInput,
  authorUid: string
): Promise<string> {
  const urutan = Math.max(0, Math.min(999, Math.round(Number(input.urutan) || 0)));
  const payload = {
    nama: input.nama.trim().slice(0, 120),
    ketua: input.ketua.trim().slice(0, 120),
    status: input.status.trim().slice(0, 80),
    jadwal: input.jadwal.trim().slice(0, 120),
    urutan,
  };

  if (input.id) {
    const path = `${COLL_RANTING}/${input.id}`;
    try {
      await updateDoc(doc(db, COLL_RANTING, input.id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const newId = makeSafeDocId('ranting');
    const path = `${COLL_RANTING}/${newId}`;
    try {
      await setDoc(doc(db, COLL_RANTING, newId), {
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

export async function deleteRantingItem(id: string): Promise<void> {
  const path = `${COLL_RANTING}/${id}`;
  try {
    await deleteDoc(doc(db, COLL_RANTING, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ─── Program Kerja (mwcnu_program) ───────────────────────────────────────────

export async function fetchProgramList(): Promise<ProgramRecord[]> {
  try {
    const q = query(collection(db, COLL_PROGRAM), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data() as Omit<ProgramRecord, 'id'>;
      return {
        id: d.id,
        ...data,
        gambar: mapNewsImage(data.gambar),
      };
    });
    items.sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0) || a.nomor.localeCompare(b.nomor));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLL_PROGRAM);
  }
}

export interface SaveProgramInput {
  id?: string;
  kode: string;
  nomor: string;
  nama: string;
  singkat: string;
  deskripsi: string;
  gambar: string;
  sasaran: string;
  kegiatan: ProgramKegiatanItem[];
  urutan: number;
}

export async function saveProgramItem(
  input: SaveProgramInput,
  authorUid: string
): Promise<string> {
  const kode = makeSlug(input.kode || input.nama).slice(0, 40);
  const gambar = input.gambar.trim();
  if (!isValidImageUrl(gambar)) {
    throw new Error('Gambar bidang program tidak valid.');
  }
  const poin = encodeProgramPoin(input.kegiatan);
  if (poin.length === 0) {
    throw new Error('Program kerja wajib memiliki minimal satu rincian kegiatan.');
  }
  const urutan = Math.max(0, Math.min(999, Math.round(Number(input.urutan) || 0)));

  const payload = {
    kode: kode.length >= 2 ? kode : `bidang-${Date.now()}`,
    nomor: input.nomor.trim().slice(0, 6),
    nama: input.nama.trim().slice(0, 140),
    singkat: input.singkat.trim().slice(0, 220),
    deskripsi: input.deskripsi.trim().slice(0, 700),
    gambar,
    sasaran: input.sasaran.trim().slice(0, 160),
    poin,
    urutan,
  };

  if (input.id) {
    const path = `${COLL_PROGRAM}/${input.id}`;
    try {
      await updateDoc(doc(db, COLL_PROGRAM, input.id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const newId = makeSafeDocId('program');
    const path = `${COLL_PROGRAM}/${newId}`;
    try {
      await setDoc(doc(db, COLL_PROGRAM, newId), {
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

export async function deleteProgramItem(id: string): Promise<void> {
  const path = `${COLL_PROGRAM}/${id}`;
  try {
    await deleteDoc(doc(db, COLL_PROGRAM, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ─── One-Time Directory Seed (Pengurus, PRNU & Program Kerja) ────────────────

export async function seedOrgDirectoryDatabase(authorUid: string): Promise<{
  pengurusAdded: number;
  rantingAdded: number;
  programAdded: number;
}> {
  const batch = writeBatch(db);
  let pengurusAdded = 0;
  let rantingAdded = 0;
  let programAdded = 0;

  try {
    UNSUR_KEPENGURUSAN.forEach((unsur) => {
      unsur.anggota.forEach((ang, idx) => {
        const id = `seed-pengurus-${unsur.id}-${idx + 1}`;
        batch.set(doc(db, COLL_PENGURUS, id), {
          nama: ang.nama.slice(0, 120),
          jabatan: ang.jabatan.slice(0, 100),
          unsur: unsur.id,
          keterangan: ang.keterangan.slice(0, 180),
          foto: '',
          urutan: idx + 1,
          authorUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        pengurusAdded += 1;
      });
    });

    RANTING_LIST.forEach((r, idx) => {
      const id = `seed-ranting-${idx + 1}`;
      batch.set(doc(db, COLL_RANTING, id), {
        nama: r.nama.slice(0, 120),
        ketua: '',
        status: r.status.slice(0, 80),
        jadwal: r.jadwal.slice(0, 120),
        urutan: idx + 1,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      rantingAdded += 1;
    });

    PROGRAM_KERJA.forEach((p, idx) => {
      const id = `seed-program-${p.id}`;
      batch.set(doc(db, COLL_PROGRAM, id), {
        kode: makeSlug(p.id).slice(0, 40),
        nomor: p.nomor.slice(0, 6),
        nama: p.nama.slice(0, 140),
        singkat: p.singkat.slice(0, 220),
        deskripsi: p.deskripsi.slice(0, 700),
        gambar: p.gambar,
        sasaran: p.sasaran.slice(0, 160),
        poin: encodeProgramPoin(p.kegiatan),
        urutan: idx + 1,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      programAdded += 1;
    });

    await batch.commit();
    return { pengurusAdded, rantingAdded, programAdded };
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${COLL_PENGURUS}|${COLL_RANTING}|${COLL_PROGRAM}`
    );
  }
}
