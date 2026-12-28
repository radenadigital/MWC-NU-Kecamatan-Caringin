import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, Loader2, Send } from 'lucide-react';
import {
  ASPIRASI_TOPIK_LIST,
  AspirasiTopik,
  submitAspirasi,
} from '../lib/mwcnuService';

interface AspirasiEntry {
  id: string;
  tiket: string;
  nama: string;
  kontak: string;
  unsur: string;
  topik: string;
  pesan: string;
  tanggal: string;
}

const STORAGE_KEY = 'mwcnu_caringin_aspirasi_v1';

const TOPIK_LIST = [...ASPIRASI_TOPIK_LIST];

function buatKodeTiket(): string {
  const acak = Math.floor(1000 + Math.random() * 9000);
  return `NU-CRG-${new Date().getFullYear()}-${acak}`;
}

function formatWaktu(): string {
  const now = new Date();
  return now.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const AspirasiForm: React.FC = () => {
  const [nama, setNama] = useState('');
  const [kontak, setKontak] = useState('');
  const [unsur, setUnsur] = useState('Warga Nahdliyin / Jamaah');
  const [topik, setTopik] = useState<AspirasiTopik>(ASPIRASI_TOPIK_LIST[0]);
  const [pesan, setPesan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<AspirasiEntry | null>(null);
  const [riwayat, setRiwayat] = useState<AspirasiEntry[]>([]);
  const [showRiwayat, setShowRiwayat] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setRiwayat(parsed);
      }
    } catch {
      // abaikan
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (nama.trim().length < 2) {
      setErrorMsg('Mohon masukkan nama lengkap Anda (minimal 2 karakter).');
      return;
    }
    if (kontak.trim().length < 5) {
      setErrorMsg('Mohon masukkan nomor WhatsApp atau alamat email yang dapat dihubungi.');
      return;
    }
    if (pesan.trim().length < 10) {
      setErrorMsg('Mohon uraikan pesan atau usulan Anda minimal 10 karakter.');
      return;
    }

    const tiket = buatKodeTiket();
    setSubmitting(true);
    try {
      const docId = await submitAspirasi({
        kodeTiket: tiket,
        nama: nama.trim(),
        kontak: kontak.trim(),
        unsur,
        topik,
        pesan: pesan.trim(),
      });

      const entry: AspirasiEntry = {
        id: docId,
        tiket,
        nama: nama.trim(),
        kontak: kontak.trim(),
        unsur,
        topik,
        pesan: pesan.trim(),
        tanggal: formatWaktu(),
      };

      const next = [entry, ...riwayat].slice(0, 12);
      setRiwayat(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // abaikan jika penuh
      }

      setLastSubmitted(entry);
      setNama('');
      setKontak('');
      setPesan('');
    } catch {
      setErrorMsg('Gagal mengirim aspirasi ke server. Silakan periksa koneksi Anda lalu coba kembali.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-[6px] border border-[var(--line)] border-t-2 border-t-[var(--lantern)] bg-white p-5 sm:p-6">
      <div className="mb-5 pb-3 border-b border-[var(--line)]">
        <h3 className="m-0 font-[family-name:var(--font-serif)] text-[1.25rem] font-normal text-[var(--super-deep)]">
          Formulir Aspirasi &amp; Silaturahmi
        </h3>
        <p className="m-0 mt-1 text-[0.86rem] text-[var(--ink-soft)]">
          Sampaikan masukan, pertanyaan keagamaan, usulan program, atau permohonan koordinasi dengan pengurus MWC NU Caringin.
        </p>
      </div>

      {lastSubmitted ? (
        <div role="status" className="rounded-[6px] border border-emerald-200 bg-[var(--lantern-soft)] p-5 space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-[var(--lantern)] shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[0.98rem] text-[var(--lantern-deep)]">
                Aspirasi berhasil dicatat
              </strong>
              <span className="block text-[0.82rem] font-semibold text-[var(--super)] tabular-nums mt-0.5">
                Kode Referensi: {lastSubmitted.tiket}
              </span>
            </div>
          </div>
          <p className="m-0 text-[0.88rem] text-[var(--ink)] bg-white border border-emerald-100 rounded-[4px] p-3">
            &ldquo;{lastSubmitted.pesan}&rdquo;
          </p>
          <p className="m-0 text-[0.8rem] text-[var(--ink-soft)]">
            Pesan Anda telah terkirim ke kotak masuk sekretariat MWC NU Caringin dan akan ditinjau oleh pengurus. Tanda terima ini juga tersimpan di perangkat Anda.
          </p>
          <button
            type="button"
            onClick={() => setLastSubmitted(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.86rem] font-semibold border-0 cursor-pointer transition-colors"
          >
            Kirim pesan baru
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {errorMsg && (
            <div role="alert" className="flex items-start gap-2.5 p-3 rounded-[4px] border border-red-200 bg-red-50 text-[0.84rem] text-red-900">
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="asp-nama" className="block mb-1 text-[0.84rem] font-semibold text-[var(--ink)]">
                Nama lengkap <span className="text-red-700">*</span>
              </label>
              <input
                id="asp-nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama lengkap / panggilan"
                maxLength={100}
                className="w-full h-[42px] px-3.5 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.92rem] text-[var(--ink)]"
                required
              />
            </div>
            <div>
              <label htmlFor="asp-kontak" className="block mb-1 text-[0.84rem] font-semibold text-[var(--ink)]">
                No. WhatsApp / Email <span className="text-red-700">*</span>
              </label>
              <input
                id="asp-kontak"
                type="text"
                value={kontak}
                onChange={(e) => setKontak(e.target.value)}
                placeholder="08xx-xxxx-xxxx atau email"
                maxLength={100}
                className="w-full h-[42px] px-3.5 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.92rem] text-[var(--ink)] tabular-nums"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="asp-unsur" className="block mb-1 text-[0.84rem] font-semibold text-[var(--ink)]">
                Asal unsur / status
              </label>
              <select
                id="asp-unsur"
                value={unsur}
                onChange={(e) => setUnsur(e.target.value)}
                className="w-full h-[42px] px-3 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.92rem] text-[var(--ink)]"
              >
                <option>Warga Nahdliyin / Jamaah</option>
                <option>Pengurus Ranting (PRNU)</option>
                <option>Lembaga / Badan Otonom</option>
                <option>Guru / Pengasuh Madrasah / TPQ</option>
                <option>Mitra / Instansi Kecamatan</option>
              </select>
            </div>
            <div>
              <label htmlFor="asp-topik" className="block mb-1 text-[0.84rem] font-semibold text-[var(--ink)]">
                Topik aspirasi
              </label>
              <select
                id="asp-topik"
                value={topik}
                onChange={(e) => setTopik(e.target.value as AspirasiTopik)}
                className="w-full h-[42px] px-3 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.92rem] text-[var(--ink)]"
              >
                {TOPIK_LIST.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="asp-pesan" className="block mb-1 text-[0.84rem] font-semibold text-[var(--ink)]">
              Isi pesan / usulan <span className="text-red-700">*</span>
            </label>
            <textarea
              id="asp-pesan"
              rows={4}
              value={pesan}
              onChange={(e) => setPesan(e.target.value)}
              placeholder="Tuliskan pesan, masukan, atau usulan kegiatan secara singkat dan jelas..."
              maxLength={1500}
              className="w-full px-3.5 py-2.5 rounded-[4px] border border-[var(--line-strong)] bg-white text-[0.92rem] leading-relaxed text-[var(--ink)]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[4px] bg-[var(--lantern)] hover:bg-[var(--lantern-deep)] text-white text-[0.9rem] font-semibold border-0 cursor-pointer transition-colors disabled:opacity-60"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{submitting ? 'Mengirim...' : 'Kirim Aspirasi'}</span>
          </button>
        </form>
      )}

      {riwayat.length > 0 && (
        <div className="mt-6 pt-4 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => setShowRiwayat((v) => !v)}
            aria-expanded={showRiwayat}
            className="w-full flex items-center justify-between text-[0.84rem] font-semibold text-[var(--super)] hover:text-[var(--lantern)] bg-transparent border-0 p-0 cursor-pointer"
          >
            <span>Riwayat pesan Anda di perangkat ini ({riwayat.length})</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${showRiwayat ? 'rotate-180' : ''}`} />
          </button>

          {showRiwayat && (
            <ul className="list-none m-0 mt-3 p-0 divide-y divide-[var(--line)]">
              {riwayat.slice(0, 5).map((item) => (
                <li key={item.id} className="py-2.5 first:pt-0 last:pb-0 text-[0.83rem]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-[var(--super-deep)] tabular-nums">{item.tiket}</strong>
                    <span className="text-[var(--ink-soft)]">{item.tanggal}</span>
                  </div>
                  <div className="text-[var(--ink)] mt-0.5 line-clamp-2">{item.pesan}</div>
                  <div className="text-[0.76rem] text-[var(--ink-soft)] mt-0.5">
                    {item.topik} · {item.unsur}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
};
