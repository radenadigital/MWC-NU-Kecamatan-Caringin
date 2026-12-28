import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  HeartHandshake,
  MapPin,
  Menu,
  Megaphone,
  Network,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { MwcNuEmblem } from './components/MwcNuEmblem';
import { MwcNuPages } from './components/MwcNuPages';
import { useMwcNu } from './context/MwcNuContext';
import {
  LEMBAGA_DAN_BANOM,
  ORG_INFO,
  PageRoute,
  STRUKTUR_JENJANG,
  UNSUR_KEPENGURUSAN,
} from './data/mwcnuData';

function routeToHash(route: PageRoute): string {
  switch (route.page) {
    case 'beranda':
      return '#/';
    case 'profil':
      return '#/profil';
    case 'struktur':
      return '#/struktur';
    case 'program':
      return route.bidang ? `#/program/${encodeURIComponent(route.bidang)}` : '#/program';
    case 'lembaga':
      return '#/lembaga';
    case 'warta':
      return route.kategori ? `#/warta?kategori=${encodeURIComponent(route.kategori)}` : '#/warta';
    case 'detail-warta':
      return `#/warta/${encodeURIComponent(route.slug)}`;
    case 'agenda':
      return '#/agenda';
    case 'kontak':
      return '#/kontak';
    case 'admin':
      return '#/admin';
    default:
      return '#/';
  }
}

function parseHashToRoute(rawHash: string): PageRoute {
  const cleaned = rawHash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { page: 'beranda' };

  const [pathPart, queryPart] = cleaned.split('?');
  const segments = pathPart
    .split('/')
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    })
    .filter(Boolean);

  if (segments.length === 0) return { page: 'beranda' };
  const [first, second] = segments;

  if (first === 'profil') return { page: 'profil' };
  if (first === 'struktur') return { page: 'struktur' };
  if (first === 'program') return second ? { page: 'program', bidang: second } : { page: 'program' };
  if (first === 'lembaga') return { page: 'lembaga' };
  if (first === 'agenda') return { page: 'agenda' };
  if (first === 'kontak') return { page: 'kontak' };
  if (first === 'admin') return { page: 'admin' };
  if (first === 'warta') {
    if (second) return { page: 'detail-warta', slug: second };
    const params = new URLSearchParams(queryPart || '');
    const kategori = params.get('kategori') || undefined;
    return kategori ? { page: 'warta', kategori } : { page: 'warta' };
  }
  return { page: 'beranda' };
}

const NAV_ITEMS: { label: string; route: PageRoute; matchPages: PageRoute['page'][] }[] = [
  { label: 'Beranda', route: { page: 'beranda' }, matchPages: ['beranda'] },
  { label: 'Profil', route: { page: 'profil' }, matchPages: ['profil', 'struktur'] },
  { label: 'Program Kerja', route: { page: 'program' }, matchPages: ['program'] },
  { label: 'Lembaga & Banom', route: { page: 'lembaga' }, matchPages: ['lembaga'] },
  { label: 'Warta & Agenda', route: { page: 'warta' }, matchPages: ['warta', 'detail-warta', 'agenda'] },
];

const BIDANG_ICONS = [Network, BookOpen, Building2, HeartHandshake, Megaphone];

