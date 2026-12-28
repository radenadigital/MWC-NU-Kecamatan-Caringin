import React, { useState } from 'react';
import {
  Briefcase,
  Database,
  Loader2,
  MapPinned,
  Pencil,
  Plus,
  Trash2,
  Upload,
  UserRound,
  X,
} from 'lucide-react';
import {
  PengurusRecord,
  PengurusUnsurId,
  ProgramKegiatanItem,
  ProgramRecord,
  RantingRecord,
  decodeProgramPoin,
  makeSlug,
  savePengurusMember,
  saveProgramItem,
  saveRantingItem,
  seedOrgDirectoryDatabase,
} from '../lib/mwcnuService';
import { compressImageFileToDataUrl } from '../lib/imageUpload';
import { NEWS_COVER_PRESETS } from '../data/mwcnuData';

const UNSUR_OPTIONS: { id: PengurusUnsurId; label: string }[] = [
  { id: 'mustasyar', label: 'Mustasyar' },
  { id: 'syuriyah', label: 'Syuriyah' },
  { id: 'awan', label: 'A’wan Syuriyah' },
  { id: 'tanfidziyah', label: 'Tanfidziyah' },
];

function getInitials(nama: string): string {
  const cleaned = nama
    .replace(/\b(KH|H|Hj|Ust|Dr|Drs|M\.Pd|S\.Pd\.I|S\.Pd|S\.E|S\.Kom|Al-Hafidz|Al-Bantani)\.?\b/gi, '')
    .trim();
  const words = (cleaned || nama).split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'NU';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

interface AdminDirectoryTabsProps {
  activeTab: 'pengurus' | 'ranting' | 'program';
  userUid: string;
  loadingData: boolean;
  pengurusList: PengurusRecord[];
  rantingList: RantingRecord[];
  programList: ProgramRecord[];
  onRefresh: () => Promise<void>;
  onBanner: (msg: { type: 'ok' | 'err'; text: string } | null) => void;
  onRequestDelete: (target: {
    type: 'pengurus' | 'ranting' | 'program';
    id: string;
    label: string;
  }) => void;
  parseError: (err: unknown) => string;
}

export const AdminDirectoryTabs: React.FC<AdminDirectoryTabsProps> = ({
  activeTab,
  userUid,
  loadingData,
  pengurusList,
  rantingList,
  programList,
  onRefresh,
  onBanner,
  onRequestDelete,
  parseError,
}) => {
  const [seedingDir, setSeedingDir] = useState(false);

  // Pengurus form state
  const [showPengurusForm, setShowPengurusForm] = useState(false);
  const [editingPengurusId, setEditingPengurusId] = useState<string | null>(null);
  const [pNama, setPNama] = useState('');
  const [pJabatan, setPJabatan] = useState('');
  const [pUnsur, setPUnsur] = useState<PengurusUnsurId>('tanfidziyah');
  const [pKeterangan, setPKeterangan] = useState('');
  const [pFoto, setPFoto] = useState('');
  const [pUrutan, setPUrutan] = useState(1);
  const [pUploading, setPUploading] = useState(false);
  const [pSaving, setPSaving] = useState(false);
  const [pFilterUnsur, setPFilterUnsur] = useState<'semua' | PengurusUnsurId>('semua');

  // Ranting form state
  const [showRantingForm, setShowRantingForm] = useState(false);
  const [editingRantingId, setEditingRantingId] = useState<string | null>(null);
  const [rNama, setRNama] = useState('');
  const [rKetua, setRKetua] = useState('');
  const [rStatus, setRStatus] = useState('Aktif · SK Terdaftar');
  const [rJadwal, setRJadwal] = useState('Rutin Malam Ahad');
  const [rUrutan, setRUrutan] = useState(1);
  const [rSaving, setRSaving] = useState(false);

  // Program Kerja form state
  const [showProgramForm, setShowProgramForm] = useState(false);
  const [editingProgramId, setEditingProgramId] = useState<string | null>(null);
  const [prKode, setPrKode] = useState('');
  const [prNomor, setPrNomor] = useState('01');
  const [prNama, setPrNama] = useState('');
  const [prSingkat, setPrSingkat] = useState('');
  const [prDeskripsi, setPrDeskripsi] = useState('');
  const [prSasaran, setPrSasaran] = useState('');
  const [prGambar, setPrGambar] = useState(NEWS_COVER_PRESETS[0].url);
  const [prUrutan, setPrUrutan] = useState(1);
  const [prKegiatan, setPrKegiatan] = useState<ProgramKegiatanItem[]>([
    { judul: '', uraian: '', target: '' },
  ]);
  const [prUploading, setPrUploading] = useState(false);
  const [prSaving, setPrSaving] = useState(false);

  const isAllEmpty =
    !loadingData &&
    pengurusList.length === 0 &&
    rantingList.length === 0 &&
    programList.length === 0;

  const handleSeedDirectory = async () => {
    setSeedingDir(true);
    onBanner(null);
    try {
      const res = await seedOrgDirectoryDatabase(userUid);
      onBanner({
        type: 'ok',
        text: `Berhasil memuat ${res.pengurusAdded} pengurus, ${res.rantingAdded} PRNU, dan ${res.programAdded} bidang program kerja ke database.`,
      });
      await onRefresh();
    } catch (err) {
      onBanner({ type: 'err', text: parseError(err) });
    } finally {
      setSeedingDir(false);
    }
  };

  // ── Pengurus Handlers ───────────────────────────────────────────────────────
  const openCreatePengurus = () => {
    setEditingPengurusId(null);
    setPNama('');
    setPJabatan('');
    setPUnsur(pFilterUnsur === 'semua' ? 'tanfidziyah' : pFilterUnsur);
    setPKeterangan('');
    setPFoto('');
    setPUrutan(pengurusList.length + 1);
    setShowPengurusForm(true);
  };

  const openEditPengurus = (p: PengurusRecord) => {
    setEditingPengurusId(p.id);
    setPNama(p.nama);
    setPJabatan(p.jabatan);
    setPUnsur(p.unsur);
    setPKeterangan(p.keterangan || '');
    setPFoto(p.foto || '');
    setPUrutan(p.urutan ?? 1);
    setShowPengurusForm(true);
  };

  const handlePengurusPhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPUploading(true);
    onBanner(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 360,
        maxHeight: 360,
        maxChars: 120000,
      });
      setPFoto(compressed);
    } catch (err) {
      onBanner({ type: 'err', text: parseError(err) });
    } finally {
      setPUploading(false);
    }
  };

  const handleSavePengurus = async (e: React.FormEvent) => {
    e.preventDefault();
    onBanner(null);
    if (pNama.trim().length < 2) {
      onBanner({ type: 'err', text: 'Nama lengkap pengurus minimal 2 karakter.' });
      return;
    }
    setPSaving(true);
    try {
      await savePengurusMember(
        {
          id: editingPengurusId || undefined,
          nama: pNama,
          jabatan: pJabatan,
          unsur: pUnsur,
          keterangan: pKeterangan,
          foto: pFoto,
          urutan: pUrutan,
        },
        userUid
      );
      setShowPengurusForm(false);
      setEditingPengurusId(null);
      onBanner({
        type: 'ok',
        text: editingPengurusId
          ? 'Data pengurus berhasil diperbarui.'
          : 'Pengurus baru berhasil ditambahkan.',
      });
      await onRefresh();
    } catch (err) {
      onBanner({ type: 'err', text: parseError(err) });
    } finally {
      setPSaving(false);
    }
  };

  // ── Ranting Handlers ────────────────────────────────────────────────────────
  const openCreateRanting = () => {
    setEditingRantingId(null);
    setRNama('PRNU ');
    setRKetua('');
    setRStatus('Aktif · SK Terdaftar');
    setRJadwal('Rutin Malam Ahad');
    setRUrutan(rantingList.length + 1);
    setShowRantingForm(true);
  };

  const openEditRanting = (r: RantingRecord) => {
    setEditingRantingId(r.id);
    setRNama(r.nama);
    setRKetua(r.ketua || '');
    setRStatus(r.status);
    setRJadwal(r.jadwal);
    setRUrutan(r.urutan ?? 1);
    setShowRantingForm(true);
  };

  const handleSaveRanting = async (e: React.FormEvent) => {
    e.preventDefault();
    onBanner(null);
    if (rNama.trim().length < 2) {
      onBanner({ type: 'err', text: 'Nama PRNU minimal 2 karakter.' });
      return;
    }
    setRSaving(true);
    try {
      await saveRantingItem(
        {
          id: editingRantingId || undefined,
          nama: rNama,
          ketua: rKetua,
          status: rStatus,
          jadwal: rJadwal,
          urutan: rUrutan,
        },
        userUid
      );
      setShowRantingForm(false);
      setEditingRantingId(null);
      onBanner({
        type: 'ok',
        text: editingRantingId
          ? 'Data PRNU berhasil diperbarui.'
          : 'PRNU baru berhasil ditambahkan.',
      });
      await onRefresh();
    } catch (err) {
      onBanner({ type: 'err', text: parseError(err) });
    } finally {
      setRSaving(false);
    }
  };

  // ── Program Handlers ────────────────────────────────────────────────────────
  const openCreateProgram = () => {
    setEditingProgramId(null);
    const nextNum = String(programList.length + 1).padStart(2, '0');
    setPrKode('');
    setPrNomor(nextNum);
    setPrNama('');
    setPrSingkat('');
    setPrDeskripsi('');
    setPrSasaran('');
    setPrGambar(NEWS_COVER_PRESETS[0].url);
    setPrUrutan(programList.length + 1);
    setPrKegiatan([{ judul: '', uraian: '', target: '' }]);
    setShowProgramForm(true);
  };

  const openEditProgram = (pr: ProgramRecord) => {
    setEditingProgramId(pr.id);
    setPrKode(pr.kode);
    setPrNomor(pr.nomor);
    setPrNama(pr.nama);
    setPrSingkat(pr.singkat);
    setPrDeskripsi(pr.deskripsi);
    setPrSasaran(pr.sasaran);
    setPrGambar(pr.gambar);
    setPrUrutan(pr.urutan ?? 1);
    const decoded = decodeProgramPoin(pr.poin);
    setPrKegiatan(decoded.length > 0 ? decoded : [{ judul: '', uraian: '', target: '' }]);
    setShowProgramForm(true);
  };

  const handleProgramPhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPrUploading(true);
    onBanner(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 900,
        maxHeight: 675,
        maxChars: 205000,
      });
      setPrGambar(compressed);
    } catch (err) {
      onBanner({ type: 'err', text: parseError(err) });
    } finally {
      setPrUploading(false);
    }
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    onBanner(null);
    if (prNama.trim().length < 3) {
      onBanner({ type: 'err', text: 'Nama bidang program minimal 3 karakter.' });
      return;
    }
    setPrSaving(true);
    try {
      await saveProgramItem(
        {
          id: editingProgramId || undefined,
          kode: prKode || makeSlug(prNama),
          nomor: prNomor,
          nama: prNama,
          singkat: prSingkat,
          deskripsi: prDeskripsi,
          gambar: prGambar,
          sasaran: prSasaran,
          kegiatan: prKegiatan,
          urutan: prUrutan,
        },
        userUid
      );
      setShowProgramForm(false);
      setEditingProgramId(null);
      onBanner({
        type: 'ok',
        text: editingProgramId
          ? 'Program kerja berhasil diperbarui.'
          : 'Bidang program kerja baru berhasil ditambahkan.',
      });
      await onRefresh();
    } catch (err) {
      onBanner({ type: 'err', text: parseError(err) });
    } finally {
      setPrSaving(false);
    }
  };

  const SeedCallout = () =>
    isAllEmpty ? (
      <div className="mb-5 rounded-[6px] border border-[var(--lantern-bright)]/40 bg-[var(--lantern-soft)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-xl">
          <strong className="text-[0.9rem] text-[var(--lantern-deep)] inline-flex items-center gap-1.5">
            <Database className="w-4 h-4" /> Data Direktori Firestore Masih Kosong
          </strong>
          <p className="m-0 mt-0.5 text-[0.83rem] text-[var(--ink-soft)]">
            Muat 15 pengurus awal, 12 PRNU, dan 5 bidang program kerja sekaligus agar bisa langsung Anda ubah dan tambahkan foto.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleSeedDirectory()}
          disabled={seedingDir}
          className="px-4 py-2 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.84rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 disabled:opacity-60 whitespace-nowrap"
        >
          {seedingDir ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          {seedingDir ? 'Memuat...' : 'Muat Data Awal Struktur, PRNU & Program'}
        </button>
      </div>
    ) : null;

  /* ───────────────── TAB: PENGURUS ───────────────── */
  if (activeTab === 'pengurus') {
    const visiblePengurus =
      pFilterUnsur === 'semua'
        ? pengurusList
        : pengurusList.filter((p) => p.unsur === pFilterUnsur);

    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--line)]">
          <div>
            <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.38rem] font-normal text-[var(--super-deep)]">
              Kelola Susunan Pengurus &amp; Foto
            </h2>
            <p className="m-0 mt-0.5 text-[0.86rem] text-[var(--ink-soft)]">
              Tambah foto profil, nama lengkap, jabatan, dan unsur kepengurusan MWC NU Caringin.
            </p>
          </div>
          {!showPengurusForm && (
            <button
              type="button"
              onClick={openCreatePengurus}
              className="px-4 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.88rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Tambah Pengurus
            </button>
          )}
        </div>

        <SeedCallout />

        {showPengurusForm ? (
          <form onSubmit={handleSavePengurus} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="m-0 text-[1.02rem] font-semibold text-[var(--super-deep)]">
                {editingPengurusId ? 'Edit Data Pengurus' : 'Tambah Pengurus Baru'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowPengurusForm(false);
                  setEditingPengurusId(null);
                }}
                className="bg-transparent border-0 text-[0.84rem] font-semibold text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer inline-flex items-center gap-1"
              >
                <X className="w-4 h-4" /> Batal
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start p-4 rounded-[6px] border border-[var(--line)] bg-[var(--surface)]">
              {pFoto ? (
                <img
                  src={pFoto}
                  alt={pNama || 'Pratinjau foto pengurus'}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-[6px] object-cover border border-[var(--line-strong)] bg-white shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-[6px] border border-[var(--line-strong)] bg-white text-[var(--super-deep)] font-[family-name:var(--font-serif)] text-[1.35rem] font-semibold flex items-center justify-center shrink-0">
                  {pNama ? getInitials(pNama) : <UserRound className="w-7 h-7 opacity-40" />}
                </div>
              )}
              <div className="flex-1 min-w-0 space-y-2">
                <label className="block text-[0.84rem] font-semibold text-[var(--ink)]">
                  Foto Profil Pengurus (Opsional)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="px-3.5 py-2 rounded-[4px] bg-[var(--super-deep)] hover:bg-[var(--lantern)] text-white text-[0.82rem] font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors">
                    {pUploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{pUploading ? 'Mengompresi...' : 'Upload Foto'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handlePengurusPhotoFile(e)}
                      className="sr-only"
                    />
                  </label>
                  {pFoto && (
                    <button
                      type="button"
                      onClick={() => setPFoto('')}
                      className="px-3 py-2 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.82rem] font-semibold text-red-600 cursor-pointer"
                    >
                      Hapus Foto
                    </button>
                  )}
                </div>
                <p className="m-0 text-[0.76rem] text-[var(--ink-soft)]">
                  Otomatis dikompresi ke format JPEG agar ringan dan cepat dimuat. Jika kosong, portal menampilkan inisial nama.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                  Nama Lengkap &amp; Gelar *
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={pNama}
                  onChange={(e) => setPNama(e.target.value)}
                  placeholder="Contoh: KH. Abdurrahman Al-Hafidz"
                  className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                />
              </div>
              <div>
                <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                  Jabatan *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={pJabatan}
                  onChange={(e) => setPJabatan(e.target.value)}
                  placeholder="Contoh: Rois Syuriyah / Ketua Tanfidziyah"
                  className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                />
              </div>
              <div>
                <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                  Unsur Kepengurusan *
                </label>
                <select
                  value={pUnsur}
                  onChange={(e) => setPUnsur(e.target.value as PengurusUnsurId)}
                  className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.92rem]"
                >
                  {UNSUR_OPTIONS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={pUrutan}
                  onChange={(e) => setPUrutan(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                  Keterangan / Bidang Tugas
                </label>
                <input
                  type="text"
                  maxLength={180}
                  value={pKeterangan}
                  onChange={(e) => setPKeterangan(e.target.value)}
                  placeholder="Contoh: Koordinator Program & Turba"
                  className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--line)] flex gap-3">
              <button
                type="submit"
                disabled={pSaving || pUploading}
                className="px-5 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.9rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
              >
                {pSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingPengurusId ? 'Simpan Perubahan' : 'Simpan Pengurus'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPengurusForm(false);
                  setEditingPengurusId(null);
                }}
                className="px-5 py-2.5 rounded-[4px] bg-white border border-[var(--line-strong)] text-[var(--ink)] text-[0.9rem] font-semibold cursor-pointer"
              >
                Batal
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPFilterUnsur('semua')}
                className={`px-3 py-1.5 rounded-[4px] border text-[0.8rem] font-semibold cursor-pointer ${
                  pFilterUnsur === 'semua'
                    ? 'bg-[var(--super-deep)] border-[var(--super-deep)] text-white'
                    : 'bg-white border-[var(--line)] text-[var(--ink)]'
                }`}
              >
                Semua ({pengurusList.length})
              </button>
              {UNSUR_OPTIONS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setPFilterUnsur(u.id)}
                  className={`px-3 py-1.5 rounded-[4px] border text-[0.8rem] font-semibold cursor-pointer ${
                    pFilterUnsur === u.id
                      ? 'bg-[var(--lantern)] border-[var(--lantern)] text-white'
                      : 'bg-white border-[var(--line)] text-[var(--ink)]'
                  }`}
                >
                  {u.label} ({pengurusList.filter((p) => p.unsur === u.id).length})
                </button>
              ))}
            </div>

            {visiblePengurus.length === 0 ? (
              <p className="py-10 text-center text-[0.92rem] text-[var(--ink-soft)]">
                Belum ada data pengurus tersimpan pada filter ini.
              </p>
            ) : (
              <div className="divide-y divide-[var(--line)]">
                {visiblePengurus.map((p) => (
                  <div
                    key={p.id}
                    className="py-3.5 first:pt-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {p.foto ? (
                        <img
                          src={p.foto}
                          alt={p.nama}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-[6px] object-cover border border-[var(--line)] shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-[6px] border border-[var(--line)] bg-[var(--surface)] text-[var(--super-deep)] font-[family-name:var(--font-serif)] font-semibold flex items-center justify-center shrink-0">
                          {getInitials(p.nama)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="block text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[var(--lantern)]">
                          {UNSUR_OPTIONS.find((u) => u.id === p.unsur)?.label} · {p.jabatan}
                        </span>
                        <strong className="block text-[0.95rem] text-[var(--super-deep)] leading-snug truncate">
                          {p.nama}
                        </strong>
                        {p.keterangan && (
                          <span className="block text-[0.8rem] text-[var(--ink-soft)] truncate">
                            {p.keterangan}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditPengurus(p)}
                        aria-label={`Edit ${p.nama}`}
                        className="p-2 rounded-[4px] border border-[var(--line)] bg-white hover:border-[var(--super-royal)] text-[var(--super-royal)] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onRequestDelete({ type: 'pengurus', id: p.id, label: p.nama })
                        }
                        aria-label={`Hapus ${p.nama}`}
                        className="p-2 rounded-[4px] border border-[var(--line)] bg-white hover:border-red-400 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  /* ───────────────── TAB: PRNU / RANTING ───────────────── */
  if (activeTab === 'ranting') {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--line)]">
          <div>
            <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.38rem] font-normal text-[var(--super-deep)]">
              Kelola Direktori PRNU (Ranting Desa)
            </h2>
            <p className="m-0 mt-0.5 text-[0.86rem] text-[var(--ink-soft)]">
              Perbarui nama ranting, ketua Tanfidziyah, status SK, dan jadwal pengajian rutin tiap desa.
            </p>
          </div>
          {!showRantingForm && (
            <button
              type="button"
              onClick={openCreateRanting}
              className="px-4 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.88rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Tambah PRNU
            </button>
          )}
        </div>

        <SeedCallout />

        {showRantingForm ? (
          <form onSubmit={handleSaveRanting} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="m-0 text-[1.02rem] font-semibold text-[var(--super-deep)]">
                {editingRantingId ? 'Edit Data PRNU' : 'Tambah PRNU Baru'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowRantingForm(false);
                  setEditingRantingId(null);
                }}
                className="bg-transparent border-0 text-[0.84rem] font-semibold text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer inline-flex items-center gap-1"
              >
                <X className="w-4 h-4" /> Batal
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                  Nama PRNU / Desa *
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={rNama}
                  onChange={(e) => setRNama(e.target.value)}
                  placeholder="PRNU Ciherangpondok"
                  className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                />
              </div>
              <div>
                <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                  Ketua Tanfidziyah Ranting
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={rKetua}
                  onChange={(e) => setRKetua(e.target.value)}
                  placeholder="Opsional, nama lengkap ketua ranting"
                  className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                />
              </div>
              <div>
                <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                  Jadwal Pengajian Rutin *
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={rJadwal}
                  onChange={(e) => setRJadwal(e.target.value)}
                  placeholder="Rutin Malam Ahad"
                  className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                />
              </div>
              <div>
                <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                  Status SK *
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={rStatus}
                  onChange={(e) => setRStatus(e.target.value)}
                  placeholder="Aktif · SK Terdaftar"
                  className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                />
              </div>
              <div>
                <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={rUrutan}
                  onChange={(e) => setRUrutan(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--line)] flex gap-3">
              <button
                type="submit"
                disabled={rSaving}
                className="px-5 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.9rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
              >
                {rSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingRantingId ? 'Simpan Perubahan' : 'Simpan PRNU'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowRantingForm(false);
                  setEditingRantingId(null);
                }}
                className="px-5 py-2.5 rounded-[4px] bg-white border border-[var(--line-strong)] text-[var(--ink)] text-[0.9rem] font-semibold cursor-pointer"
              >
                Batal
              </button>
            </div>
          </form>
        ) : rantingList.length === 0 ? (
          <div className="py-10 text-center text-[var(--ink-soft)]">
            <MapPinned className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="m-0 text-[0.92rem]">Belum ada data PRNU tersimpan di database.</p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-[var(--line)] rounded-[6px]">
            <table className="w-full min-w-[560px] border-collapse text-[0.88rem]">
              <thead>
                <tr className="bg-[var(--surface)] border-b border-[var(--line)] text-left text-[var(--super-deep)]">
                  <th className="py-2.5 px-3 font-semibold w-[44px]">#</th>
                  <th className="py-2.5 px-3 font-semibold">Nama PRNU</th>
                  <th className="py-2.5 px-3 font-semibold">Ketua</th>
                  <th className="py-2.5 px-3 font-semibold">Jadwal</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right w-[92px]">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {rantingList.map((r, i) => (
                  <tr key={r.id}>
                    <td className="py-2.5 px-3 tabular-nums text-[var(--ink-soft)]">
                      {String(i + 1).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-[var(--super-deep)]">{r.nama}</td>
                    <td className="py-2.5 px-3 text-[var(--ink)]">{r.ketua || '—'}</td>
                    <td className="py-2.5 px-3 text-[var(--ink)]">{r.jadwal}</td>
                    <td className="py-2.5 px-3 text-[var(--lantern)] font-medium">{r.status}</td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditRanting(r)}
                          aria-label={`Edit ${r.nama}`}
                          className="p-1.5 rounded-[4px] border border-[var(--line)] bg-white text-[var(--super-royal)] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onRequestDelete({ type: 'ranting', id: r.id, label: r.nama })
                          }
                          aria-label={`Hapus ${r.nama}`}
                          className="p-1.5 rounded-[4px] border border-[var(--line)] bg-white text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  /* ───────────────── TAB: PROGRAM KERJA ───────────────── */
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--line)]">
        <div>
          <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.38rem] font-normal text-[var(--super-deep)]">
            Kelola Bidang Program Kerja
          </h2>
          <p className="m-0 mt-0.5 text-[0.86rem] text-[var(--ink-soft)]">
            Perbarui bidang prioritas, deskripsi, foto ilustrasi, serta rincian kegiatan &amp; target capaian.
          </p>
        </div>
        {!showProgramForm && (
          <button
            type="button"
            onClick={openCreateProgram}
            className="px-4 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.88rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Tambah Bidang
          </button>
        )}
      </div>

      <SeedCallout />

      {showProgramForm ? (
        <form onSubmit={handleSaveProgram} className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="m-0 text-[1.02rem] font-semibold text-[var(--super-deep)]">
              {editingProgramId ? 'Edit Bidang Program Kerja' : 'Tambah Bidang Program Kerja'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowProgramForm(false);
                setEditingProgramId(null);
              }}
              className="bg-transparent border-0 text-[0.84rem] font-semibold text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer inline-flex items-center gap-1"
            >
              <X className="w-4 h-4" /> Batal
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                Nomor Bidang *
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={prNomor}
                onChange={(e) => setPrNomor(e.target.value)}
                placeholder="01"
                className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
              />
            </div>
            <div>
              <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                Kode URL *
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={prKode}
                onChange={(e) => setPrKode(makeSlug(e.target.value).slice(0, 40))}
                placeholder="organisasi"
                className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] font-mono text-[0.86rem]"
              />
            </div>
            <div>
              <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                Urutan Tampil
              </label>
              <input
                type="number"
                min={0}
                max={999}
                value={prUrutan}
                onChange={(e) => setPrUrutan(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                Nama Bidang *
              </label>
              <input
                type="text"
                required
                maxLength={140}
                value={prNama}
                onChange={(e) => {
                  setPrNama(e.target.value);
                  if (!editingProgramId) setPrKode(makeSlug(e.target.value).slice(0, 40));
                }}
                placeholder="Organisasi, Administrasi & Kaderisasi"
                className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
              />
            </div>
            <div>
              <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                Sasaran Utama *
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={prSasaran}
                onChange={(e) => setPrSasaran(e.target.value)}
                placeholder="PRNU, Banom & Jamaah"
                className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                Ringkasan Singkat (Kartu Beranda) *
              </label>
              <input
                type="text"
                required
                maxLength={220}
                value={prSingkat}
                onChange={(e) => setPrSingkat(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[0.84rem] font-semibold text-[var(--ink)] mb-1">
                Deskripsi Lengkap Bidang *
              </label>
              <textarea
                rows={3}
                required
                maxLength={700}
                value={prDeskripsi}
                onChange={(e) => setPrDeskripsi(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] text-[0.92rem] resize-y"
              />
            </div>
          </div>

          {/* Photo picker + upload */}
          <div className="p-4 rounded-[6px] border border-[var(--line)] bg-[var(--surface)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[0.84rem] font-semibold text-[var(--ink)]">
                Foto Bidang Program
              </label>
              <label className="px-3 py-1.5 rounded-[4px] bg-[var(--super-deep)] hover:bg-[var(--lantern)] text-white text-[0.8rem] font-semibold cursor-pointer inline-flex items-center gap-1.5">
                {prUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{prUploading ? 'Mengompresi...' : 'Upload Foto'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleProgramPhotoFile(e)}
                  className="sr-only"
                />
              </label>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {NEWS_COVER_PRESETS.map((p) => (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => setPrGambar(p.url)}
                  className={`p-1 rounded-[4px] border bg-white cursor-pointer ${
                    prGambar === p.url
                      ? 'border-[var(--lantern-bright)] ring-2 ring-[var(--lantern-bright)]/30'
                      : 'border-[var(--line)]'
                  }`}
                >
                  <img
                    src={p.url}
                    alt={p.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-12 object-cover rounded-[2px] block"
                  />
                </button>
              ))}
            </div>
            {prGambar && (
              <img
                src={prGambar}
                alt="Pratinjau foto program"
                referrerPolicy="no-referrer"
                className="w-44 h-24 object-cover rounded-[4px] border border-[var(--line-strong)] bg-white"
              />
            )}
          </div>

          {/* Activities rows */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[0.84rem] font-semibold text-[var(--ink)]">
                Daftar Kegiatan ({prKegiatan.length}/15)
              </label>
              {prKegiatan.length < 15 && (
                <button
                  type="button"
                  onClick={() =>
                    setPrKegiatan((prev) => [...prev, { judul: '', uraian: '', target: '' }])
                  }
                  className="bg-transparent border-0 text-[0.8rem] font-semibold text-[var(--super-royal)] hover:text-[var(--lantern)] cursor-pointer inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Kegiatan
                </button>
              )}
            </div>
            <div className="space-y-2.5">
              {prKegiatan.map((keg, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2.5 items-start"
                >
                  <input
                    type="text"
                    required={idx === 0}
                    maxLength={140}
                    value={keg.judul}
                    onChange={(e) =>
                      setPrKegiatan((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, judul: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Judul kegiatan..."
                    className="px-3 py-2 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.86rem]"
                  />
                  <input
                    type="text"
                    maxLength={120}
                    value={keg.target}
                    onChange={(e) =>
                      setPrKegiatan((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, target: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Target capaian (misal: 12 PRNU Aktif)"
                    className="px-3 py-2 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.86rem]"
                  />
                  {prKegiatan.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPrKegiatan((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Hapus kegiatan ${idx + 1}`}
                      className="p-2 rounded-[4px] border border-[var(--line)] bg-white text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <textarea
                    rows={2}
                    maxLength={320}
                    value={keg.uraian}
                    onChange={(e) =>
                      setPrKegiatan((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, uraian: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Uraian singkat pelaksanaan kegiatan..."
                    className="md:col-span-3 px-3 py-2 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.86rem] resize-y"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--line)] flex gap-3">
            <button
              type="submit"
              disabled={prSaving || prUploading}
              className="px-5 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.9rem] font-semibold border-0 cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
            >
              {prSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingProgramId ? 'Simpan Perubahan' : 'Simpan Program'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowProgramForm(false);
                setEditingProgramId(null);
              }}
              className="px-5 py-2.5 rounded-[4px] bg-white border border-[var(--line-strong)] text-[var(--ink)] text-[0.9rem] font-semibold cursor-pointer"
            >
              Batal
            </button>
          </div>
        </form>
      ) : programList.length === 0 ? (
        <div className="py-10 text-center text-[var(--ink-soft)]">
          <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="m-0 text-[0.92rem]">Belum ada bidang program kerja tersimpan di database.</p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--line)]">
          {programList.map((pr) => (
            <div
              key={pr.id}
              className="py-4 first:pt-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <img
                  src={pr.gambar}
                  alt={pr.nama}
                  referrerPolicy="no-referrer"
                  className="w-20 h-14 object-cover rounded-[4px] border border-[var(--line)] shrink-0"
                />
                <div className="min-w-0">
                  <span className="block text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[var(--lantern)]">
                    Bidang {pr.nomor} · {decodeProgramPoin(pr.poin).length} Kegiatan
                  </span>
                  <strong className="block text-[0.96rem] text-[var(--super-deep)] leading-snug">
                    {pr.nama}
                  </strong>
                  <span className="block text-[0.8rem] text-[var(--ink-soft)] line-clamp-1">
                    {pr.singkat}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditProgram(pr)}
                  aria-label={`Edit ${pr.nama}`}
                  className="p-2 rounded-[4px] border border-[var(--line)] bg-white text-[var(--super-royal)] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestDelete({ type: 'program', id: pr.id, label: pr.nama })
                  }
                  aria-label={`Hapus ${pr.nama}`}
                  className="p-2 rounded-[4px] border border-[var(--line)] bg-white text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
