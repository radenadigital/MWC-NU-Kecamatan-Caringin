import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Database,
  ExternalLink,
  Eye,
  FileText,
  Inbox,
  Loader2,
  LogOut,
  MapPinned,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  UserPlus,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useMwcNu } from '../context/MwcNuContext';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  FIRESTORE_DATABASE_ID,
} from '../lib/firebase';
import {
  AdminRole,
  AdminUserRecord,
  AgendaRecord,
  AspirasiRecord,
  AspirasiStatus,
  NewsRecord,
  PengurusRecord,
  ProgramRecord,
  RantingRecord,
  deleteAdminRecord,
  deleteAgendaItem,
  deleteAspirasiAdmin,
  deleteNewsArticle,
  deletePengurusMember,
  deleteProgramItem,
  deleteRantingItem,
  fetchAgendaItems,
  fetchAllNewsAdmin,
  fetchAspirasiAdmin,
  fetchPengurusList,
  fetchProgramList,
  fetchRantingList,
  listAdmins,
  makeSlug,
  saveAgendaItem,
  saveNewsArticle,
  seedInitialMwcNuDatabase,
  updateAspirasiAdmin,
  upsertAdminRecord,
} from '../lib/mwcnuService';
import { compressImageFileToDataUrl } from '../lib/imageUpload';
import {
  AgendaItem,
  NEWS_COVER_PRESETS,
  ORG_INFO,
  PageRoute,
  WartaItem,
} from '../data/mwcnuData';
import { AdminDirectoryTabs } from './AdminDirectoryTabs';
import { MwcNuEmblem } from './MwcNuEmblem';

type AdminTab = 'berita' | 'agenda' | 'pengurus' | 'ranting' | 'program' | 'aspirasi' | 'pengaturan';

interface AdminDashboardProps {
  navigate: (next: PageRoute) => void;
}

const NEWS_CATEGORIES: WartaItem['kategori'][] = [
  'Kabar Organisasi',
  'Dakwah & Kajian',
  'Pendidikan',
  'Sosial & Ekonomi',
];

const AGENDA_CATEGORIES: AgendaItem['kategori'][] = [
  'Pengajian',
  'Organisasi',
  'Pendidikan',
  'Sosial',
];