export default function App() {
  const { news, agenda, ranting, programs, isAdmin } = useMwcNu();
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? parseHashToRoute(window.location.hash) : { page: 'beranda' }
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const featuredSlides = news.filter((w) => w.headline);
  const heroSlides = featuredSlides.length > 0 ? featuredSlides : news.slice(0, 3);

  const navigate = (next: PageRoute) => {
    setRoute(next);
    setDrawerOpen(false);
    if (typeof window !== 'undefined') {
      const nextHash = routeToHash(next);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashToRoute(window.location.hash));
      setDrawerOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 12);
      setShowTop(y > 380);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (route.page !== 'beranda' || heroSlides.length <= 1) return;
    const t = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(t);
  }, [route.page, heroSlides.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[var(--ink)]">
      {/* Top Emerald-Royal Accent Line */}
      <div className="nu-accent-bar" aria-hidden="true" />

      {/* Header — Clean 3-Zone Contract */}
      <header
        className={`sticky top-0 z-40 bg-white border-b border-[var(--line)] transition-shadow ${
          scrolled ? 'shadow-[0_6px_24px_rgba(7,25,54,0.08)]' : ''
        }`}
      >
        <div className="nu-container flex items-center justify-between gap-8 h-[72px]">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate({ page: 'beranda' })}
            className="inline-flex items-center gap-3 bg-transparent border-0 p-0 cursor-pointer shrink-0 whitespace-nowrap"
            aria-label={`Beranda ${ORG_INFO.namaSingkat}`}
          >
            <MwcNuEmblem variant="emblem" className="h-10 w-auto shrink-0" />
            <span className="font-[family-name:var(--font-serif)] text-[1.28rem] text-[var(--super-deep)] tracking-[-0.01em] whitespace-nowrap">
              {ORG_INFO.namaSingkat}
            </span>
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const active = item.matchPages.includes(route.page);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(item.route)}
                  className={`relative py-2 bg-transparent border-0 text-[0.92rem] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[var(--lantern)]' : 'text-[var(--ink)] hover:text-[var(--super-royal)]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 -bottom-[1px] h-[2.5px] bg-gradient-to-r from-[var(--lantern-bright)] to-[var(--super-royal)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate({ page: 'kontak' })}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.86rem] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              Kontak &amp; Aspirasi
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden w-10 h-10 rounded-[4px] border border-[var(--line)] bg-white text-[var(--super-deep)] inline-flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <>
          <div className="fixed inset-0 bg-[#071936]/60 z-50" onClick={() => setDrawerOpen(false)} />
          <aside className="fixed top-0 right-0 bottom-0 w-[300px] max-w-[85vw] bg-white z-50 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--line)] bg-[var(--super-deep)] text-white">
              <span className="font-[family-name:var(--font-serif)] text-[1.15rem]">{ORG_INFO.namaSingkat}</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="w-9 h-9 rounded-[4px] bg-white/10 text-white border-0 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-3 flex flex-col divide-y divide-[var(--line)]">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(item.route)}
                  className={`py-3 px-2 text-left bg-transparent border-0 text-[0.95rem] font-semibold cursor-pointer ${
                    item.matchPages.includes(route.page) ? 'text-[var(--lantern)]' : 'text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => navigate({ page: 'struktur' })}
                className="py-3 px-2 text-left bg-transparent border-0 text-[0.95rem] font-semibold text-[var(--ink)] cursor-pointer"
              >
                Susunan Kepengurusan
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'agenda' })}
                className="py-3 px-2 text-left bg-transparent border-0 text-[0.95rem] font-semibold text-[var(--ink)] cursor-pointer"
              >
                Jadwal Agenda
              </button>
              <div className="pt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'kontak' })}
                  className="w-full py-2.5 px-4 rounded-[4px] bg-[var(--lantern)] text-white text-[0.9rem] font-semibold border-0 cursor-pointer"
                >
                  Kontak &amp; Aspirasi
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'admin' })}
                  className="w-full py-2.5 px-4 rounded-[4px] bg-white border border-[var(--line-strong)] text-[var(--super-deep)] text-[0.88rem] font-semibold cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-[var(--lantern)]" />
                  {isAdmin ? 'Dashboard Admin' : 'Login Admin'}
                </button>
              </div>
            </nav>
          </aside>
        </>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {route.page === 'beranda' ? (
          <>
            {/* HERO — Solid Green Lantern Emerald */}
            <section className="bg-[var(--lantern)] text-white pt-8 md:pt-12 pb-16 md:pb-20 border-b border-white/15">
              <div className="nu-container">
                <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-8 items-stretch">
                  {/* Hero Lead Slider */}
                  <div className="relative rounded-[6px] overflow-hidden border border-white/20 bg-[var(--lantern-deep)] min-h-[380px] sm:min-h-[430px] shadow-[0_24px_48px_rgba(4,57,39,0.4)]">
                    {heroSlides.map((s, idx) => {
                      const active = idx === slideIdx % heroSlides.length;
                      return (
                        <article
                          key={s.id}
                          aria-hidden={!active}
                          className={`absolute inset-0 transition-opacity duration-700 ${
                            active ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                          }`}
                        >
                          <img
                            src={s.gambar}
                            alt={s.judul}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover block"
                          />
                          <div
                            className="absolute inset-0 bg-[#043927]/65"
                            aria-hidden="true"
                          />
                          <div className="absolute inset-x-0 bottom-0 p-6 md:p-9 pb-12">
                            <span className="block text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-emerald-300 mb-2">
                              {ORG_INFO.namaSingkat} · {s.kategori}
                            </span>
                            <h1 className="m-0 font-[family-name:var(--font-serif)] text-[1.5rem] sm:text-[2.1rem] leading-[1.2] font-normal text-white text-balance">
                              <button
                                type="button"
                                onClick={() => navigate({ page: 'detail-warta', slug: s.slug })}
                                className="text-left text-white hover:text-emerald-200 bg-transparent border-0 p-0 cursor-pointer transition-colors"
                              >
                                {s.judul}
                              </button>
                            </h1>
                            <p className="m-0 mt-3 text-[0.92rem] text-slate-200 max-w-2xl line-clamp-2">
                              {s.ringkasan}
                            </p>
                            <div className="mt-4 flex flex-wrap items-center gap-3 text-[0.82rem] text-blue-200">
                              <span>{s.penulis}</span>
                              <span aria-hidden="true">·</span>
                              <span>{s.tanggal}</span>
                            </div>
                          </div>
                        </article>
                      );
                    })}

                    <div className="absolute top-4 right-4 z-20 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSlideIdx((p) => (p - 1 + heroSlides.length) % heroSlides.length)}
                        aria-label="Sorotan sebelumnya"
                        className="w-9 h-9 rounded-[4px] bg-[var(--lantern-deep)] hover:bg-[var(--lantern-bright)] border border-white/25 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlideIdx((p) => (p + 1) % heroSlides.length)}
                        aria-label="Sorotan berikutnya"
                        className="w-9 h-9 rounded-[4px] bg-[var(--lantern-deep)] hover:bg-[var(--super-royal)] border border-white/25 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="absolute left-6 md:left-9 bottom-4 z-20 flex gap-2">
                      {heroSlides.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSlideIdx(idx)}
                          aria-label={`Tampilkan sorotan ${idx + 1}`}
                          className={`h-1 rounded-full border-0 p-0 cursor-pointer transition-all ${
                            idx === slideIdx % heroSlides.length ? 'w-8 bg-emerald-400' : 'w-3 bg-white/40'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Right Organizational Identity Panel */}
                  <div className="rounded-[6px] border border-white/20 bg-[var(--lantern-deep)] p-6 md:p-7 flex flex-col justify-between">
                    <div>
                      <div className="mb-4 inline-flex items-center gap-3.5 rounded-[6px] bg-white px-3.5 py-2.5 shadow-sm">
                        <MwcNuEmblem variant="full" className="h-14 w-auto shrink-0" />
                        <div className="border-l border-slate-200 pl-3.5">
                          <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--lantern)]">
                            Identitas Resmi
                          </span>
                          <span className="block text-[0.82rem] font-semibold text-[var(--super-deep)] leading-tight mt-0.5">
                            {ORG_INFO.wilayah}
                          </span>
                        </div>
                      </div>
                      <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.45rem] font-normal text-white leading-snug">
                        {ORG_INFO.namaLengkap}
                      </h2>
                      <p className="m-0 mt-3 text-[0.92rem] text-slate-200 leading-relaxed">
                        Struktur organisasi Nahdlatul Ulama tingkat kecamatan di bawah <strong>{ORG_INFO.induk}</strong> yang mengawal akidah Aswaja an-Nahdliyah, kebangsaan NKRI, dan pelayanan umat.
                      </p>

                      <dl className="m-0 mt-5 pt-4 border-t border-white/15 space-y-2.5 text-[0.86rem]">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-300">Masa Khidmat</dt>
                          <dd className="m-0 font-semibold text-emerald-300 tabular-nums">{ORG_INFO.masaKhidmat}</dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-300">Pengurus Ranting</dt>
                          <dd className="m-0 font-semibold text-white tabular-nums">{ranting.length} PRNU Desa</dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-300">Lembaga &amp; Banom</dt>
                          <dd className="m-0 font-semibold text-white tabular-nums">{LEMBAGA_DAN_BANOM.length} Unsur Aktif</dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-300">Bidang Program</dt>
                          <dd className="m-0 font-semibold text-blue-200 tabular-nums">{programs.length} Bidang Prioritas</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'program' })}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[4px] bg-[var(--lantern-bright)] hover:bg-emerald-500 text-white text-[0.86rem] font-semibold border-0 cursor-pointer whitespace-nowrap transition-colors"
                      >
                        <span>Program Kerja</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'struktur' })}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[4px] bg-[var(--super-royal)] hover:bg-blue-600 text-white text-[0.86rem] font-semibold border-0 cursor-pointer whitespace-nowrap transition-colors"
                      >
                        <span>Struktur</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Full-width 4-Column Structural Hierarchy Strip */}
            <section className="relative z-20 -mt-8 mb-6" aria-label="Jenjang struktur Nahdlatul Ulama">
              <div className="nu-container">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white rounded-[6px] border border-[var(--line)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--line)] shadow-[0_12px_30px_rgba(7,25,54,0.08)] overflow-hidden">
                  {STRUKTUR_JENJANG.map((step, i) => (
                    <button
                      key={step.nama}
                      type="button"
                      onClick={() => navigate({ page: 'profil' })}
                      className={`p-5 text-left border-0 cursor-pointer transition-colors ${
                        step.aktif
                          ? 'bg-[var(--lantern-soft)] hover:bg-emerald-100/70'
                          : 'bg-white hover:bg-[var(--super-soft)]'
                      }`}
                    >
                      <span
                        className={`block text-[0.7rem] font-semibold uppercase tracking-[0.12em] ${
                          step.aktif ? 'text-[var(--lantern)]' : 'text-[var(--super-royal)]'
                        }`}
                      >
                        0{i + 1}. {step.jenjang}
                      </span>
                      <strong className="block mt-1 font-[family-name:var(--font-serif)] text-[1.22rem] font-normal text-[var(--super-deep)]">
                        {step.nama}
                      </strong>
                      <span className="block mt-0.5 text-[0.82rem] text-[var(--ink-soft)]">{step.wilayah}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 5 Bidang Program Kerja */}
            <section className="py-14 md:py-16">
              <div className="nu-container">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div className="max-w-2xl">
                    <h2 className="nu-section-title m-0 border-0 pb-2">{programs.length} Bidang Program Kerja</h2>
                    <p className="m-0 text-[0.95rem] text-[var(--ink-soft)]">
                      Turunan masa khidmat {ORG_INFO.masaKhidmat} yang dijalankan bersama seluruh ranting, lembaga, dan badan otonom.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'program' })}
                    className="inline-flex items-center gap-1.5 text-[0.88rem] font-semibold text-[var(--super-royal)] hover:text-[var(--lantern)] bg-transparent border-0 p-0 cursor-pointer"
                  >
                    <span>Lihat rincian program</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {programs.map((bid, i) => {
                    const Icon = BIDANG_ICONS[i % BIDANG_ICONS.length] || Network;
                    const isGreen = i % 2 === 0;
                    return (
                      <button
                        key={bid.id}
                        type="button"
                        onClick={() => navigate({ page: 'program', bidang: bid.id })}
                        className={`group p-6 rounded-[6px] border border-[var(--line)] border-t-2 bg-white text-left cursor-pointer hover:shadow-[0_10px_24px_rgba(7,25,54,0.08)] transition-all flex flex-col ${
                          isGreen ? 'border-t-[var(--lantern)]' : 'border-t-[var(--super-royal)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <span
                            className={`w-10 h-10 rounded-[4px] inline-flex items-center justify-center ${
                              isGreen
                                ? 'bg-[var(--lantern-soft)] text-[var(--lantern)]'
                                : 'bg-[var(--super-soft)] text-[var(--super-royal)]'
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                          </span>
                          <span className="font-[family-name:var(--font-serif)] text-[1.15rem] text-[var(--ink-soft)] tabular-nums">
                            {bid.nomor}
                          </span>
                        </div>
                        <h3 className="m-0 font-[family-name:var(--font-serif)] text-[1.22rem] font-normal text-[var(--super-deep)] group-hover:text-[var(--super-royal)] leading-snug transition-colors">
                          {bid.nama}
                        </h3>
                        <p className="m-0 mt-2 text-[0.88rem] text-[var(--ink-soft)] leading-relaxed flex-1">
                          {bid.singkat}.
                        </p>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-[var(--lantern)]">
                          <span>Detail kegiatan</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    );
                  })}

                  {/* 6th Architectural Summary Card for Konferensi MWC NU */}
                  <div className="p-6 rounded-[6px] nu-bg-dark-grid text-white flex flex-col justify-between">
                    <div>
                      <span className="block text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                        Permusyawaratan Tertinggi
                      </span>
                      <h3 className="m-0 mt-2 font-[family-name:var(--font-serif)] text-[1.32rem] font-normal text-white leading-snug">
                        Konferensi MWC NU
                      </h3>
                      <p className="m-0 mt-2 text-[0.88rem] text-slate-200 leading-relaxed">
                        Digelar rutin lima tahunan untuk evaluasi, penetapan arah program, dan pemilihan kepengurusan baru.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'profil' })}
                      className="mt-5 inline-flex items-center gap-2 text-[0.86rem] font-semibold text-blue-200 hover:text-white bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <span>Pelajari tata kelola</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Unsur Kepengurusan Highlight */}
            <section className="py-14 nu-bg-light-grid border-t border-b border-[var(--line)]">
              <div className="nu-container">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div>
                    <h2 className="nu-section-title m-0 border-0 pb-2">Unsur Kepengurusan</h2>
                    <p className="m-0 text-[0.95rem] text-[var(--ink-soft)]">
                      Sinergi pembinaan keulamaan, pertimbangan organisasi, dan pelaksanaan harian.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'struktur' })}
                    className="inline-flex items-center gap-1.5 text-[0.88rem] font-semibold text-[var(--lantern)] hover:text-[var(--super-royal)] bg-transparent border-0 p-0 cursor-pointer"
                  >
                    <span>Susunan lengkap</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {UNSUR_KEPENGURUSAN.map((u) => (
                    <div key={u.id} className="p-5 rounded-[6px] border border-[var(--line)] bg-white">
                      <span className="block text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-[var(--super-royal)]">
                        {u.peranUtama}
                      </span>
                      <h3 className="m-0 mt-1 font-[family-name:var(--font-serif)] text-[1.24rem] font-normal text-[var(--super-deep)]">
                        {u.nama}
                      </h3>
                      <p className="m-0 mt-2 text-[0.86rem] text-[var(--ink-soft)] leading-relaxed">
                        {u.tugas[0]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Warta & Agenda Two-Column Editorial Section */}
            <section className="py-14 md:py-16">
              <div className="nu-container grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-10 items-start">
                {/* Warta Terbaru */}
                <div>
                  <div className="flex items-end justify-between gap-4 mb-6">
                    <h2 className="nu-section-title m-0">Warta &amp; Kajian Terbaru</h2>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'warta' })}
                      className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[var(--super-royal)] hover:text-[var(--lantern)] bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Semua warta</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="divide-y divide-[var(--line)]">
                    {news.slice(0, 4).map((item) => (
                      <article key={item.id} className="py-5 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-[190px_minmax(0,1fr)] gap-5">
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'detail-warta', slug: item.slug })}
                          className="block w-full aspect-[16/10] rounded-[4px] overflow-hidden bg-[var(--super-deep)] border-0 p-0 cursor-pointer"
                        >
                          <img
                            src={item.gambar}
                            alt={item.judul}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                          />
                        </button>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[0.76rem] text-[var(--ink-soft)] mb-1.5">
                            <span className="font-semibold uppercase tracking-[0.08em] text-[var(--lantern)]">{item.kategori}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.tanggal}</span>
                          </div>
                          <h3 className="m-0 font-[family-name:var(--font-serif)] text-[1.18rem] font-normal leading-snug">
                            <button
                              type="button"
                              onClick={() => navigate({ page: 'detail-warta', slug: item.slug })}
                              className="text-left text-[var(--super-deep)] hover:text-[var(--super-royal)] bg-transparent border-0 p-0 cursor-pointer"
                            >
                              {item.judul}
                            </button>
                          </h3>
                          <p className="m-0 mt-1.5 text-[0.88rem] text-[var(--ink-soft)] line-clamp-2">{item.ringkasan}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                {/* Agenda Terdekat */}
                <div>
                  <div className="flex items-end justify-between gap-4 mb-6">
                    <h2 className="nu-section-title m-0">Agenda Terdekat</h2>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'agenda' })}
                      className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[var(--lantern)] hover:text-[var(--super-royal)] bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Jadwal lengkap</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {agenda.slice(0, 4).map((ag) => (
                      <article
                        key={ag.id}
                        className="grid grid-cols-[68px_minmax(0,1fr)] gap-4 p-4 rounded-[6px] border border-[var(--line)] bg-[var(--surface)] items-start"
                      >
                        <div className="rounded-[4px] overflow-hidden text-center">
                          <div className="bg-[var(--super-deep)] text-white py-1.5 font-[family-name:var(--font-serif)] text-[1.35rem] leading-none">
                            {ag.hari}
                          </div>
                          <div className="bg-[var(--lantern)] text-white py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide">
                            {ag.bulanTahun}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[var(--super-royal)]">
                            {ag.kategori}
                          </span>
                          <h3 className="m-0 mt-0.5 text-[0.95rem] font-semibold text-[var(--super-deep)] leading-snug">
                            {ag.judul}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.78rem] text-[var(--ink-soft)]">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[var(--lantern)]" />
                              {ag.waktu}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[var(--super-royal)]" />
                              {ag.lokasi}
                            </span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Lembaga, Banom & CTA Silaturahmi */}
            <section className="py-14 nu-bg-dark-grid text-white">
              <div className="nu-container grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
                <div>
                  <span className="block text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-emerald-300 mb-2">
                    Sinergi Gerakan Umat
                  </span>
                  <h2 className="nu-section-title nu-section-title-light">
                    Lembaga, Badan Otonom &amp; {ranting.length} PRNU
                  </h2>
                  <p className="m-0 text-[0.96rem] text-slate-200 leading-relaxed max-w-2xl">
                    Seluruh gerak dakwah, pendidikan, sosial, dan kebangsaan di Kecamatan Caringin diselaraskan bersama LP Ma’arif, LAZISNU, LDNU, LBMNU, Muslimat NU, GP Ansor &amp; Banser, Fatayat NU, IPNU-IPPNU, serta Pagar Nusa.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'lembaga' })}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[var(--lantern-bright)] hover:bg-emerald-500 text-white text-[0.88rem] font-semibold border-0 cursor-pointer transition-colors"
                    >
                      <Users className="w-4 h-4" />
                      <span>Lihat Direktori Lengkap</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'kontak' })}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-white/10 hover:bg-[var(--super-royal)] text-white text-[0.88rem] font-semibold border border-white/25 cursor-pointer transition-colors"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Hubungi Sekretariat</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[0.86rem]">
                  {LEMBAGA_DAN_BANOM.slice(0, 6).map((u) => (
                    <button
                      key={u.singkatan}
                      type="button"
                      onClick={() => navigate({ page: 'lembaga' })}
                      className="p-3.5 rounded-[4px] bg-white/8 hover:bg-white/15 border border-white/15 text-left cursor-pointer transition-colors"
                    >
                      <span className={`block text-[0.7rem] font-semibold uppercase tracking-[0.08em] ${u.jenis === 'Lembaga' ? 'text-emerald-300' : 'text-blue-300'}`}>
                        {u.jenis}
                      </span>
                      <strong className="block mt-0.5 text-white font-semibold">{u.singkatan}</strong>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </>
        ) : route.page === 'admin' ? (
          <AdminDashboard navigate={navigate} />
        ) : (
          <MwcNuPages route={route} navigate={navigate} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#051024] text-slate-300 border-t border-white/10 pt-12 pb-7">
        <div className="nu-container">
          <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr_1fr] gap-9 pb-8 border-b border-white/10">
            <div>
              <div className="flex items-center gap-3.5 mb-3.5">
                <div className="rounded-[6px] bg-white px-2.5 py-2 shrink-0">
                  <MwcNuEmblem variant="full" className="h-14 w-auto" />
                </div>
                <div>
                  <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.3rem] font-normal text-white leading-tight">
                    {ORG_INFO.namaSingkat}
                  </h2>
                  <span className="block text-[0.76rem] text-emerald-300 mt-0.5">{ORG_INFO.wilayah}</span>
                </div>
              </div>
              <p className="m-0 text-[0.88rem] leading-relaxed text-slate-400">
                {ORG_INFO.namaLengkap} di bawah koordinasi {ORG_INFO.induk}. Merawat jagat, membangun peradaban berdasarkan Aswaja an-Nahdliyah dan nilai kebangsaan NKRI.
              </p>
            </div>

            <div>
              <h3 className="m-0 mb-3 font-[family-name:var(--font-serif)] text-[1.08rem] font-normal text-white">
                Navigasi Organisasi
              </h3>
              <ul className="list-none m-0 p-0 grid grid-cols-2 gap-x-4 gap-y-2 text-[0.86rem]">
                {[
                  { label: 'Beranda', route: { page: 'beranda' } as PageRoute },
                  { label: 'Profil MWC NU', route: { page: 'profil' } as PageRoute },
                  { label: 'Kepengurusan', route: { page: 'struktur' } as PageRoute },
                  { label: 'Program Kerja', route: { page: 'program' } as PageRoute },
                  { label: 'Lembaga & Banom', route: { page: 'lembaga' } as PageRoute },
                  { label: 'Warta & Kajian', route: { page: 'warta' } as PageRoute },
                  { label: 'Agenda Rutin', route: { page: 'agenda' } as PageRoute },
                  { label: 'Kontak & Aspirasi', route: { page: 'kontak' } as PageRoute },
                ].map((lnk) => (
                  <li key={lnk.label}>
                    <button
                      type="button"
                      onClick={() => navigate(lnk.route)}
                      className="bg-transparent border-0 p-0 text-slate-300 hover:text-emerald-300 cursor-pointer text-left transition-colors"
                    >
                      {lnk.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="m-0 mb-3 font-[family-name:var(--font-serif)] text-[1.08rem] font-normal text-white">
                Sekretariat
              </h3>
              <p className="m-0 text-[0.86rem] leading-relaxed text-slate-400">
                {ORG_INFO.sekretariat}
              </p>
              <p className="m-0 mt-2 text-[0.84rem] text-blue-200 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
                <a
                  href={`tel:${ORG_INFO.telepon.replace(/[^0-9+]/g, '')}`}
                  className="text-blue-200 hover:text-emerald-300 no-underline transition-colors"
                >
                  {ORG_INFO.telepon}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href={`mailto:${ORG_INFO.email}`}
                  className="text-blue-200 hover:text-emerald-300 no-underline transition-colors break-all"
                >
                  {ORG_INFO.email}
                </a>
              </p>
              <p className="m-0 mt-1 text-[0.8rem] text-slate-400">{ORG_INFO.jamSekretariat}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-5 text-[0.8rem] text-slate-400">
            <p className="m-0">
              &copy; {new Date().getFullYear()} {ORG_INFO.namaSingkat}. Masa Khidmat {ORG_INFO.masaKhidmat}.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <p className="m-0">{ORG_INFO.induk}</p>
              <button
                type="button"
                onClick={() => navigate({ page: 'admin' })}
                className="inline-flex items-center gap-1.5 bg-transparent border border-white/15 hover:border-emerald-400/60 px-3 py-1 rounded-[4px] text-slate-300 hover:text-emerald-300 text-[0.78rem] font-semibold cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {isAdmin ? 'Dashboard Admin' : 'Panel Admin'}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Back to Top */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Kembali ke atas"
        className={`fixed right-5 bottom-5 z-40 w-10 h-10 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--super-royal)] text-white border border-white/25 inline-flex items-center justify-center cursor-pointer shadow-lg transition-all ${
          showTop ? 'opacity-100 translate-y-0 visible' : 'opacity-0 translate-y-2 invisible'
        }`}
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </div>
  );
}
