import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
  Phone,
  Search,
  Share2,
  Users,
} from 'lucide-react';
import {
  LEMBAGA_DAN_BANOM,
  ORG_INFO,
  PageRoute,
  STRUKTUR_JENJANG,
  UNSUR_KEPENGURUSAN,
} from '../data/mwcnuData';
import { useMwcNu } from '../context/MwcNuContext';
import { AspirasiForm } from './AspirasiForm';
import { MwcNuEmblem } from './MwcNuEmblem';
import { OrgMap } from './OrgMap';

function getPengurusInitials(nama: string): string {
  const cleaned = nama
    .replace(/\b(KH|H|Hj|Ust|Dr|Drs|M\.Pd|S\.Pd\.I|S\.Pd|S\.E|S\.Kom|Al-Hafidz|Al-Bantani)\.?\b/gi, '')
    .trim();
  const words = (cleaned || nama).split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'NU';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

interface MwcNuPagesProps {
  route: PageRoute;
  navigate: (next: PageRoute) => void;
}

const BOOKMARK_KEY = 'mwcnu_caringin_bookmarks_v1';

const Breadcrumb: React.FC<{ items: { label: string; route?: PageRoute }[]; navigate: (r: PageRoute) => void }> = ({
  items,
  navigate,
}) => (
  <nav aria-label="Navigasi lokasi halaman" className="mb-5 text-[0.82rem] text-[var(--ink-soft)] flex flex-wrap items-center gap-1.5">
    {items.map((it, idx) => (
      <React.Fragment key={it.label}>
        {idx > 0 && <span aria-hidden="true">/</span>}
        {it.route ? (
          <button
            type="button"
            onClick={() => navigate(it.route!)}
            className="bg-transparent border-0 p-0 text-[var(--super-royal)] hover:text-[var(--lantern)] font-medium cursor-pointer"
          >
            {it.label}
          </button>
        ) : (
          <span className="text-[var(--ink)] font-medium">{it.label}</span>
        )}
      </React.Fragment>
    ))}
  </nav>
);

export const MwcNuPages: React.FC<MwcNuPagesProps> = ({ route, navigate }) => {
  const { news, agenda, pengurus, ranting, programs } = useMwcNu();
  // Program Kerja state
  const [selectedBidang, setSelectedBidang] = useState<string>(
    route.page === 'program' && route.bidang ? route.bidang : 'semua'
  );
  // Lembaga & Banom filter
  const [unitFilter, setUnitFilter] = useState<'Semua' | 'Lembaga' | 'Banom'>('Semua');
  const [rantingQuery, setRantingQuery] = useState('');
  // Warta filter + bookmarks + share link feedback
  const [wartaKat, setWartaKat] = useState<string>(
    route.page === 'warta' && route.kategori ? route.kategori : 'Semua'
  );
  const [wartaSearch, setWartaSearch] = useState('');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  // Agenda filter
  const [agendaFilter, setAgendaFilter] = useState<string>('Semua');

  useEffect(() => {
    if (route.page === 'program') {
      setSelectedBidang(route.bidang || 'semua');
    }
    if (route.page === 'warta') {
      setWartaKat(route.kategori || 'Semua');
    }
  }, [route]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BOOKMARK_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setBookmarks(parsed.map((v) => String(v)));
      }
    } catch {
      // abaikan
    }
  }, []);

  const toggleBookmark = (id: string | number) => {
    const key = String(id);
    const next = bookmarks.includes(key) ? bookmarks.filter((b) => b !== key) : [...bookmarks, key];
    setBookmarks(next);
    try {
      window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
    } catch {
      // abaikan
    }
  };

  /* ───────────────── PROFIL ORGANISASI ───────────────── */
  if (route.page === 'profil') {
    return (
      <div className="nu-container py-10 md:py-14 nu-fade-slide">
        <Breadcrumb
          navigate={navigate}
          items={[{ label: 'Beranda', route: { page: 'beranda' } }, { label: 'Profil MWC NU' }]}
        />

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 items-center mb-10 pb-8 border-b border-[var(--line)]">
          <div className="max-w-3xl">
            <p className="m-0 mb-2 text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-[var(--lantern)]">
              Profil Organisasi · Masa Khidmat {ORG_INFO.masaKhidmat}
            </p>
            <h1 className="m-0 font-[family-name:var(--font-serif)] text-[clamp(1.9rem,3vw,2.6rem)] font-normal leading-tight text-[var(--super-deep)]">
              {ORG_INFO.namaLengkap} ({ORG_INFO.namaSingkat})
            </h1>
            <p className="mt-4 m-0 text-[1.03rem] leading-relaxed text-[var(--ink-soft)]">
              MWC NU adalah struktur kepengurusan organisasi Nahdlatul Ulama (NU) di tingkat kecamatan. Secara berjenjang, {ORG_INFO.namaSingkat} berada di bawah koordinasi <strong>{ORG_INFO.induk}</strong> dan membawahi seluruh Pengurus Ranting NU (PRNU) tingkat desa serta Anak Ranting di wilayah Kecamatan Caringin.
            </p>
          </div>
          <div className="rounded-[8px] border border-[var(--line)] bg-white p-5 flex items-center justify-center shrink-0">
            <MwcNuEmblem variant="full" className="h-36 md:h-40 w-auto" />
          </div>
        </div>

        {/* Jenjang Hierarki NU */}
        <section className="mb-12">
          <h2 className="nu-section-title">Posisi dalam Struktur Nahdlatul Ulama</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {STRUKTUR_JENJANG.map((step, i) => (
              <div
                key={step.nama}
                className={`p-5 rounded-[6px] border ${
                  step.aktif
                    ? 'bg-[var(--super-deep)] border-[var(--lantern-glow)] text-white'
                    : 'bg-white border-[var(--line)] text-[var(--ink)]'
                }`}
              >
                <span
                  className={`block text-[0.72rem] font-semibold uppercase tracking-[0.12em] ${
                    step.aktif ? 'text-emerald-400' : 'text-[var(--super-royal)]'
                  }`}
                >
                  0{i + 1}. {step.jenjang}
                </span>
                <strong
                  className={`block mt-1 font-[family-name:var(--font-serif)] text-[1.35rem] font-normal ${
                    step.aktif ? 'text-white' : 'text-[var(--super-deep)]'
                  }`}
                >
                  {step.nama}
                </strong>
                <span className={`block text-[0.82rem] font-medium mb-2.5 ${step.aktif ? 'text-blue-200' : 'text-[var(--ink-soft)]'}`}>
                  {step.wilayah}
                </span>
                <p className={`m-0 text-[0.86rem] leading-relaxed ${step.aktif ? 'text-slate-200' : 'text-[var(--ink-soft)]'}`}>
                  {step.peran}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Peran & Tugas Pokok */}
        <section className="mb-12 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
          <div>
            <h2 className="nu-section-title">Peran &amp; Tugas Utama</h2>
            <div className="divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
              {[
                {
                  judul: 'Konsolidasi & Pembinaan Struktur',
                  uraian: 'Mengoordinasikan dan membina Pengurus Ranting (desa/kelurahan) serta Anak Ranting di seluruh wilayah Kecamatan Caringin.',
                },
                {
                  judul: 'Pengawalan Akidah & Kebangsaan',
                  uraian: 'Menjaga, memelihara, dan mengembangkan paham Islam Ahlussunnah wal Jamaah (Aswaja) an-Nahdliyah sekaligus memperkuat komitmen Pancasila dan NKRI.',
                },
                {
                  judul: 'Perencanaan & Evaluasi Program',
                  uraian: 'Menyusun, menjalankan, dan mengevaluasi program kerja kecamatan melalui rapat pleno dan musyawarah kerja berkala.',
                },
                {
                  judul: 'Sinergi Lembaga & Badan Otonom',
                  uraian: 'Mengarahkan dan menyelaraskan gerak Lembaga dan Banom (Muslimat, GP Ansor, Fatayat, IPNU-IPPNU, LAZISNU, LP Ma’arif) di tingkat kecamatan.',
                },
                {
                  judul: 'Pelayanan & Pemberdayaan Umat',
                  uraian: 'Menggerakkan dakwah yang sejuk, pendidikan keagamaan, layanan sosial, dan pemberdayaan ekonomi warga Nahdliyin.',
                },
              ].map((t, idx) => (
                <div key={t.judul} className="py-4 flex gap-4">
                  <span className="font-[family-name:var(--font-serif)] text-[1.15rem] text-[var(--lantern)] tabular-nums shrink-0">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="m-0 text-[1rem] font-semibold text-[var(--super-deep)]">{t.judul}</h3>
                    <p className="m-0 mt-1 text-[0.9rem] text-[var(--ink-soft)] leading-relaxed">{t.uraian}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-[6px] nu-bg-dark-grid text-white space-y-4">
            <span className="block text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-emerald-400">
              Permusyawaratan Tertinggi
            </span>
            <h3 className="m-0 font-[family-name:var(--font-serif)] text-[1.45rem] font-normal text-white leading-snug">
              Konferensi MWC NU
            </h3>
            <p className="m-0 text-[0.9rem] text-slate-200 leading-relaxed">
              Forum permusyawaratan tertinggi di tingkat kecamatan disebut <strong>Konferensi MWC NU</strong>, umumnya digelar rutin setiap lima tahun sekali untuk mengevaluasi laporan pertanggungjawaban, menetapkan program kerja masa khidmat berikutnya, serta memilih Rois Syuriyah dan Ketua Tanfidziyah.
            </p>
            <div className="pt-2 border-t border-white/15 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate({ page: 'struktur' })}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[var(--lantern-bright)] hover:bg-emerald-500 text-white text-[0.86rem] font-semibold border-0 cursor-pointer transition-colors"
              >
                <span>Lihat Susunan Pengurus</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  /* ───────────────── STRUKTUR KEPENGURUSAN ───────────────── */
  if (route.page === 'struktur') {
    return (
      <div className="nu-container py-10 md:py-14 nu-fade-slide">
        <Breadcrumb
          navigate={navigate}
          items={[
            { label: 'Beranda', route: { page: 'beranda' } },
            { label: 'Profil', route: { page: 'profil' } },
            { label: 'Susunan Kepengurusan' },
          ]}
        />

        <div className="max-w-3xl mb-10">
          <p className="m-0 mb-2 text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-[var(--super-royal)]">
            Kepengurusan Masa Khidmat {ORG_INFO.masaKhidmat}
          </p>
          <h1 className="m-0 font-[family-name:var(--font-serif)] text-[clamp(1.9rem,3vw,2.5rem)] font-normal leading-tight text-[var(--super-deep)]">
            Susunan Kepengurusan &amp; Pembagian Peran
          </h1>
          <p className="mt-3 m-0 text-[0.98rem] text-[var(--ink-soft)] leading-relaxed">
            Sesuai AD/ART Nahdlatul Ulama, kepengurusan {ORG_INFO.namaSingkat} terdiri atas unsur Mustasyar, Syuriyah, A’wan Syuriyah, dan Tanfidziyah sebagai pelaksana harian.
          </p>
        </div>

        <div className="space-y-8">
          {UNSUR_KEPENGURUSAN.map((unsur) => {
            const members = pengurus.filter((p) => p.unsur === unsur.id);
            const isSyuriyah = unsur.id === 'syuriyah';
            const isTanfidziyah = unsur.id === 'tanfidziyah';
            const headerBg = isSyuriyah
              ? 'bg-[var(--super-deep)] text-white'
              : isTanfidziyah
                ? 'bg-[var(--lantern-deep)] text-white'
                : 'bg-[var(--surface)] text-[var(--super-deep)] border-b border-[var(--line)]';
            const avatarTone = isSyuriyah
              ? 'bg-[var(--super-soft)] text-[var(--super-deep)] border-[var(--super-royal)]/25'
              : 'bg-[var(--lantern-soft)] text-[var(--lantern-deep)] border-[var(--lantern)]/25';

            return (
              <section key={unsur.id} className="rounded-[6px] border border-[var(--line)] bg-white overflow-hidden">
                <div className={`px-6 py-4 flex flex-wrap items-center justify-between gap-2 ${headerBg}`}>
                  <div>
                    <h2 className={`m-0 font-[family-name:var(--font-serif)] text-[1.35rem] font-normal ${isSyuriyah || isTanfidziyah ? 'text-white' : 'text-[var(--super-deep)]'}`}>
                      {unsur.nama}
                    </h2>
                    <span className={`block text-[0.82rem] mt-0.5 ${isSyuriyah || isTanfidziyah ? 'text-slate-200' : 'text-[var(--ink-soft)]'}`}>
                      {unsur.peranUtama}
                    </span>
                  </div>
                  <span className={`text-[0.76rem] font-semibold uppercase tracking-[0.1em] ${isSyuriyah ? 'text-blue-300' : isTanfidziyah ? 'text-emerald-300' : 'text-[var(--lantern)]'}`}>
                    {members.length} Personel
                  </span>
                </div>

                <div className="p-6 grid grid-cols-1 lg:grid-cols-[0.85fr_1.65fr] gap-6">
                  <div>
                    <h3 className="m-0 mb-2.5 text-[0.82rem] font-semibold uppercase tracking-[0.1em] text-[var(--ink-soft)]">
                      Tugas Pokok Unsur
                    </h3>
                    <ul className="m-0 pl-4 space-y-2 text-[0.9rem] text-[var(--ink)] leading-relaxed">
                      {unsur.tugas.map((tg) => (
                        <li key={tg}>{tg}</li>
                      ))}
                    </ul>
                  </div>

                  {members.length === 0 ? (
                    <div className="p-6 rounded-[4px] border border-dashed border-[var(--line-strong)] bg-[var(--surface)] text-[0.88rem] text-[var(--ink-soft)] text-center flex items-center justify-center">
                      Belum ada data personel pada unsur ini.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {members.map((org) => (
                        <div
                          key={org.id}
                          className="p-4 rounded-[6px] border border-[var(--line)] bg-[var(--surface)] flex items-start gap-3.5"
                        >
                          {org.foto ? (
                            <img
                              src={org.foto}
                              alt={org.nama}
                              referrerPolicy="no-referrer"
                              className="w-16 h-16 rounded-[6px] object-cover border border-[var(--line-strong)] shrink-0 bg-white"
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              className={`w-16 h-16 rounded-[6px] border shrink-0 flex items-center justify-center font-[family-name:var(--font-serif)] text-[1.15rem] font-semibold ${avatarTone}`}
                            >
                              {getPengurusInitials(org.nama)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <span className="block text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[var(--lantern)]">
                              {org.jabatan}
                            </span>
                            <strong className="block mt-0.5 text-[0.96rem] text-[var(--super-deep)] leading-snug">
                              {org.nama}
                            </strong>
                            {org.keterangan && (
                              <span className="block mt-0.5 text-[0.8rem] text-[var(--ink-soft)] leading-snug">
                                {org.keterangan}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  /* ───────────────── PROGRAM KERJA (DINAMIS) ───────────────── */
  if (route.page === 'program') {
    const visiblePrograms =
      selectedBidang === 'semua'
        ? programs
        : programs.filter((p) => p.id === selectedBidang);

    return (
      <div className="nu-container py-10 md:py-14 nu-fade-slide">
        <Breadcrumb
          navigate={navigate}
          items={[{ label: 'Beranda', route: { page: 'beranda' } }, { label: 'Program Kerja' }]}
        />

        <div className="max-w-3xl mb-8">
          <p className="m-0 mb-2 text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-[var(--lantern)]">
            Arah Khidmat {ORG_INFO.masaKhidmat}
          </p>
          <h1 className="m-0 font-[family-name:var(--font-serif)] text-[clamp(1.9rem,3vw,2.5rem)] font-normal leading-tight text-[var(--super-deep)]">
            {programs.length} Bidang Program Kerja MWC NU Caringin
          </h1>
          <p className="mt-3 m-0 text-[0.98rem] text-[var(--ink-soft)] leading-relaxed">
            Program kerja disusun per masa khidmat lima tahunan lalu diturunkan ke rencana kerja tahunan serta dievaluasi secara berkala melalui rapat pleno dan musyawarah kerja.
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter bidang program kerja">
          <button
            type="button"
            role="tab"
            aria-selected={selectedBidang === 'semua'}
            onClick={() => setSelectedBidang('semua')}
            className={`px-3.5 py-2 rounded-[4px] text-[0.84rem] font-semibold border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              selectedBidang === 'semua'
                ? 'bg-[var(--super-deep)] border-[var(--super-deep)] text-white'
                : 'bg-white border-[var(--line)] text-[var(--ink)] hover:border-[var(--super-royal)]'
            }`}
          >
            Semua Bidang ({programs.length})
          </button>
          {programs.map((bid) => (
            <button
              key={bid.id}
              type="button"
              role="tab"
              aria-selected={selectedBidang === bid.id}
              onClick={() => setSelectedBidang(bid.id)}
              className={`px-3.5 py-2 rounded-[4px] text-[0.84rem] font-semibold border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                selectedBidang === bid.id
                  ? 'bg-[var(--lantern)] border-[var(--lantern)] text-white'
                  : 'bg-white border-[var(--line)] text-[var(--ink)] hover:border-[var(--lantern)]'
              }`}
            >
              {bid.nomor}. {bid.nama.split(' ')[0].replace(',', '')}
            </button>
          ))}
        </div>

        <div className="space-y-8">
          {visiblePrograms.map((bid) => (
            <article key={bid.id} className="rounded-[6px] border border-[var(--line)] bg-white overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)]">
                <div className="relative bg-[var(--super-deep)] min-h-[220px]">
                  <img
                    src={bid.gambar}
                    alt={bid.nama}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071936]/90 via-[#071936]/25 to-transparent flex flex-col justify-end p-5 text-white">
                    <span className="text-[0.76rem] font-semibold uppercase tracking-[0.14em] text-emerald-300 tabular-nums">
                      Bidang {bid.nomor}
                    </span>
                    <span className="text-[0.84rem] text-slate-200 mt-0.5">
                      Sasaran: {bid.sasaran}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.45rem] font-normal text-[var(--super-deep)] leading-snug">
                    {bid.nomor}. {bid.nama}
                  </h2>
                  <p className="mt-2 mb-5 m-0 text-[0.94rem] text-[var(--ink-soft)] leading-relaxed">
                    {bid.deskripsi}
                  </p>

                  <div className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
                    {bid.kegiatan.map((keg) => (
                      <div key={keg.judul} className="py-3.5 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-2 md:gap-6 items-start">
                        <div>
                          <h3 className="m-0 text-[0.96rem] font-semibold text-[var(--ink)]">{keg.judul}</h3>
                          <p className="m-0 mt-1 text-[0.88rem] text-[var(--ink-soft)] leading-relaxed">{keg.uraian}</p>
                        </div>
                        <span className="text-[0.78rem] font-semibold text-[var(--lantern)] whitespace-nowrap pt-0.5">
                          {keg.target}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  /* ───────────────── LEMBAGA, BANOM & PRNU ───────────────── */
  if (route.page === 'lembaga') {
    const filteredUnits =
      unitFilter === 'Semua'
        ? LEMBAGA_DAN_BANOM
        : LEMBAGA_DAN_BANOM.filter((u) => u.jenis === unitFilter);

    const filteredRanting = ranting.filter((r) => {
      const q = rantingQuery.trim().toLowerCase();
      return !q || r.nama.toLowerCase().includes(q) || (r.ketua || '').toLowerCase().includes(q);
    });

    return (
      <div className="nu-container py-10 md:py-14 nu-fade-slide">
        <Breadcrumb
          navigate={navigate}
          items={[{ label: 'Beranda', route: { page: 'beranda' } }, { label: 'Lembaga, Banom & Ranting' }]}
        />

        <div className="max-w-3xl mb-8">
          <p className="m-0 mb-2 text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-[var(--super-royal)]">
            Perangkat Organisasi &amp; Basis Jamaah
          </p>
          <h1 className="m-0 font-[family-name:var(--font-serif)] text-[clamp(1.9rem,3vw,2.5rem)] font-normal leading-tight text-[var(--super-deep)]">
            Lembaga, Badan Otonom &amp; PRNU
          </h1>
          <p className="mt-3 m-0 text-[0.98rem] text-[var(--ink-soft)] leading-relaxed">
            MWC NU Caringin menyelaraskan peran perangkat kelembagaan teknis (Lembaga), organisasi sayap (Banom), serta {ranting.length} Pengurus Ranting NU (PRNU) di seluruh desa Kecamatan Caringin.
          </p>
        </div>

        {/* Lembaga & Banom */}
        <section className="mb-14">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <h2 className="nu-section-title m-0 border-0 pb-0">Lembaga &amp; Badan Otonom</h2>
            <div className="flex items-center gap-1 p-1 rounded-[4px] bg-[var(--surface)] border border-[var(--line)]">
              {(['Semua', 'Lembaga', 'Banom'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setUnitFilter(tab)}
                  className={`px-3.5 py-1.5 rounded-[3px] text-[0.82rem] font-semibold border-0 cursor-pointer transition-colors ${
                    unitFilter === tab
                      ? 'bg-[var(--super-deep)] text-white'
                      : 'bg-transparent text-[var(--ink-soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUnits.map((unit) => (
              <div
                key={unit.singkatan}
                className={`p-5 rounded-[6px] border border-[var(--line)] border-t-2 bg-white flex flex-col ${
                  unit.jenis === 'Lembaga' ? 'border-t-[var(--lantern)]' : 'border-t-[var(--super-royal)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[0.74rem] font-semibold uppercase tracking-[0.1em] mb-2">
                  <span className={unit.jenis === 'Lembaga' ? 'text-[var(--lantern)]' : 'text-[var(--super-royal)]'}>
                    {unit.jenis}
                  </span>
                  <span className="text-[var(--ink-soft)]">{unit.fokus}</span>
                </div>
                <h3 className="m-0 font-[family-name:var(--font-serif)] text-[1.2rem] font-normal text-[var(--super-deep)] leading-snug">
                  {unit.singkatan}
                </h3>
                <span className="block text-[0.82rem] text-[var(--ink-soft)] mt-0.5 mb-2.5">{unit.nama}</span>
                <p className="m-0 text-[0.88rem] text-[var(--ink)] leading-relaxed">{unit.keterangan}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Direktori PRNU / Ranting Desa */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="nu-section-title m-0">Pengurus Ranting NU (PRNU)</h2>
              <p className="m-0 mt-2 text-[0.9rem] text-[var(--ink-soft)]">
                Daftar {ranting.length} Pengurus Ranting tingkat desa di wilayah koordinasi MWC NU Caringin.
              </p>
            </div>
            <div className="relative w-full sm:w-[270px]">
              <Search className="w-4 h-4 text-[var(--ink-soft)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={rantingQuery}
                onChange={(e) => setRantingQuery(e.target.value)}
                placeholder="Cari desa atau ketua ranting..."
                className="w-full h-[40px] pl-9 pr-3 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.88rem]"
              />
            </div>
          </div>

          <div className="rounded-[6px] border border-[var(--line)] bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-[0.9rem]">
                <thead>
                  <tr className="bg-[var(--surface)] border-b border-[var(--line)] text-left text-[var(--super-deep)]">
                    <th className="py-3 px-4 font-semibold w-[56px]">No</th>
                    <th className="py-3 px-4 font-semibold">Nama Pengurus Ranting</th>
                    <th className="py-3 px-4 font-semibold">Ketua Tanfidziyah</th>
                    <th className="py-3 px-4 font-semibold">Jadwal Pengajian Rutin</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {filteredRanting.length > 0 ? (
                    filteredRanting.map((r, i) => (
                      <tr key={r.id} className="hover:bg-[var(--lantern-soft)]/50 transition-colors">
                        <td className="py-3 px-4 text-[var(--ink-soft)] tabular-nums">{String(i + 1).padStart(2, '0')}</td>
                        <td className="py-3 px-4 font-semibold text-[var(--super-deep)]">{r.nama}</td>
                        <td className="py-3 px-4 text-[var(--ink)]">{r.ketua || <span className="text-[var(--ink-soft)]">—</span>}</td>
                        <td className="py-3 px-4 text-[var(--ink)]">{r.jadwal}</td>
                        <td className="py-3 px-4 text-[var(--lantern)] font-medium">{r.status}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-6 px-4 text-center text-[var(--ink-soft)]">
                        Tidak ditemukan ranting dengan kata kunci tersebut.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    );
  }

  /* ───────────────── DETAIL WARTA ───────────────── */
  if (route.page === 'detail-warta') {
    const item = news.find((w) => w.slug === route.slug) || news[0];
    const saved = bookmarks.includes(String(item.id));
    const others = news.filter((w) => String(w.id) !== String(item.id)).slice(0, 3);
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}#/warta/${encodeURIComponent(item.slug)}`
        : `#/warta/${encodeURIComponent(item.slug)}`;
    const waShareHref = `https://wa.me/?text=${encodeURIComponent(
      `${item.judul}\n\n${item.ringkasan}\n\nBaca selengkapnya:\n${shareUrl}`
    )}`;
    const isCopied = copiedSlug === item.slug;

    const handleCopyLink = async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedSlug(item.slug);
        window.setTimeout(() => {
          setCopiedSlug((curr) => (curr === item.slug ? null : curr));
        }, 2500);
      } catch {
        // Fallback senyap jika clipboard tidak diizinkan browser
      }
    };

    return (
      <div className="nu-container py-10 md:py-14 nu-fade-slide">
        <Breadcrumb
          navigate={navigate}
          items={[
            { label: 'Beranda', route: { page: 'beranda' } },
            { label: 'Warta', route: { page: 'warta' } },
            { label: item.kategori },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-10 items-start">
          <article className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[0.8rem] text-[var(--ink-soft)] mb-3">
              <span className="font-semibold uppercase tracking-[0.12em] text-[var(--lantern)]">{item.kategori}</span>
              <span aria-hidden="true">·</span>
              <span>{item.tanggal}</span>
              <span aria-hidden="true">·</span>
              <span>{item.penulis}</span>
            </div>

            <h1 className="m-0 font-[family-name:var(--font-serif)] text-[clamp(1.75rem,3vw,2.35rem)] font-normal leading-tight text-[var(--super-deep)] text-balance">
              {item.judul}
            </h1>

            <div className="mt-4 mb-5 flex flex-wrap items-center gap-2.5">
              <a
                href={waShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#047857] hover:bg-[#043927] text-white text-[0.84rem] font-semibold no-underline transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Bagikan ke WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] border text-[0.84rem] font-semibold cursor-pointer transition-colors ${
                  isCopied
                    ? 'bg-[var(--lantern-soft)] border-[var(--lantern)] text-[var(--lantern-deep)]'
                    : 'bg-white border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--super-royal)]'
                }`}
              >
                {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{isCopied ? 'Tautan Tersalin' : 'Salin Tautan'}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleBookmark(item.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] border text-[0.84rem] font-semibold cursor-pointer transition-colors ${
                  saved
                    ? 'bg-[var(--super-soft)] border-[var(--super-royal)] text-[var(--super-deep)]'
                    : 'bg-white border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--lantern)]'
                }`}
              >
                {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                <span>{saved ? 'Tersimpan' : 'Simpan'}</span>
              </button>
            </div>

            <div className="mb-6 rounded-[6px] overflow-hidden border border-[var(--line)] aspect-[16/9] bg-[var(--super-deep)]">
              <img src={item.gambar} alt={item.judul} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            </div>

            <div className="max-w-[68ch] space-y-4 text-[1.02rem] leading-[1.8] text-[var(--ink)]">
              {item.isi.map((p, idx) => (
                <p key={idx} className="m-0">{p}</p>
              ))}
            </div>

            <div className="mt-8 pt-5 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => navigate({ page: 'warta' })}
                className="inline-flex items-center gap-2 text-[0.88rem] font-semibold text-[var(--super-royal)] hover:text-[var(--lantern)] bg-transparent border-0 p-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Daftar Warta</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={waShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#047857] hover:bg-[#043927] text-white text-[0.84rem] font-semibold no-underline transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Bagikan WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyLink()}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] border border-[var(--line-strong)] bg-white hover:border-[var(--super-royal)] text-[var(--ink)] text-[0.84rem] font-semibold cursor-pointer transition-colors"
                >
                  {isCopied ? <Check className="w-4 h-4 text-[var(--lantern)]" /> : <Copy className="w-4 h-4" />}
                  <span>{isCopied ? 'Tersalin' : 'Salin Tautan'}</span>
                </button>
              </div>
            </div>
          </article>

          <aside className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] p-5">
            <h2 className="m-0 mb-4 pb-2.5 font-[family-name:var(--font-serif)] text-[1.18rem] font-normal text-[var(--super-deep)] border-b border-[var(--line)]">
              Warta Lainnya
            </h2>
            <ul className="list-none m-0 p-0 divide-y divide-[var(--line)]">
              {others.map((o) => (
                <li key={o.id} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'detail-warta', slug: o.slug })}
                    className="w-full text-left bg-transparent border-0 p-0 cursor-pointer group"
                  >
                    <span className="block text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[var(--lantern)]">
                      {o.kategori}
                    </span>
                    <span className="block mt-0.5 text-[0.92rem] font-semibold text-[var(--ink)] group-hover:text-[var(--super-royal)] leading-snug">
                      {o.judul}
                    </span>
                    <span className="block mt-1 text-[0.78rem] text-[var(--ink-soft)]">{o.tanggal}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    );
  }

  /* ───────────────── DAFTAR WARTA ───────────────── */
  if (route.page === 'warta') {
    const categories = ['Semua', 'Kabar Organisasi', 'Dakwah & Kajian', 'Pendidikan', 'Sosial & Ekonomi'];
    const filtered = news.filter((w) => {
      const okKat = wartaKat === 'Semua' || w.kategori === wartaKat;
      const q = wartaSearch.trim().toLowerCase();
      const okSearch = !q || w.judul.toLowerCase().includes(q) || w.ringkasan.toLowerCase().includes(q);
      return okKat && okSearch;
    });

    return (
      <div className="nu-container py-10 md:py-14 nu-fade-slide">
        <Breadcrumb
          navigate={navigate}
          items={[{ label: 'Beranda', route: { page: 'beranda' } }, { label: 'Warta & Informasi' }]}
        />

        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h1 className="m-0 font-[family-name:var(--font-serif)] text-[clamp(1.9rem,3vw,2.5rem)] font-normal text-[var(--super-deep)]">
              Warta &amp; Publikasi Resmi
            </h1>
            <p className="m-0 mt-2 text-[0.96rem] text-[var(--ink-soft)]">
              Dokumentasi kegiatan, rilis dakwah, dan informasi terverifikasi dari {ORG_INFO.namaSingkat}.
            </p>
          </div>
          <div className="relative w-full sm:w-[270px]">
            <Search className="w-4 h-4 text-[var(--ink-soft)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={wartaSearch}
              onChange={(e) => setWartaSearch(e.target.value)}
              placeholder="Cari warta atau kajian..."
              className="w-full h-[40px] pl-9 pr-3 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.88rem]"
            />
          </div>
        </div>

        <div className="mb-7 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setWartaKat(cat)}
              className={`px-3.5 py-1.5 rounded-[4px] border text-[0.84rem] font-semibold cursor-pointer transition-colors ${
                wartaKat === cat
                  ? 'bg-[var(--super-deep)] border-[var(--super-deep)] text-white'
                  : 'bg-white border-[var(--line)] text-[var(--ink)] hover:border-[var(--lantern)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <article key={item.id} className="rounded-[6px] border border-[var(--line)] bg-white overflow-hidden flex flex-col">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'detail-warta', slug: item.slug })}
                  className="block w-full aspect-[16/10] bg-[var(--super-deep)] border-0 p-0 cursor-pointer overflow-hidden"
                >
                  <img
                    src={item.gambar}
                    alt={item.judul}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                  />
                </button>
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-[0.76rem] text-[var(--ink-soft)] mb-2">
                    <span className="font-semibold uppercase tracking-[0.08em] text-[var(--lantern)]">{item.kategori}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.tanggal}</span>
                  </div>
                  <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.18rem] font-normal leading-snug">
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'detail-warta', slug: item.slug })}
                      className="text-left text-[var(--super-deep)] hover:text-[var(--super-royal)] bg-transparent border-0 p-0 cursor-pointer"
                    >
                      {item.judul}
                    </button>
                  </h2>
                  <p className="m-0 mt-2 text-[0.88rem] text-[var(--ink-soft)] line-clamp-3 flex-1">
                    {item.ringkasan}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-[6px] border border-[var(--line)] bg-[var(--surface)] text-center text-[var(--ink-soft)]">
            Belum ada warta yang sesuai dengan pencarian Anda.
          </div>
        )}
      </div>
    );
  }

  /* ───────────────── AGENDA KEGIATAN ───────────────── */
  if (route.page === 'agenda') {
    const filterList = ['Semua', 'Pengajian', 'Organisasi', 'Pendidikan', 'Sosial'];
    const visible = agendaFilter === 'Semua' ? agenda : agenda.filter((a) => a.kategori === agendaFilter);

    return (
      <div className="nu-container py-10 md:py-14 nu-fade-slide">
        <Breadcrumb
          navigate={navigate}
          items={[{ label: 'Beranda', route: { page: 'beranda' } }, { label: 'Agenda Kegiatan' }]}
        />

        <div className="max-w-3xl mb-8">
          <h1 className="m-0 font-[family-name:var(--font-serif)] text-[clamp(1.9rem,3vw,2.5rem)] font-normal text-[var(--super-deep)]">
            Jadwal &amp; Agenda Kegiatan
          </h1>
          <p className="m-0 mt-2 text-[0.98rem] text-[var(--ink-soft)]">
            Rangkaian pengajian bulanan, forum bahtsul masa’il, kunjungan Turba ranting, workshop pendidikan, dan kegiatan sosial.
          </p>
        </div>

        <div className="mb-7 flex flex-wrap gap-2">
          {filterList.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setAgendaFilter(f)}
              className={`px-3.5 py-1.5 rounded-[4px] border text-[0.84rem] font-semibold cursor-pointer transition-colors ${
                agendaFilter === f
                  ? 'bg-[var(--lantern)] border-[var(--lantern)] text-white'
                  : 'bg-white border-[var(--line)] text-[var(--ink)] hover:border-[var(--super-royal)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {visible.map((ag) => (
            <article
              key={ag.id}
              className="grid grid-cols-[78px_minmax(0,1fr)] sm:grid-cols-[92px_minmax(0,1fr)] gap-5 p-5 rounded-[6px] border border-[var(--line)] bg-white items-start"
            >
              <div className="rounded-[4px] overflow-hidden text-center">
                <div className="bg-[var(--super-deep)] text-white py-2 font-[family-name:var(--font-serif)] text-[1.55rem] leading-none">
                  {ag.hari}
                </div>
                <div className="bg-[var(--lantern)] text-white py-1 text-[0.68rem] font-semibold uppercase tracking-wider">
                  {ag.bulanTahun}
                </div>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[0.78rem] text-[var(--ink-soft)] mb-1">
                  <span className="font-semibold uppercase tracking-[0.1em] text-[var(--super-royal)]">{ag.kategori}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ag.penyelenggara}</span>
                </div>
                <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.24rem] font-normal text-[var(--super-deep)] leading-snug">
                  {ag.judul}
                </h2>
                <p className="m-0 mt-1.5 text-[0.9rem] text-[var(--ink-soft)]">{ag.deskripsi}</p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-[0.83rem] text-[var(--ink)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--lantern)]" />
                    {ag.waktu}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--super-royal)]" />
                    {ag.lokasi}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  /* ───────────────── KONTAK & ASPIRASI ───────────────── */
  return (
    <div className="nu-container py-10 md:py-14 nu-fade-slide">
      <Breadcrumb
        navigate={navigate}
        items={[{ label: 'Beranda', route: { page: 'beranda' } }, { label: 'Kontak & Aspirasi' }]}
      />

      <div className="max-w-3xl mb-10">
        <p className="m-0 mb-2 text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-[var(--lantern)]">
          Sekretariat &amp; Silaturahmi
        </p>
        <h1 className="m-0 font-[family-name:var(--font-serif)] text-[clamp(1.9rem,3vw,2.5rem)] font-normal text-[var(--super-deep)]">
          Hubungi {ORG_INFO.namaSingkat}
        </h1>
        <p className="m-0 mt-2 text-[0.98rem] text-[var(--ink-soft)]">
          Pintu sekretariat terbuka untuk koordinasi ranting, lembaga, badan otonom, serta silaturahmi warga Nahdliyin Kecamatan Caringin.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-start">
        <AspirasiForm />

        <div className="space-y-6">
          <div className="p-6 rounded-[6px] nu-bg-dark-grid text-white space-y-4">
            <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.28rem] font-normal text-white">
              Kantor Sekretariat
            </h2>
            <ul className="list-none m-0 p-0 space-y-3 text-[0.9rem] text-slate-200">
              <li className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                <span>{ORG_INFO.sekretariat}</span>
              </li>
              <li className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-blue-300 shrink-0 mt-1" />
                <span>{ORG_INFO.jamSekretariat}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                <a
                  href={`tel:${ORG_INFO.telepon.replace(/[^0-9+]/g, '')}`}
                  className="tabular-nums text-slate-200 hover:text-emerald-300 no-underline transition-colors"
                >
                  {ORG_INFO.telepon} <span className="text-slate-400 text-[0.82rem]">(HP / WhatsApp)</span>
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-blue-300 shrink-0 mt-1" />
                <a
                  href={`mailto:${ORG_INFO.email}`}
                  className="text-slate-200 hover:text-blue-200 no-underline transition-colors break-all"
                >
                  {ORG_INFO.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Users className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                <span>Naungan: {ORG_INFO.induk}</span>
              </li>
            </ul>
          </div>

          <OrgMap />
        </div>
      </div>
    </div>
  );
};