function formatIndoToday(): string {
  return new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function parseFriendlyError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('Missing or insufficient permissions')) {
    return 'Akses ditolak oleh aturan keamanan database. Pastikan akun Anda terdaftar sebagai admin terverifikasi.';
  }
  if (raw.includes('popup-closed-by-user')) {
    return 'Jendela login Google ditutup sebelum selesai.';
  }
  if (raw.includes('popup-blocked')) {
    return 'Browser memblokir jendela login Google. Izinkan pop-up untuk situs ini.';
  }
  if (raw.includes('unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'domain ini';
    return `Domain "${host}" belum didaftarkan di Authorized Domains Firebase Authentication. Tambahkan "${host}" di Firebase Console > Authentication > Settings > Authorized domains.`;
  }
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed.error) return parsed.error;
  } catch {
    // not JSON
  }
  return raw || 'Terjadi kesalahan saat memproses data.';
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ navigate }) => {
  const {
    authReady,
    user,
    isAdmin,
    isSuperAdmin,
    adminRole,
    checkingAdmin,
    loginWithGoogle,
    logout,
    refreshPublicContent,
  } = useMwcNu();

  const [tab, setTab] = useState<AdminTab>('berita');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [newsList, setNewsList] = useState<NewsRecord[]>([]);
  const [agendaList, setAgendaList] = useState<AgendaRecord[]>([]);
  const [pengurusList, setPengurusList] = useState<PengurusRecord[]>([]);
  const [rantingList, setRantingList] = useState<RantingRecord[]>([]);
  const [programList, setProgramList] = useState<ProgramRecord[]>([]);
  const [aspirasiList, setAspirasiList] = useState<AspirasiRecord[]>([]);
  const [adminList, setAdminList] = useState<AdminUserRecord[]>([]);

  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Confirm delete modal
  const [confirmDelete, setConfirmDelete] = useState<{
    type: 'berita' | 'agenda' | 'pengurus' | 'ranting' | 'program' | 'aspirasi' | 'admin';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // News Editor state
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [newsEditorMode, setNewsEditorMode] = useState<'edit' | 'preview'>('edit');
  const [newsUploading, setNewsUploading] = useState(false);
  const [newsSaving, setNewsSaving] = useState(false);
  const [nJudul, setNJudul] = useState('');
  const [nSlug, setNSlug] = useState('');
  const [nKategori, setNKategori] = useState<WartaItem['kategori']>('Kabar Organisasi');
  const [nTanggal, setNTanggal] = useState(formatIndoToday());
  const [nPenulis, setNPenulis] = useState('Tim Media MWC NU Caringin');
  const [nGambar, setNGambar] = useState(NEWS_COVER_PRESETS[0].url);
  const [nHeadline, setNHeadline] = useState(false);
  const [nStatus, setNStatus] = useState<'published' | 'draft'>('published');
  const [nRingkasan, setNRingkasan] = useState('');
  const [nParagraf, setNParagraf] = useState<string[]>(['']);

  // Agenda Editor state
  const [editingAgendaId, setEditingAgendaId] = useState<string | null>(null);
  const [showAgendaForm, setShowAgendaForm] = useState(false);
  const [agendaSaving, setAgendaSaving] = useState(false);
  const [aHari, setAHari] = useState('01');
  const [aBulanTahun, setABulanTahun] = useState('FEB 2027');
  const [aJudul, setAJudul] = useState('');
  const [aKategori, setAKategori] = useState<AgendaItem['kategori']>('Pengajian');
  const [aWaktu, setAWaktu] = useState('08.30 – 11.30 WIB');
  const [aLokasi, setALokasi] = useState('Aula Sekretariat MWC NU Caringin');
  const [aPenyelenggara, setAPenyelenggara] = useState('MWC NU Caringin');
  const [aDeskripsi, setADeskripsi] = useState('');

  // Aspirasi filter & draft notes
  const [aspFilter, setAspFilter] = useState<'semua' | AspirasiStatus>('semua');
  const [aspNotes, setAspNotes] = useState<Record<string, { status: AspirasiStatus; catatan: string }>>({});
  const [savingAspId, setSavingAspId] = useState<string | null>(null);

  // Add Admin form (superadmin)
  const [adUid, setAdUid] = useState('');
  const [adEmail, setAdEmail] = useState('');
  const [adName, setAdName] = useState('');
  const [adRole, setAdRole] = useState<AdminRole>('editor');
  const [adSaving, setAdSaving] = useState(false);

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [nRes, aRes, pRes, rRes, prRes, aspRes] = await Promise.allSettled([
        fetchAllNewsAdmin(),
        fetchAgendaItems(),
        fetchPengurusList(),
        fetchRantingList(),
        fetchProgramList(),
        fetchAspirasiAdmin(),
      ]);

      if (nRes.status === 'fulfilled') setNewsList(nRes.value);
      if (aRes.status === 'fulfilled') setAgendaList(aRes.value);
      if (pRes.status === 'fulfilled') setPengurusList(pRes.value);
      if (rRes.status === 'fulfilled') setRantingList(rRes.value);
      if (prRes.status === 'fulfilled') setProgramList(prRes.value);
      if (aspRes.status === 'fulfilled') {
        setAspirasiList(aspRes.value);
        const draftMap: Record<string, { status: AspirasiStatus; catatan: string }> = {};
        aspRes.value.forEach((item) => {
          draftMap[item.id] = { status: item.status, catatan: item.catatanAdmin || '' };
        });
        setAspNotes(draftMap);
      }

      if (isSuperAdmin) {
        try {
          const admins = await listAdmins();
          setAdminList(admins);
        } catch {
          setAdminList([]);
        }
      }
    } catch (err) {
      setBannerMsg({ type: 'err', text: parseFriendlyError(err) });
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, isSuperAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAllAdminData();
    }
  }, [isAdmin, loadAllAdminData]);

  const handleLogin = async () => {
    setAuthError(null);
    setLoggingIn(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setAuthError(parseFriendlyError(err));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSeed = async () => {
    if (!user) return;
    setSeeding(true);
    setBannerMsg(null);
    try {
      const res = await seedInitialMwcNuDatabase(user.uid);
      setBannerMsg({
        type: 'ok',
        text: `Berhasil memuat ${res.newsAdded} berita awal dan ${res.agendaAdded} agenda kegiatan ke database.`,
      });
      await Promise.all([loadAllAdminData(), refreshPublicContent()]);
    } catch (err) {
      setBannerMsg({ type: 'err', text: parseFriendlyError(err) });
    } finally {
      setSeeding(false);
    }
  };

  // News handlers
  const openCreateNews = () => {
    setEditingNewsId(null);
    setNewsEditorMode('edit');
    setNJudul('');
    setNSlug('');
    setNKategori('Kabar Organisasi');
    setNTanggal(formatIndoToday());
    setNPenulis(user?.displayName || 'Tim Media MWC NU Caringin');
    setNGambar(NEWS_COVER_PRESETS[0].url);
    setNHeadline(false);
    setNStatus('published');
    setNRingkasan('');
    setNParagraf(['']);
    setShowNewsForm(true);
  };

  const openEditNews = (item: NewsRecord) => {
    setEditingNewsId(item.id);
    setNewsEditorMode('edit');
    setNJudul(item.judul);
    setNSlug(item.slug);
    setNKategori(item.kategori);
    setNTanggal(item.tanggal);
    setNPenulis(item.penulis);
    setNGambar(item.gambar);
    setNHeadline(Boolean(item.headline));
    setNStatus(item.status);
    setNRingkasan(item.ringkasan);
    setNParagraf(item.isi.length > 0 ? [...item.isi] : ['']);
    setShowNewsForm(true);
  };

  const handleNewsPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setNewsUploading(true);
    setBannerMsg(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 960,
        maxHeight: 720,
        maxChars: 215000,
      });
      setNGambar(compressed);
      setBannerMsg({
        type: 'ok',
        text: 'Foto berita berhasil diunggah dan dioptimalkan. Klik Simpan Publikasi untuk menyimpan.',
      });
    } catch (err) {
      setBannerMsg({ type: 'err', text: parseFriendlyError(err) });
    } finally {
      setNewsUploading(false);
    }
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBannerMsg(null);

    if (nJudul.trim().length < 5) {
      setBannerMsg({ type: 'err', text: 'Judul berita minimal 5 karakter.' });
      return;
    }
    if (nRingkasan.trim().length < 10) {
      setBannerMsg({ type: 'err', text: 'Ringkasan berita minimal 10 karakter.' });
      return;
    }

    setNewsSaving(true);
    try {
      await saveNewsArticle(
        {
          id: editingNewsId || undefined,
          judul: nJudul,
          slug: nSlug || makeSlug(nJudul),
          kategori: nKategori,
          tanggal: nTanggal,
          penulis: nPenulis,
          gambar: nGambar,
          headline: nHeadline,
          ringkasan: nRingkasan,
          isi: nParagraf,
          status: nStatus,
        },
        user.uid
      );
      setShowNewsForm(false);
      setEditingNewsId(null);
      setBannerMsg({
        type: 'ok',
        text: editingNewsId
          ? 'Berita / publikasi berhasil diperbarui.'
          : 'Berita / publikasi baru berhasil disimpan.',
      });
      await Promise.all([loadAllAdminData(), refreshPublicContent()]);
    } catch (err) {
      setBannerMsg({ type: 'err', text: parseFriendlyError(err) });
    } finally {
      setNewsSaving(false);
    }
  };

  const handleQuickToggleStatus = async (item: NewsRecord) => {
    if (!user) return;
    setBannerMsg(null);
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    try {
      await saveNewsArticle(
        {
          id: item.id,
          judul: item.judul,
          slug: item.slug,
          kategori: item.kategori,
          tanggal: item.tanggal,
          penulis: item.penulis,
          gambar: item.gambar,
          headline: Boolean(item.headline),
          ringkasan: item.ringkasan,
          isi: item.isi,
          status: nextStatus,
        },
        user.uid
      );
      setBannerMsg({
        type: 'ok',
        text:
          nextStatus === 'published'
            ? `"${item.judul}" kini diterbitkan di portal publik.`
            : `"${item.judul}" dipindahkan ke draf.`,
      });
      await Promise.all([loadAllAdminData(), refreshPublicContent()]);
    } catch (err) {
      setBannerMsg({ type: 'err', text: parseFriendlyError(err) });
    }
  };

  // Agenda handlers
  const openCreateAgenda = () => {
    setEditingAgendaId(null);
    setAHari('01');
    setABulanTahun('FEB 2027');
    setAJudul('');
    setAKategori('Pengajian');
    setAWaktu('08.30 – 11.30 WIB');
    setALokasi('Aula Sekretariat MWC NU Caringin');
    setAPenyelenggara('MWC NU Caringin');
    setADeskripsi('');
    setShowAgendaForm(true);
  };

  const openEditAgenda = (ag: AgendaRecord) => {
    setEditingAgendaId(ag.id);
    setAHari(ag.hari);
    setABulanTahun(ag.bulanTahun);
    setAJudul(ag.judul);
    setAKategori(ag.kategori);
    setAWaktu(ag.waktu);
    setALokasi(ag.lokasi);
    setAPenyelenggara(ag.penyelenggara);
    setADeskripsi(ag.deskripsi);
    setShowAgendaForm(true);
  };

  const handleSaveAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBannerMsg(null);
    if (aJudul.trim().length < 4) {
      setBannerMsg({ type: 'err', text: 'Judul agenda minimal 4 karakter.' });
      return;
    }
    setAgendaSaving(true);
    try {
      await saveAgendaItem(
        {
          id: editingAgendaId || undefined,
          hari: aHari,
          bulanTahun: aBulanTahun,
          judul: aJudul,
          kategori: aKategori,
          waktu: aWaktu,
          lokasi: aLokasi,
          penyelenggara: aPenyelenggara,
          deskripsi: aDeskripsi,
        },
        user.uid
      );
      setShowAgendaForm(false);
      setEditingAgendaId(null);
      setBannerMsg({
        type: 'ok',
        text: editingAgendaId ? 'Agenda berhasil diperbarui.' : 'Agenda baru berhasil ditambahkan.',
      });
      await Promise.all([loadAllAdminData(), refreshPublicContent()]);
    } catch (err) {
      setBannerMsg({ type: 'err', text: parseFriendlyError(err) });
    } finally {
      setAgendaSaving(false);
    }
  };

  // Aspirasi handler
  const handleSaveAspirasi = async (id: string) => {
    const draft = aspNotes[id];
    if (!draft) return;
    setSavingAspId(id);
    setBannerMsg(null);
    try {
      await updateAspirasiAdmin(id, draft.status, draft.catatan);
      setBannerMsg({ type: 'ok', text: 'Status dan catatan aspirasi berhasil diperbarui.' });
      await loadAllAdminData();
    } catch (err) {
      setBannerMsg({ type: 'err', text: parseFriendlyError(err) });
    } finally {
      setSavingAspId(null);
    }
  };

  // Admin roster handler
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isSuperAdmin) return;
    setBannerMsg(null);
    if (!/^[a-zA-Z0-9_-]{4,128}$/.test(adUid.trim())) {
      setBannerMsg({ type: 'err', text: 'UID Firebase hanya boleh berisi huruf, angka, _ atau -.' });
      return;
    }
    if (!adEmail.includes('@')) {
      setBannerMsg({ type: 'err', text: 'Alamat email Google tidak valid.' });
      return;
    }
    setAdSaving(true);
    try {
      await upsertAdminRecord({
        uid: adUid.trim(),
        email: adEmail.trim(),
        name: adName.trim() || adEmail.split('@')[0],
        role: adRole,
        addedBy: user.uid,
      });
      setAdUid('');
      setAdEmail('');
      setAdName('');
      setAdRole('editor');
      setBannerMsg({ type: 'ok', text: 'Akun admin berhasil ditambahkan.' });
      await loadAllAdminData();
    } catch (err) {
      setBannerMsg({ type: 'err', text: parseFriendlyError(err) });
    } finally {
      setAdSaving(false);
    }
  };

  // Confirm delete executor
  const executeDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    setBannerMsg(null);
    try {
      if (confirmDelete.type === 'berita') {
        await deleteNewsArticle(confirmDelete.id);
      } else if (confirmDelete.type === 'agenda') {
        await deleteAgendaItem(confirmDelete.id);
      } else if (confirmDelete.type === 'pengurus') {
        await deletePengurusMember(confirmDelete.id);
      } else if (confirmDelete.type === 'ranting') {
        await deleteRantingItem(confirmDelete.id);
      } else if (confirmDelete.type === 'program') {
        await deleteProgramItem(confirmDelete.id);
      } else if (confirmDelete.type === 'aspirasi') {
        await deleteAspirasiAdmin(confirmDelete.id);
      } else if (confirmDelete.type === 'admin') {
        await deleteAdminRecord(confirmDelete.id);
      }
      setBannerMsg({ type: 'ok', text: `Data "${confirmDelete.label}" berhasil dihapus.` });
      setConfirmDelete(null);
      await Promise.all([loadAllAdminData(), refreshPublicContent()]);
    } catch (err) {
      setBannerMsg({ type: 'err', text: parseFriendlyError(err) });
    } finally {
      setDeleting(false);
    }
  };

  // ─── Loading Gate ──────────────────────────────────────────────────────────
  if (!authReady || checkingAdmin) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-[var(--ink-soft)]">
          <Loader2 className="w-5 h-5 animate-spin text-[var(--lantern)]" />
          <span className="text-[0.95rem] font-medium">Memeriksa sesi autentikasi admin...</span>
        </div>
      </div>
    );
  }

  // ─── Login View (Unauthenticated) ──────────────────────────────────────────
  if (!user) {
    return (
      <div className="nu-bg-light-grid py-14 md:py-20 min-h-[75vh] flex items-center">
        <div className="nu-container max-w-[460px]">
          <div className="rounded-[8px] border border-[var(--line)] bg-white overflow-hidden shadow-sm">
            <div className="nu-accent-bar" />
            <div className="p-7 md:p-8">
              <div className="flex flex-col items-center text-center mb-6">
                <MwcNuEmblem variant="full" className="h-24 w-auto mb-3" />
                <h1 className="m-0 font-[family-name:var(--font-serif)] text-[1.55rem] font-normal text-[var(--super-deep)]">
                  Panel Admin {ORG_INFO.namaSingkat}
                </h1>
                <p className="m-0 mt-2 text-[0.9rem] text-[var(--ink-soft)] leading-relaxed">
                  Masuk menggunakan akun Google pengurus terverifikasi untuk mengelola berita, publikasi kegiatan, agenda, dan aspirasi jamaah.
                </p>
              </div>

              {authError && (
                <div className="mb-4 p-3 rounded-[4px] border border-red-200 bg-red-50 text-[0.86rem] text-red-700">
                  {authError}
                </div>
              )}

              <button
                type="button"
                onClick={handleLogin}
                disabled={loggingIn}
                className="w-full py-3 px-4 rounded-[4px] bg-[var(--super-deep)] hover:bg-[var(--lantern)] text-white text-[0.94rem] font-semibold border-0 cursor-pointer inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
              >
                {loggingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                )}
                {loggingIn ? 'Menghubungkan akun...' : 'Masuk dengan Google'}
              </button>

              <div className="mt-6 pt-5 border-t border-[var(--line)] flex items-center justify-between text-[0.82rem] text-[var(--ink-soft)]">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'beranda' })}
                  className="bg-transparent border-0 p-0 text-[var(--super-royal)] hover:text-[var(--lantern)] font-semibold cursor-pointer inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Portal
                </button>
                <span className="tabular-nums">Firebase Auth</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── Access Denied Gate (Signed-in Non-Admin) ──────────────────────────────
  if (!isAdmin) {
    return (
      <div className="nu-bg-light-grid py-14 md:py-20 min-h-[75vh] flex items-center">
        <div className="nu-container max-w-[500px]">
          <div className="rounded-[8px] border border-[var(--line)] bg-white overflow-hidden shadow-sm">
            <div className="h-1 bg-amber-500" />
            <div className="p-7 md:p-8 text-center">
              <h1 className="m-0 font-[family-name:var(--font-serif)] text-[1.5rem] font-normal text-[var(--super-deep)]">
                Akses Admin Terbatas
              </h1>
              <p className="m-0 mt-3 text-[0.92rem] text-[var(--ink-soft)] leading-relaxed">
                Akun <strong>{user.email}</strong> belum memiliki izin admin pada panel {ORG_INFO.namaSingkat}. Hubungi Super Admin untuk mendaftarkan UID berikut jika Anda adalah pengurus:
              </p>
              <div className="mt-4 p-3 rounded-[4px] bg-[var(--surface)] border border-[var(--line)] font-mono text-[0.8rem] text-[var(--super-deep)] break-all select-all">
                {user.uid}
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="px-4 py-2.5 rounded-[4px] bg-[var(--super-deep)] hover:bg-[var(--lantern)] text-white text-[0.9rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Keluar Akun
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'beranda' })}
                  className="px-4 py-2.5 rounded-[4px] bg-white border border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--super-royal)] text-[0.9rem] font-semibold cursor-pointer transition-colors"
                >
                  Kembali ke Beranda
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // KPI calculations
  const publishedCount = newsList.filter((n) => n.status === 'published').length;
  const draftCount = newsList.filter((n) => n.status === 'draft').length;
  const newAspirasiCount = aspirasiList.filter((a) => a.status === 'baru').length;
  const filteredAspirasi =
    aspFilter === 'semua'
      ? aspirasiList
      : aspirasiList.filter((a) => a.status === aspFilter);

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'berita', label: 'Berita & Publikasi', icon: <Newspaper className="w-4 h-4" />, badge: newsList.length },
    { id: 'agenda', label: 'Agenda Kegiatan', icon: <Calendar className="w-4 h-4" />, badge: agendaList.length },
    { id: 'pengurus', label: 'Pengurus & Foto', icon: <UserRound className="w-4 h-4" />, badge: pengurusList.length },
    { id: 'ranting', label: 'PRNU (Ranting)', icon: <MapPinned className="w-4 h-4" />, badge: rantingList.length },
    { id: 'program', label: 'Program Kerja', icon: <Briefcase className="w-4 h-4" />, badge: programList.length },
    { id: 'aspirasi', label: 'Aspirasi Masuk', icon: <Inbox className="w-4 h-4" />, badge: newAspirasiCount || undefined },
    { id: 'pengaturan', label: 'Admin & Database', icon: <Users className="w-4 h-4" /> },
  ];

  // ─── Authorized Admin Panel Workspace ──────────────────────────────────────
  return (
    <div className="nu-bg-light-grid min-h-[82vh] pb-16">
      {/* Top Panel Strip */}
      <div className="nu-bg-dark-grid text-white border-b border-white/10">
        <div className="nu-container py-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="rounded-[6px] bg-white p-1.5 shrink-0">
              <MwcNuEmblem variant="emblem" className="h-9 w-auto" />
            </div>
            <div>
              <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                Panel Pengelolaan · {adminRole === 'superadmin' ? 'Super Admin' : 'Editor'}
              </span>
              <h1 className="m-0 font-[family-name:var(--font-serif)] text-[1.45rem] font-normal text-white leading-tight">
                Dashboard {ORG_INFO.namaSingkat}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden sm:block text-right pr-2 border-r border-white/15">
              <span className="block text-[0.84rem] font-semibold text-white">
                {user.displayName || 'Pengurus Admin'}
              </span>
              <span className="block text-[0.75rem] text-blue-200">{user.email}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'beranda' })}
              className="px-3.5 py-2 rounded-[4px] bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[0.84rem] font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Portal Publik
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-3.5 py-2 rounded-[4px] bg-red-600/85 hover:bg-red-600 border-0 text-white text-[0.84rem] font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar
            </button>
          </div>
        </div>
      </div>

      <div className="nu-container pt-7">
        {/* Feedback Banner */}
        {bannerMsg && (
          <div
            className={`mb-6 px-4 py-3 rounded-[4px] border flex items-center justify-between gap-3 text-[0.9rem] ${
              bannerMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {bannerMsg.text}
            </span>
            <button
              type="button"
              onClick={() => setBannerMsg(null)}
              aria-label="Tutup pesan"
              className="bg-transparent border-0 p-1 cursor-pointer text-current opacity-70 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* KPI Overview Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
          {[
            { label: 'Berita Terbit', val: publishedCount, accent: 'text-[var(--lantern)]' },
            { label: 'Draf Berita', val: draftCount, accent: 'text-[var(--super-royal)]' },
            { label: 'Agenda Kegiatan', val: agendaList.length, accent: 'text-[var(--super-deep)]' },
            { label: 'Aspirasi Baru', val: newAspirasiCount, accent: 'text-amber-700' },
          ].map((k) => (
            <div key={k.label} className="rounded-[6px] border border-[var(--line)] bg-white p-4">
              <span className="block text-[0.76rem] font-semibold uppercase tracking-[0.08em] text-[var(--ink-soft)]">
                {k.label}
              </span>
              <span className={`block mt-1 font-[family-name:var(--font-serif)] text-[1.9rem] leading-none tabular-nums ${k.accent}`}>
                {k.val}
              </span>
            </div>
          ))}
        </div>

        {/* One-Click Database Seed Callout when Empty */}
        {!loadingData && newsList.length === 0 && agendaList.length === 0 && (
          <div className="mb-7 rounded-[6px] border border-[var(--lantern-bright)]/40 bg-[var(--lantern-soft)] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="m-0 text-[1rem] font-semibold text-[var(--lantern-deep)] flex items-center gap-2">
                <Database className="w-4 h-4" /> Database Siap Diisi Data Awal
              </h2>
              <p className="m-0 mt-1 text-[0.88rem] text-[var(--ink-soft)]">
                Koleksi berita dan agenda di Firestore masih kosong. Anda dapat langsung menambahkan berita baru atau memuat 5 berita &amp; 5 agenda awal MWC NU Caringin dengan satu klik.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="px-4 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.88rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {seeding ? 'Memuat data...' : 'Muat Data Awal'}
            </button>
          </div>
        )}

        {/* Main Panel Grid (Left Rail + Content) */}
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-start">
          {/* Sidebar Navigation */}
          <aside className="rounded-[6px] border border-[var(--line)] bg-white p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[4px] border-0 text-[0.88rem] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors text-left ${
                    active
                      ? 'bg-[var(--super-deep)] text-white'
                      : 'bg-transparent text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    {t.icon}
                    {t.label}
                  </span>
                  {typeof t.badge === 'number' && t.badge > 0 && (
                    <span
                      className={`text-[0.72rem] tabular-nums px-1.5 py-0.5 rounded-[3px] ${
                        active
                          ? 'bg-emerald-400 text-[#043927]'
                          : 'bg-[var(--surface)] text-[var(--ink-soft)]'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="hidden lg:block pt-2 mt-2 border-t border-[var(--line)]">
              <button
                type="button"
                onClick={() => void loadAllAdminData()}
                disabled={loadingData}
                className="w-full flex items-center gap-2 px-3.5 py-2 rounded-[4px] bg-transparent hover:bg-[var(--surface)] border-0 text-[0.82rem] font-semibold text-[var(--super-royal)] cursor-pointer transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                Muat Ulang Data
              </button>
            </div>
          </aside>

          {/* Active Workspace */}
          <div className="rounded-[6px] border border-[var(--line)] bg-white p-5 md:p-6 min-w-0">
            {/* ─────────── TAB 1: BERITA & PUBLIKASI KEGIATAN ─────────── */}
            {tab === 'berita' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--line)]">
                  <div>
                    <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.38rem] font-normal text-[var(--super-deep)]">
                      Kelola Berita &amp; Publikasi Kegiatan
                    </h2>
                    <p className="m-0 mt-0.5 text-[0.86rem] text-[var(--ink-soft)]">
                      Perbarui berita, liputan pengajian, dan artikel organisasi secara langsung.
                    </p>
                  </div>
                  {!showNewsForm && (
                    <button
                      type="button"
                      onClick={openCreateNews}
                      className="px-4 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.88rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" /> Tambah Berita
                    </button>
                  )}
                </div>

                {showNewsForm ? (
                  <form onSubmit={handleSaveNews} className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="m-0 text-[1.02rem] font-semibold text-[var(--super-deep)]">
                        {editingNewsId ? 'Edit Publikasi' : 'Tulis Berita / Publikasi Baru'}
                      </h3>
                      <div className="flex items-center gap-2">
                        <div className="inline-flex rounded-[4px] border border-[var(--line)] bg-[var(--surface)] p-0.5">
                          <button
                            type="button"
                            onClick={() => setNewsEditorMode('edit')}
                            className={`px-3 py-1 rounded-[3px] text-[0.78rem] font-semibold border-0 cursor-pointer transition-colors ${
                              newsEditorMode === 'edit'
                                ? 'bg-[var(--super-deep)] text-white'
                                : 'bg-transparent text-[var(--ink-soft)]'
                            }`}
                          >
                            Editor
                          </button>
                          <button
                            type="button"
                            onClick={() => setNewsEditorMode('preview')}
                            className={`px-3 py-1 rounded-[3px] text-[0.78rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-1 transition-colors ${
                              newsEditorMode === 'preview'
                                ? 'bg-[var(--lantern)] text-white'
                                : 'bg-transparent text-[var(--ink-soft)]'
                            }`}
                          >
                            <Eye className="w-3.5 h-3.5" /> Pratinjau
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setShowNewsForm(false);
                            setEditingNewsId(null);
                          }}
                          className="bg-transparent border-0 text-[0.84rem] font-semibold text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer inline-flex items-center gap-1"
                        >
                          <X className="w-4 h-4" /> Batal
                        </button>
                      </div>
                    </div>

                    {newsEditorMode === 'preview' ? (
                      <div className="rounded-[6px] border border-[var(--line)] bg-white p-5 md:p-6 space-y-4">
                        <div className="text-[0.74rem] font-mono text-[var(--ink-soft)] pb-3 border-b border-[var(--line)]">
                          Pratinjau tautan: <span className="text-[var(--super-royal)]">#/warta/{nSlug || makeSlug(nJudul || 'publikasi-baru')}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[0.8rem] text-[var(--ink-soft)]">
                          <span className="font-semibold uppercase tracking-[0.12em] text-[var(--lantern)]">
                            {nKategori}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{nTanggal || formatIndoToday()}</span>
                          <span aria-hidden="true">·</span>
                          <span>{nPenulis || 'Tim Media MWC NU Caringin'}</span>
                        </div>
                        <h3 className="m-0 font-[family-name:var(--font-serif)] text-[1.6rem] md:text-[1.95rem] font-normal leading-tight text-[var(--super-deep)]">
                          {nJudul.trim() || 'Judul berita akan tampil di sini'}
                        </h3>
                        {nGambar && (
                          <div className="rounded-[6px] overflow-hidden border border-[var(--line)] aspect-[16/9] bg-[var(--super-deep)]">
                            <img
                              src={nGambar}
                              alt={nJudul || 'Pratinjau foto'}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        {nRingkasan.trim() && (
                          <p className="m-0 text-[0.96rem] italic text-[var(--ink-soft)] border-l-2 border-[var(--lantern)] pl-3">
                            {nRingkasan}
                          </p>
                        )}
                        <div className="space-y-3 text-[0.98rem] leading-[1.75] text-[var(--ink)]">
                          {nParagraf.filter((p) => p.trim()).length > 0 ? (
                            nParagraf
                              .filter((p) => p.trim())
                              .map((p, idx) => (
                                <p key={idx} className="m-0">
                                  {p}
                                </p>
                              ))
                          ) : (
                            <p className="m-0 text-[var(--ink-soft)]">
                              Isi paragraf berita belum ditulis.
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Judul Berita / Kegiatan *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={200}
                          value={nJudul}
                          onChange={(e) => {
                            setNJudul(e.target.value);
                            if (!editingNewsId) setNSlug(makeSlug(e.target.value));
                          }}
                          placeholder="Contoh: Pengajian Rutin & Santunan Koin NU Caringin"
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem] text-[var(--ink)] focus:outline-none focus:border-[var(--lantern-bright)]"
                        />
                      </div>

                      <div>
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Kategori *
                        </label>
                        <select
                          value={nKategori}
                          onChange={(e) => setNKategori(e.target.value as WartaItem['kategori'])}
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--lantern-bright)]"
                        >
                          {NEWS_CATEGORIES.map((k) => (
                            <option key={k} value={k}>
                              {k}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Tanggal Publikasi *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={60}
                          value={nTanggal}
                          onChange={(e) => setNTanggal(e.target.value)}
                          placeholder="27 Desember 2026"
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem] text-[var(--ink)] focus:outline-none focus:border-[var(--lantern-bright)]"
                        />
                      </div>

                      <div>
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Penulis / Unit *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={nPenulis}
                          onChange={(e) => setNPenulis(e.target.value)}
                          placeholder="Tim Media MWC NU Caringin"
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem] text-[var(--ink)] focus:outline-none focus:border-[var(--lantern-bright)]"
                        />
                      </div>

                      <div>
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Status Publikasi *
                        </label>
                        <select
                          value={nStatus}
                          onChange={(e) => setNStatus(e.target.value as 'published' | 'draft')}
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--lantern-bright)]"
                        >
                          <option value="published">Terbitkan (Tampil di Portal)</option>
                          <option value="draft">Simpan sebagai Draf</option>
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Slug URL
                        </label>
                        <input
                          type="text"
                          maxLength={140}
                          value={nSlug}
                          onChange={(e) => setNSlug(makeSlug(e.target.value))}
                          className="w-full px-3.5 py-2 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] font-mono text-[0.82rem] text-[var(--ink-soft)]"
                        />
                      </div>
                    </div>

                    {/* Cover Image Selection + Direct Device Upload */}
                    <div className="p-4 rounded-[6px] border border-[var(--line)] bg-[var(--surface)] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-[0.84rem] font-semibold text-[var(--ink)]">
                          Foto Utama (Upload Perangkat, Pilih Bawaan, atau URL HTTPS)
                        </label>
                        <label className="px-3.5 py-1.5 rounded-[4px] bg-[var(--super-deep)] hover:bg-[var(--lantern)] text-white text-[0.8rem] font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors">
                          {newsUploading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>{newsUploading ? 'Mengompresi...' : 'Upload Foto'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => void handleNewsPhotoUpload(e)}
                            className="sr-only"
                          />
                        </label>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                        {NEWS_COVER_PRESETS.map((p) => {
                          const selected = nGambar === p.url;
                          return (
                            <button
                              key={p.url}
                              type="button"
                              onClick={() => setNGambar(p.url)}
                              className={`p-1 rounded-[4px] border bg-white cursor-pointer text-left transition-colors ${
                                selected
                                  ? 'border-[var(--lantern-bright)] ring-2 ring-[var(--lantern-bright)]/30'
                                  : 'border-[var(--line)] hover:border-[var(--super-royal)]'
                              }`}
                            >
                              <img
                                src={p.url}
                                alt={p.label}
                                referrerPolicy="no-referrer"
                                className="w-full h-14 object-cover rounded-[2px] block"
                              />
                              <span className="block text-[0.68rem] font-medium text-[var(--ink-soft)] mt-1 truncate">
                                {p.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {nGambar && (
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <img
                            src={nGambar}
                            alt="Pratinjau sampul berita"
                            referrerPolicy="no-referrer"
                            className="w-28 h-16 object-cover rounded-[4px] border border-[var(--line-strong)] bg-white shrink-0"
                          />
                          <div className="min-w-0 flex-1 text-[0.78rem] text-[var(--ink-soft)]">
                            {nGambar.startsWith('data:image/') ? (
                              <span className="text-[var(--lantern-deep)] font-medium">
                                Foto berhasil diunggah dari perangkat ({Math.round(nGambar.length / 1024)} KB)
                              </span>
                            ) : (
                              <input
                                type="text"
                                required
                                maxLength={600}
                                value={nGambar}
                                onChange={(e) => setNGambar(e.target.value)}
                                placeholder="https://... atau pilih foto bawaan di atas"
                                className="w-full px-3 py-1.5 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.84rem] text-[var(--ink)] focus:outline-none focus:border-[var(--lantern-bright)]"
                              />
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                        Ringkasan Singkat *
                      </label>
                      <textarea
                        required
                        rows={2}
                        maxLength={500}
                        value={nRingkasan}
                        onChange={(e) => setNRingkasan(e.target.value)}
                        placeholder="Ringkasan satu sampai dua kalimat yang tampil di kartu berita..."
                        className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem] text-[var(--ink)] focus:outline-none focus:border-[var(--lantern-bright)] resize-y"
                      />
                    </div>

                    {/* Body Paragraphs */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-[0.84rem] font-semibold text-[var(--ink)]">
                          Paragraf Isi Berita * ({nParagraf.length}/25)
                        </label>
                        {nParagraf.length < 25 && (
                          <button
                            type="button"
                            onClick={() => setNParagraf((prev) => [...prev, ''])}
                            className="bg-transparent border-0 text-[0.8rem] font-semibold text-[var(--super-royal)] hover:text-[var(--lantern)] cursor-pointer inline-flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> Tambah Paragraf
                          </button>
                        )}
                      </div>
                      <div className="space-y-2.5">
                        {nParagraf.map((para, idx) => (
                          <div key={idx} className="flex gap-2 items-start">
                            <textarea
                              rows={3}
                              required={idx === 0}
                              maxLength={4000}
                              value={para}
                              onChange={(e) => {
                                const val = e.target.value;
                                setNParagraf((prev) => prev.map((p, i) => (i === idx ? val : p)));
                              }}
                              placeholder={`Paragraf ${idx + 1}...`}
                              className="flex-1 px-3.5 py-2 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem] text-[var(--ink)] focus:outline-none focus:border-[var(--lantern-bright)] resize-y"
                            />
                            {nParagraf.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setNParagraf((prev) => prev.filter((_, i) => i !== idx))}
                                aria-label={`Hapus paragraf ${idx + 1}`}
                                className="p-2 rounded-[4px] border border-[var(--line)] text-red-600 hover:bg-red-50 bg-white cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2.5 cursor-pointer text-[0.9rem] text-[var(--ink)]">
                      <input
                        type="checkbox"
                        checked={nHeadline}
                        onChange={(e) => setNHeadline(e.target.checked)}
                        className="w-4 h-4 accent-[var(--lantern)]"
                      />
                      Tampilkan sebagai <strong>Sorotan Utama (Hero Slider)</strong> di halaman Beranda
                    </label>
                      </>
                    )}

                    <div className="pt-4 border-t border-[var(--line)] flex flex-wrap gap-3">
                      <button
                        type="submit"
                        disabled={newsSaving || newsUploading}
                        className="px-5 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.9rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 transition-colors disabled:opacity-60"
                      >
                        {newsSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                        {editingNewsId ? 'Simpan Perubahan' : 'Simpan Publikasi'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewsEditorMode((m) => (m === 'edit' ? 'preview' : 'edit'))}
                        className="px-4 py-2.5 rounded-[4px] bg-[var(--surface)] border border-[var(--line-strong)] text-[var(--super-deep)] text-[0.88rem] font-semibold cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-4 h-4" />
                        {newsEditorMode === 'edit' ? 'Pratinjau' : 'Kembali ke Editor'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewsForm(false);
                          setEditingNewsId(null);
                        }}
                        className="px-5 py-2.5 rounded-[4px] bg-white border border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--super-royal)] text-[0.9rem] font-semibold cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </form>
                ) : loadingData ? (
                  <div className="py-12 flex justify-center text-[var(--ink-soft)]">
                    <Loader2 className="w-5 h-5 animate-spin text-[var(--lantern)]" />
                  </div>
                ) : newsList.length === 0 ? (
                  <div className="py-12 text-center text-[var(--ink-soft)]">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="m-0 text-[0.92rem]">
                      Belum ada berita tersimpan di database. Klik <strong>Tambah Berita</strong> atau <strong>Muat Data Awal</strong> di atas.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--line)]">
                    {newsList.map((item) => (
                      <article
                        key={item.id}
                        className="py-4 first:pt-0 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
                      >
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                          <img
                            src={item.gambar}
                            alt={item.judul}
                            referrerPolicy="no-referrer"
                            className="w-20 h-14 object-cover rounded-[4px] border border-[var(--line)] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.74rem] font-semibold uppercase tracking-[0.06em]">
                              <span
                                className={
                                  item.status === 'published'
                                    ? 'text-[var(--lantern)]'
                                    : 'text-amber-700'
                                }
                              >
                                {item.status === 'published' ? 'Terbit' : 'Draf'}
                              </span>
                              <span className="text-[var(--line-strong)]">·</span>
                              <span className="text-[var(--super-royal)]">{item.kategori}</span>
                              {item.headline && (
                                <>
                                  <span className="text-[var(--line-strong)]">·</span>
                                  <span className="inline-flex items-center gap-1 text-emerald-700">
                                    <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" /> Sorotan
                                  </span>
                                </>
                              )}
                            </div>
                            <h3 className="m-0 mt-1 text-[0.96rem] font-semibold text-[var(--super-deep)] leading-snug line-clamp-1">
                              {item.judul}
                            </h3>
                            <p className="m-0 mt-0.5 text-[0.8rem] text-[var(--ink-soft)]">
                              {item.penulis} · {item.tanggal}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {item.status === 'published' && (
                            <button
                              type="button"
                              onClick={() => navigate({ page: 'detail-warta', slug: item.slug })}
                              aria-label={`Buka ${item.judul}`}
                              title="Lihat halaman berita"
                              className="p-2 rounded-[4px] border border-[var(--line)] bg-white hover:border-[var(--lantern)] text-[var(--lantern)] cursor-pointer transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleQuickToggleStatus(item)}
                            className="px-2.5 py-1.5 rounded-[4px] border border-[var(--line-strong)] bg-white hover:border-[var(--lantern)] text-[0.78rem] font-semibold text-[var(--ink)] cursor-pointer transition-colors"
                          >
                            {item.status === 'published' ? 'Jadikan Draf' : 'Terbitkan'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditNews(item)}
                            aria-label={`Edit ${item.judul}`}
                            className="p-2 rounded-[4px] border border-[var(--line)] bg-white hover:border-[var(--super-royal)] text-[var(--super-royal)] cursor-pointer transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                type: 'berita',
                                id: item.id,
                                label: item.judul,
                              })
                            }
                            aria-label={`Hapus ${item.judul}`}
                            className="p-2 rounded-[4px] border border-[var(--line)] bg-white hover:border-red-400 text-red-600 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ─────────── TAB 2: AGENDA KEGIATAN ─────────── */}
            {tab === 'agenda' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--line)]">
                  <div>
                    <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.38rem] font-normal text-[var(--super-deep)]">
                      Kelola Agenda Kegiatan
                    </h2>
                    <p className="m-0 mt-0.5 text-[0.86rem] text-[var(--ink-soft)]">
                      Jadwal pengajian, Turba, workshop, dan bakti sosial MWC NU Caringin.
                    </p>
                  </div>
                  {!showAgendaForm && (
                    <button
                      type="button"
                      onClick={openCreateAgenda}
                      className="px-4 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.88rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" /> Tambah Agenda
                    </button>
                  )}
                </div>

                {showAgendaForm ? (
                  <form onSubmit={handleSaveAgenda} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Tanggal (Angka) *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={4}
                          value={aHari}
                          onChange={(e) => setAHari(e.target.value)}
                          placeholder="04"
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                        />
                      </div>
                      <div>
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Bulan &amp; Tahun *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={24}
                          value={aBulanTahun}
                          onChange={(e) => setABulanTahun(e.target.value.toUpperCase())}
                          placeholder="FEB 2027"
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                        />
                      </div>
                      <div>
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Kategori *
                        </label>
                        <select
                          value={aKategori}
                          onChange={(e) => setAKategori(e.target.value as AgendaItem['kategori'])}
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem] bg-white"
                        >
                          {AGENDA_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-3">
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Judul Kegiatan *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={180}
                          value={aJudul}
                          onChange={(e) => setAJudul(e.target.value)}
                          placeholder="Pengajian Rutin Bulanan & Istighatsah"
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                        />
                      </div>
                      <div>
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Waktu *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={aWaktu}
                          onChange={(e) => setAWaktu(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                        />
                      </div>
                      <div>
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Lokasi *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={180}
                          value={aLokasi}
                          onChange={(e) => setALokasi(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                        />
                      </div>
                      <div>
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Penyelenggara *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={aPenyelenggara}
                          onChange={(e) => setAPenyelenggara(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                        />
                      </div>
                      <div className="md:col-span-3">
                        <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                          Deskripsi *
                        </label>
                        <textarea
                          rows={3}
                          required
                          maxLength={600}
                          value={aDeskripsi}
                          onChange={(e) => setADeskripsi(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem] resize-y"
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[var(--line)] flex gap-3">
                      <button
                        type="submit"
                        disabled={agendaSaving}
                        className="px-5 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.9rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
                      >
                        {agendaSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                        {editingAgendaId ? 'Simpan Perubahan' : 'Simpan Agenda'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAgendaForm(false);
                          setEditingAgendaId(null);
                        }}
                        className="px-5 py-2.5 rounded-[4px] bg-white border border-[var(--line-strong)] text-[var(--ink)] text-[0.9rem] font-semibold cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </form>
                ) : agendaList.length === 0 ? (
                  <p className="py-10 text-center text-[0.92rem] text-[var(--ink-soft)]">
                    Belum ada agenda tersimpan di database.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--line)]">
                    {agendaList.map((ag) => (
                      <div
                        key={ag.id}
                        className="py-3.5 first:pt-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-16 shrink-0 text-center rounded-[4px] border border-[var(--line)] bg-[var(--surface)] py-1.5 px-1">
                            <span className="block font-[family-name:var(--font-serif)] text-[1.2rem] text-[var(--super-deep)] leading-none tabular-nums">
                              {ag.hari}
                            </span>
                            <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.06em] text-[var(--lantern)] mt-0.5">
                              {ag.bulanTahun}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="block text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[var(--super-royal)]">
                              {ag.kategori} · {ag.penyelenggara}
                            </span>
                            <h3 className="m-0 text-[0.95rem] font-semibold text-[var(--super-deep)] leading-snug">
                              {ag.judul}
                            </h3>
                            <p className="m-0 mt-0.5 text-[0.8rem] text-[var(--ink-soft)]">
                              {ag.waktu} · {ag.lokasi}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditAgenda(ag)}
                            aria-label={`Edit ${ag.judul}`}
                            className="p-2 rounded-[4px] border border-[var(--line)] bg-white hover:border-[var(--super-royal)] text-[var(--super-royal)] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                type: 'agenda',
                                id: ag.id,
                                label: ag.judul,
                              })
                            }
                            aria-label={`Hapus ${ag.judul}`}
                            className="p-2 rounded-[4px] border border-[var(--line)] bg-white hover:border-red-400 text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ─────────── TAB 3–5: PENGURUS, PRNU & PROGRAM ─────────── */}
            {(tab === 'pengurus' || tab === 'ranting' || tab === 'program') && (
              <AdminDirectoryTabs
                activeTab={tab}
                userUid={user.uid}
                loadingData={loadingData}
                pengurusList={pengurusList}
                rantingList={rantingList}
                programList={programList}
                onRefresh={async () => {
                  await Promise.all([loadAllAdminData(), refreshPublicContent()]);
                }}
                onBanner={setBannerMsg}
                onRequestDelete={(target) => setConfirmDelete(target)}
                parseError={parseFriendlyError}
              />
            )}

            {/* ─────────── TAB 6: ASPIRASI MASUK (PII ADMIN ONLY) ─────────── */}
            {tab === 'aspirasi' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--line)]">
                  <div>
                    <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.38rem] font-normal text-[var(--super-deep)]">
                      Kotak Aspirasi &amp; Pesan Jamaah
                    </h2>
                    <p className="m-0 mt-0.5 text-[0.86rem] text-[var(--ink-soft)]">
                      Data pengirim bersifat rahasia dan hanya dapat dibaca oleh admin terdaftar.
                    </p>
                  </div>
                  <select
                    value={aspFilter}
                    onChange={(e) => setAspFilter(e.target.value as 'semua' | AspirasiStatus)}
                    className="px-3 py-2 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.86rem] text-[var(--ink)]"
                  >
                    <option value="semua">Semua Status</option>
                    <option value="baru">Baru</option>
                    <option value="diproses">Diproses</option>
                    <option value="selesai">Selesai</option>
                  </select>
                </div>

                {filteredAspirasi.length === 0 ? (
                  <p className="py-10 text-center text-[0.92rem] text-[var(--ink-soft)]">
                    Belum ada aspirasi masuk pada filter ini.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredAspirasi.map((asp) => {
                      const draft = aspNotes[asp.id] || {
                        status: asp.status,
                        catatan: asp.catatanAdmin || '',
                      };
                      return (
                        <div
                          key={asp.id}
                          className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <span className="font-mono text-[0.76rem] font-semibold text-[var(--super-royal)]">
                                {asp.kodeTiket}
                              </span>
                              <span className="mx-2 text-[var(--line-strong)]">·</span>
                              <span className="text-[0.76rem] font-semibold uppercase tracking-[0.06em] text-[var(--lantern)]">
                                {asp.topik}
                              </span>
                              <h3 className="m-0 mt-1 text-[0.96rem] font-semibold text-[var(--super-deep)]">
                                {asp.nama}{' '}
                                <span className="font-normal text-[0.84rem] text-[var(--ink-soft)]">
                                  ({asp.unsur} · {asp.kontak})
                                </span>
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  type: 'aspirasi',
                                  id: asp.id,
                                  label: asp.kodeTiket,
                                })
                              }
                              aria-label={`Hapus aspirasi ${asp.kodeTiket}`}
                              className="p-1.5 rounded-[4px] border border-[var(--line)] bg-white text-red-600 hover:border-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="m-0 text-[0.9rem] text-[var(--ink)] leading-relaxed bg-white p-3 rounded-[4px] border border-[var(--line)]">
                            {asp.pesan}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-[170px_1fr_auto] gap-2.5 items-center">
                            <select
                              value={draft.status}
                              onChange={(e) =>
                                setAspNotes((prev) => ({
                                  ...prev,
                                  [asp.id]: {
                                    ...draft,
                                    status: e.target.value as AspirasiStatus,
                                  },
                                }))
                              }
                              className="px-3 py-2 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.86rem]"
                            >
                              <option value="baru">Baru</option>
                              <option value="diproses">Diproses</option>
                              <option value="selesai">Selesai</option>
                            </select>
                            <input
                              type="text"
                              maxLength={1000}
                              value={draft.catatan}
                              onChange={(e) =>
                                setAspNotes((prev) => ({
                                  ...prev,
                                  [asp.id]: { ...draft, catatan: e.target.value },
                                }))
                              }
                              placeholder="Catatan tindak lanjut admin..."
                              className="px-3 py-2 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.86rem]"
                            />
                            <button
                              type="button"
                              onClick={() => void handleSaveAspirasi(asp.id)}
                              disabled={savingAspId === asp.id}
                              className="px-4 py-2 rounded-[4px] bg-[var(--super-deep)] hover:bg-[var(--lantern)] text-white text-[0.84rem] font-semibold border-0 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                            >
                              {savingAspId === asp.id ? 'Menyimpan...' : 'Simpan'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ─────────── TAB 4: ADMIN & DATABASE ─────────── */}
            {tab === 'pengaturan' && (
              <div className="space-y-6">
                <div className="pb-4 border-b border-[var(--line)]">
                  <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.38rem] font-normal text-[var(--super-deep)]">
                    Aturan Login Admin &amp; Informasi Database
                  </h2>
                  <p className="m-0 mt-0.5 text-[0.86rem] text-[var(--ink-soft)]">
                    Daftar akun pengurus yang berhak masuk serta rincian database Firestore aktif.
                  </p>
                </div>

                <div className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] p-4 text-[0.88rem] space-y-2">
                  <div>
                    <span className="text-[var(--ink-soft)]">Database Firestore ID:</span>{' '}
                    <code className="font-mono text-[0.82rem] text-[var(--super-deep)] break-all">
                      {FIRESTORE_DATABASE_ID}
                    </code>
                  </div>
                  <div>
                    <span className="text-[var(--ink-soft)]">Super Admin Utama (Bootstrap):</span>{' '}
                    <strong className="text-[var(--super-deep)]">{BOOTSTRAPPED_ADMIN_EMAIL}</strong>
                  </div>
                  <div>
                    <span className="text-[var(--ink-soft)]">Koleksi Aktif:</span>{' '}
                    <span className="font-mono text-[0.82rem] text-[var(--ink)]">
                      admins · mwcnu_news · mwcnu_agenda · mwcnu_pengurus · mwcnu_ranting · mwcnu_program · mwcnu_aspirasi
                    </span>
                  </div>
                </div>

                {isSuperAdmin ? (
                  <>
                    <form
                      onSubmit={handleAddAdmin}
                      className="rounded-[6px] border border-[var(--line)] p-4 space-y-3"
                    >
                      <h3 className="m-0 text-[0.98rem] font-semibold text-[var(--super-deep)] flex items-center gap-2">
                        <UserPlus className="w-4 h-4 text-[var(--lantern)]" /> Tambah Pengurus Admin
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          value={adUid}
                          onChange={(e) => setAdUid(e.target.value)}
                          placeholder="Firebase UID pengguna"
                          className="px-3.5 py-2 rounded-[4px] border border-[var(--line-strong)] text-[0.88rem] font-mono"
                        />
                        <input
                          type="email"
                          required
                          value={adEmail}
                          onChange={(e) => setAdEmail(e.target.value)}
                          placeholder="Email Google terverifikasi"
                          className="px-3.5 py-2 rounded-[4px] border border-[var(--line-strong)] text-[0.88rem]"
                        />
                        <input
                          type="text"
                          required
                          value={adName}
                          onChange={(e) => setAdName(e.target.value)}
                          placeholder="Nama lengkap pengurus"
                          className="px-3.5 py-2 rounded-[4px] border border-[var(--line-strong)] text-[0.88rem]"
                        />
                        <select
                          value={adRole}
                          onChange={(e) => setAdRole(e.target.value as AdminRole)}
                          className="px-3.5 py-2 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.88rem]"
                        >
                          <option value="editor">Editor (Berita, Agenda, Aspirasi)</option>
                          <option value="superadmin">Super Admin (Penuh + Kelola Admin)</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        disabled={adSaving}
                        className="px-4 py-2 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.86rem] font-semibold border-0 cursor-pointer disabled:opacity-60"
                      >
                        {adSaving ? 'Menyimpan...' : 'Daftarkan Admin'}
                      </button>
                    </form>

                    <div>
                      <h3 className="m-0 mb-3 text-[0.95rem] font-semibold text-[var(--super-deep)]">
                        Daftar Admin Terdaftar ({adminList.length})
                      </h3>
                      {adminList.length === 0 ? (
                        <p className="m-0 text-[0.88rem] text-[var(--ink-soft)]">
                          Saat ini hanya Super Admin utama ({BOOTSTRAPPED_ADMIN_EMAIL}) yang aktif.
                        </p>
                      ) : (
                        <div className="divide-y divide-[var(--line)] border border-[var(--line)] rounded-[6px]">
                          {adminList.map((ad) => (
                            <div
                              key={ad.uid}
                              className="p-3.5 flex flex-wrap items-center justify-between gap-2"
                            >
                              <div>
                                <strong className="block text-[0.9rem] text-[var(--super-deep)]">
                                  {ad.name}{' '}
                                  <span className="text-[0.72rem] uppercase tracking-[0.06em] text-[var(--lantern)] ml-1">
                                    {ad.role}
                                  </span>
                                </strong>
                                <span className="block text-[0.8rem] text-[var(--ink-soft)]">
                                  {ad.email} · UID: {ad.uid}
                                </span>
                              </div>
                              {ad.uid !== user.uid && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDelete({
                                      type: 'admin',
                                      id: ad.uid,
                                      label: ad.email,
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-[4px] border border-red-200 bg-red-50 text-red-700 text-[0.78rem] font-semibold cursor-pointer"
                                >
                                  Hapus Akses
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="m-0 text-[0.9rem] text-[var(--ink-soft)]">
                    Penambahan atau pencabutan hak akses admin hanya dapat dilakukan oleh Super Admin.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inline Delete Confirmation Dialog */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-[#071936]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-[420px] w-full rounded-[6px] bg-white border border-[var(--line)] overflow-hidden shadow-xl">
            <div className="h-1 bg-red-600" />
            <div className="p-6">
              <h3 className="m-0 font-[family-name:var(--font-serif)] text-[1.3rem] font-normal text-[var(--super-deep)]">
                Konfirmasi Hapus Data
              </h3>
              <p className="m-0 mt-2 text-[0.9rem] text-[var(--ink-soft)] leading-relaxed">
                Anda yakin ingin menghapus <strong>{confirmDelete.label}</strong> secara permanen dari database?
              </p>
              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  disabled={deleting}
                  className="px-4 py-2 rounded-[4px] bg-white border border-[var(--line-strong)] text-[var(--ink)] text-[0.88rem] font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => void executeDelete()}
                  disabled={deleting}
                  className="px-4 py-2 rounded-[4px] bg-red-600 hover:bg-red-700 text-white text-[0.88rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
