export const IMG_HERO_PENGAJIAN = '/src/assets/images/mwcnu_pengajian_seragam_1798431220094.jpg';
export const IMG_HERO_MUSYAWARAH = '/src/assets/images/mwcnu_musyawarah_seragam_1798431221576.jpg';
export const IMG_KAJIAN_KITAB = '/src/assets/images/mwcnu_kajian_seragam_1798431224435.jpg';
export const IMG_PENDIDIKAN_MADRASAH = '/src/assets/images/mwcnu_madrasah_seragam_1798431224408.jpg';
export const IMG_SOSIAL_BAKSOS = '/src/assets/images/mwcnu_baksos_seragam_1798431225494.jpg';

export const NEWS_COVER_PRESETS = [
  { label: 'Pengajian Akbar & Turba', url: IMG_HERO_PENGAJIAN },
  { label: 'Musyawarah Kerja', url: IMG_HERO_MUSYAWARAH },
  { label: 'Kajian Kitab & Bahtsul Masail', url: IMG_KAJIAN_KITAB },
  { label: 'Pendidikan & Madrasah', url: IMG_PENDIDIKAN_MADRASAH },
  { label: 'Sosial & Bakti Umat', url: IMG_SOSIAL_BAKSOS },
];

export type PageRoute =
  | { page: 'beranda' }
  | { page: 'profil' }
  | { page: 'struktur' }
  | { page: 'program'; bidang?: string }
  | { page: 'lembaga' }
  | { page: 'warta'; kategori?: string }
  | { page: 'detail-warta'; slug: string }
  | { page: 'agenda' }
  | { page: 'kontak' }
  | { page: 'admin' };

export const ORG_INFO = {
  namaSingkat: 'MWC NU Caringin',
  namaLengkap: 'Majelis Wakil Cabang Nahdlatul Ulama',
  wilayah: 'Kecamatan Caringin, Kabupaten Bogor',
  induk: 'PCNU Kabupaten Bogor',
  masaKhidmat: '2024 – 2029',
  sekretariat: 'Jl. Mayjen H.R. Edi Sukma No. 18, Caringin, Kabupaten Bogor 16730',
  jamSekretariat: 'Senin – Sabtu, 08.30 – 16.00 WIB',
  telepon: '0856-9279-1795',
  whatsapp: '0856-9279-1795',
  email: 'mwcnu.caringin@gmail.com',
  lat: -6.7098,
  lng: 106.8276,
};

export interface HierarchyStep {
  jenjang: string;
  nama: string;
  wilayah: string;
  peran: string;
  aktif?: boolean;
}

export const STRUKTUR_JENJANG: HierarchyStep[] = [
  {
    jenjang: 'Tingkat Kabupaten',
    nama: 'PCNU',
    wilayah: 'Kabupaten Bogor',
    peran: 'Pengurus Cabang yang mengarahkan kebijakan strategis dan membina MWC NU se-Kabupaten Bogor.',
  },
  {
    jenjang: 'Tingkat Kecamatan',
    nama: 'MWC NU',
    wilayah: 'Kecamatan Caringin',
    peran: 'Mengelola, mengoordinasikan, dan menggerakkan organisasi NU, lembaga, serta Banom di tingkat kecamatan.',
    aktif: true,
  },
  {
    jenjang: 'Tingkat Desa',
    nama: 'PRNU',
    wilayah: '12 Desa Se-Caringin',
    peran: 'Pengurus Ranting NU sebagai ujung tombak pengawalan amaliyah, pengajian, dan layanan jamaah di tiap desa.',
  },
  {
    jenjang: 'Basis Dusun / RW',
    nama: 'Anak Ranting',
    wilayah: 'Lingkungan Jamaah',
    peran: 'Penggerak kegiatan keagamaan harian, majelis taklim, dan gotong royong warga Nahdliyin tingkat lingkungan.',
  },
];

export interface UnsurPengurus {
  id: 'mustasyar' | 'syuriyah' | 'awan' | 'tanfidziyah';
  nama: string;
  peranUtama: string;
  tugas: string[];
  anggota: { jabatan: string; nama: string; keterangan: string }[];
}

export const UNSUR_KEPENGURUSAN: UnsurPengurus[] = [
  {
    id: 'mustasyar',
    nama: 'Mustasyar',
    peranUtama: 'Penasihat & Pertimbangan',
    tugas: [
      'Memberikan nasihat dan pertimbangan kepada pengurus, baik diminta maupun tidak.',
      'Menjaga marwah jam’iyah, ukhuwah islamiyah, dan kesinambungan tradisi keulamaan di Caringin.',
    ],
    anggota: [
      { jabatan: 'Mustasyar', nama: 'KH. Ahmad Syafi’i Al-Bantani', keterangan: 'Tokoh Sesepuh Ulama Caringin' },
      { jabatan: 'Mustasyar', nama: 'KH. Muhammad Hasanuddin', keterangan: 'Pengasuh Pondok Pesantren' },
      { jabatan: 'Mustasyar', nama: 'H. Deden Suryana', keterangan: 'Tokoh Masyarakat Kecamatan' },
    ],
  },
  {
    id: 'syuriyah',
    nama: 'Syuriyah',
    peranUtama: 'Pimpinan Tertinggi & Pengawas',
    tugas: [
      'Merumuskan kebijakan umum organisasi sesuai AD/ART NU dan keputusan PCNU Kabupaten Bogor.',
      'Membina, mengarahkan, serta mengawasi jalannya pelaksanaan keputusan organisasi oleh Tanfidziyah.',
    ],
    anggota: [
      { jabatan: 'Rois Syuriyah', nama: 'KH. Abdurrahman Al-Hafidz', keterangan: 'Pimpinan Tertinggi MWC NU' },
      { jabatan: 'Wakil Rois', nama: 'KH. Lukmanul Hakim', keterangan: 'Koordinator Bahtsul Masa’il' },
      { jabatan: 'Katib Syuriyah', nama: 'Ust. H. Mahfudz Shodiq, S.Pd.I', keterangan: 'Notulensi & Ketetapan Syuriyah' },
      { jabatan: 'Wakil Katib', nama: 'Ust. Zainal Abidin', keterangan: 'Administrasi Keulamaan' },
    ],
  },
  {
    id: 'awan',
    nama: 'A’wan Syuriyah',
    peranUtama: 'Dewan Pembantu Syuriyah',
    tugas: [
      'Membantu tugas-tugas Rois dan Katib Syuriyah dalam pembinaan umat serta pemetaan persoalan keagamaan.',
      'Menjadi penghubung aspirasi kiai kampung, imam masjid, dan pengasuh majelis taklim.',
    ],
    anggota: [
      { jabatan: 'A’wan', nama: 'Ust. H. Ridwan Kamiluddin', keterangan: 'Bidang Ubudiyah & Majelis' },
      { jabatan: 'A’wan', nama: 'KH. Badrudin', keterangan: 'Bidang Pembinaan Pesantren' },
      { jabatan: 'A’wan', nama: 'H. Syamsul Bahri', keterangan: 'Bidang Kebangsaan & Sosial' },
    ],
  },
  {
    id: 'tanfidziyah',
    nama: 'Tanfidziyah',
    peranUtama: 'Pelaksana Harian & Administratif',
    tugas: [
      'Merencanakan, menjalankan, dan mengendalikan program kerja harian serta administrasi sekretariat.',
      'Mengoordinasikan pelaksanaan program bersama Lembaga, Banom, dan 12 PRNU se-Kecamatan Caringin.',
    ],
    anggota: [
      { jabatan: 'Ketua Tanfidziyah', nama: 'H. Rahmat Hidayat, M.Pd.', keterangan: 'Penanggung Jawab Pelaksana' },
      { jabatan: 'Wakil Ketua', nama: 'Asep Saepudin, S.E.', keterangan: 'Koordinator Program & Turba' },
      { jabatan: 'Sekretaris', nama: 'M. Rizki Fauzan, S.Kom.', keterangan: 'Kesekretariatan & Database' },
      { jabatan: 'Wakil Sekretaris', nama: 'Dina Rahmawati, S.Pd.', keterangan: 'Arsip & Komunikasi Resmi' },
      { jabatan: 'Bendahara', nama: 'H. Agus Salim', keterangan: 'Pengelolaan Keuangan & Laporan' },
    ],
  },
];

export interface ProgramBidang {
  id: string;
  nomor: string;
  nama: string;
  singkat: string;
  deskripsi: string;
  gambar: string;
  sasaran: string;
  kegiatan: {
    judul: string;
    uraian: string;
    target: string;
  }[];
}

export const PROGRAM_KERJA: ProgramBidang[] = [
  {
    id: 'organisasi',
    nomor: '01',
    nama: 'Organisasi, Administrasi & Kaderisasi',
    singkat: 'Konsolidasi ranting, KARTANU, dan kaderisasi berjenjang',
    deskripsi:
      'Memperkuat fondasi jam’iyah di 12 desa/kelurahan Kecamatan Caringin melalui tertib administrasi, pemutakhiran data warga Nahdliyin, dan kaderisasi ideologis berjenjang.',
    gambar: IMG_HERO_MUSYAWARAH,
    sasaran: 'PRNU, Anak Ranting, dan Kader Baru',
    kegiatan: [
      {
        judul: 'Penguatan Struktur & Ranting (PRNU)',
        uraian: 'Pemantapan kepengurusan Ranting NU di setiap desa, pendataan pengurus aktif, serta penyusunan SOP administrasi dan kesekretariatan terpadu.',
        target: '12 PRNU Aktif & Tertib SK',
      },
      {
        judul: 'Pendataan & Digitalisasi Keanggotaan',
        uraian: 'Pembaruan database jamaah tingkat kecamatan serta pendampingan pendaftaran kartu keanggotaan (KARTANU) berbasis digital.',
        target: 'Pembaruan Data Berkala',
      },
      {
        judul: 'Kaderisasi Berjenjang',
        uraian: 'Pelaksanaan PD-PKPNU/PDKNU, pelatihan manajemen organisasi pengurus, serta dukungan diklat Banom seperti Ansor/Banser, Fatayat, dan IPNU–IPPNU.',
        target: '2 Angkatan per Tahun',
      },
      {
        judul: 'Turba Rutin ke Ranting',
        uraian: 'Kunjungan kerja berkala jajaran Syuriyah dan Tanfidziyah ke ranting untuk memetakan persoalan ubudiyah, kelembagaan, dan sosial-ekonomi.',
        target: '12 Kunjungan per Tahun',
      },
    ],
  },
  {
    id: 'dakwah',
    nomor: '02',
    nama: 'Keagamaan & Dakwah',
    singkat: 'Pengajian rutin, bahtsul masa’il, dan penguatan Aswaja',
    deskripsi:
      'Menjaga, memelihara, dan mengembangkan paham Islam Ahlussunnah wal Jamaah (Aswaja) an-Nahdliyah yang moderat, sejuk, dan memperkokoh komitmen kebangsaan (Pancasila & NKRI).',
    gambar: IMG_KAJIAN_KITAB,
    sasaran: 'Jamaah, Imam Masjid, Khatib & Majelis Taklim',
    kegiatan: [
      {
        judul: 'Majelis & Kajian Rutin',
        uraian: 'Pengajian bulanan tingkat kecamatan, forum bahtsul masa’il bersama ulama muda, serta peringatan hari besar Islam (PHBI) secara terkoordinasi.',
        target: 'Bulanan (Bergilir per Desa)',
      },
      {
        judul: 'Peningkatan Kapasitas SDM Keagamaan',
        uraian: 'Pelatihan dan penguatan materi Aswaja serta khutbah kebangsaan bagi imam masjid, khatib Jumat, dan pengurus majelis taklim.',
        target: '100+ Da’i & Khatib Terlatih',
      },
      {
        judul: 'Penguatan Amaliyah & Layanan Umat',
        uraian: 'Pendampingan kegiatan ibadah bersama, tahlil, istighatsah, penentuan arah kiblat masjid, dan pembinaan jamaah di seluruh wilayah.',
        target: 'Layanan Berkelanjutan',
      },
    ],
  },
  {
    id: 'pendidikan',
    nomor: '03',
    nama: 'Pendidikan (LP Ma’arif & Madrasah)',
    singkat: 'Pembinaan madrasah, diniyah, TPQ, dan mutu pendidik',
    deskripsi:
      'Meningkatkan mutu pendidikan formal maupun nonformal di bawah naungan LP Ma’arif NU agar melahirkan generasi cerdas, berakhlakul karimah, dan berwawasan Aswaja.',
    gambar: IMG_PENDIDIKAN_MADRASAH,
    sasaran: 'MI/MTs/MA, Madrasah Diniyah, TPQ & Guru',
    kegiatan: [
      {
        judul: 'Pembinaan Lembaga Pendidikan',
        uraian: 'Penguatan peran madrasah umum, Madrasah Diniyah, dan TPQ dalam menanamkan nilai-nilai keislaman Ahlussunnah wal Jamaah dan cinta tanah air.',
        target: '38 Lembaga Binaan',
      },
      {
        judul: 'Peningkatan Mutu Guru & Ustaz',
        uraian: 'Penyelenggaraan workshop pedagogik, seminar literasi digital, serta pendampingan kurikulum kontekstual bagi guru madrasah dan ustaz.',
        target: '2 Workshop per Semester',
      },
      {
        judul: 'Supervisi Berkala',
        uraian: 'Kunjungan pembinaan dan evaluasi mutu kelembagaan pendidikan di bawah naungan MWC NU Caringin.',
        target: 'Evaluasi Semesteran',
      },
    ],
  },
  {
    id: 'sosial',
    nomor: '04',
    nama: 'Sosial, Kesehatan & Ekonomi Umat',
    singkat: 'LAZISNU, layanan sosial, kebencanaan, dan UMKM warga',
    deskripsi:
      'Menghadirkan kemanfaatan nyata bagi kesejahteraan warga Nahdliyin melalui filantropi transparan, tanggap bencana, layanan kesehatan sosial, dan kemandirian ekonomi.',
    gambar: IMG_SOSIAL_BAKSOS,
    sasaran: 'Dhuafa, Yatim, Pelaku UMKM & Warga Umum',
    kegiatan: [
      {
        judul: 'Filantropi & Penghimpunan Dana',
        uraian: 'Pengelolaan infaq dan sedekah (gerakan Koin NU/bulan dana), pendampingan wakaf umat, serta pelaporan keuangan terbuka secara berkala.',
        target: 'Laporan Publik Triwulanan',
      },
      {
        judul: 'Layanan Sosial & Kesehatan',
        uraian: 'Penyaluran santunan yatim dan dhuafa, posko tanggap bencana, serta dukungan armada ambulans dan kendaraan operasional sosial.',
        target: 'Siaga Layanan 24 Jam',
      },
      {
        judul: 'Pemberdayaan Ekonomi Umat',
        uraian: 'Pelatihan keterampilan terapan, pendampingan legalitas dan pemasaran UMKM warga, serta penguatan unit usaha dan keuangan mikro syariah.',
        target: 'Pendampingan 60+ UMKM',
      },
    ],
  },
  {
    id: 'kehumasan',
    nomor: '05',
    nama: 'Kehumasan, Sarana & Kerja Sama',
    singkat: 'Media resmi, penangkal hoaks, sekretariat, dan sinergi',
    deskripsi:
      'Membangun komunikasi organisasi yang jernih, melawan disinformasi, merawat sarana sekretariat, serta memperkuat kolaborasi lintas sektor di Kecamatan Caringin.',
    gambar: IMG_HERO_PENGAJIAN,
    sasaran: 'Publik, Pemerintah Kecamatan & Mitra Strategis',
    kegiatan: [
      {
        judul: 'Publikasi & Media Resmi',
        uraian: 'Pengelolaan kanal informasi resmi organisasi, dokumentasi kegiatan, rilis berita terverifikasi, serta literasi digital untuk menangkal hoaks.',
        target: 'Update Informasi Mingguan',
      },
      {
        judul: 'Sarana & Pengelolaan Sekretariat',
        uraian: 'Pengadaan, perawatan, dan penataan kantor sekretariat MWC NU Caringin serta inventarisasi aset organisasi secara akuntabel.',
        target: 'Sekretariat Aktif 6 Hari/Minggu',
      },
      {
        judul: 'Sinergi Lintas Sektor',
        uraian: 'Koordinasi rutin dengan Pemerintah Kecamatan Caringin, KUA, tokoh masyarakat, dan lembaga mitra guna menjaga harmoni sosial.',
        target: 'Forum Koordinasi Triwulanan',
      },
    ],
  },
];

export interface UnitOrganisasi {
  nama: string;
  singkatan: string;
  jenis: 'Lembaga' | 'Banom';
  fokus: string;
  keterangan: string;
}

export const LEMBAGA_DAN_BANOM: UnitOrganisasi[] = [
  {
    nama: 'Lembaga Pendidikan Ma’arif NU',
    singkatan: 'LP Ma’arif',
    jenis: 'Lembaga',
    fokus: 'Pendidikan Formal & Diniyah',
    keterangan: 'Mengoordinasikan madrasah, sekolah, dan pembinaan kompetensi guru berlandaskan nilai Aswaja.',
  },
  {
    nama: 'Lembaga Amil Zakat, Infaq & Shadaqah NU',
    singkatan: 'LAZISNU',
    jenis: 'Lembaga',
    fokus: 'Filantropi & Sosial',
    keterangan: 'Mengelola gerakan Koin NU, penyaluran zakat/infaq, santunan dhuafa, dan tanggap bencana.',
  },
  {
    nama: 'Lembaga Dakwah Nahdlatul Ulama',
    singkatan: 'LDNU',
    jenis: 'Lembaga',
    fokus: 'Dakwah & Pengajian',
    keterangan: 'Menyelenggarakan pengajian rutin, pembinaan khatib, imam masjid, dan dakwah kebangsaan.',
  },
  {
    nama: 'Lembaga Bahtsul Masa’il NU',
    singkatan: 'LBMNU',
    jenis: 'Lembaga',
    fokus: 'Kajian Hukum Islam',
    keterangan: 'Membahas persoalan keagamaan aktual berdasarkan rujukan kitab kuning dan manhaj Aswaja.',
  },
  {
    nama: 'Lembaga Kesehatan NU',
    singkatan: 'LKNU',
    jenis: 'Lembaga',
    fokus: 'Kesehatan Umat',
    keterangan: 'Pelayanan pemeriksaan kesehatan gratis, edukasi hidup sehat, dan koordinasi ambulans sosial.',
  },
  {
    nama: 'Lembaga Perekonomian NU',
    singkatan: 'LPNU',
    jenis: 'Lembaga',
    fokus: 'Pemberdayaan Ekonomi',
    keterangan: 'Pendampingan UMKM warga Nahdliyin, pelatihan usaha, serta literasi keuangan mikro syariah.',
  },
  {
    nama: 'Muslimat Nahdlatul Ulama',
    singkatan: 'Muslimat NU',
    jenis: 'Banom',
    fokus: 'Organisasi Perempuan Dewasa',
    keterangan: 'Menggerakkan pengajian ibu-ibu, pendidikan anak usia dini, kesehatan keluarga, dan kemandirian sosial.',
  },
  {
    nama: 'Gerakan Pemuda Ansor & Banser',
    singkatan: 'GP Ansor',
    jenis: 'Banom',
    fokus: 'Pemuda & Pengawalan Kebangsaan',
    keterangan: 'Kaderisasi pemuda NU, pengawalan kegiatan ulama, kebencanaan, serta peneguhan komitmen NKRI.',
  },
  {
    nama: 'Fatayat Nahdlatul Ulama',
    singkatan: 'Fatayat NU',
    jenis: 'Banom',
    fokus: 'Pemudi & Pemberdayaan Keluarga',
    keterangan: 'Penguatan kapasitas perempuan muda di bidang dakwah, literasi keluarga, dan kewirausahaan.',
  },
  {
    nama: 'IPNU & IPPNU',
    singkatan: 'IPNU-IPPNU',
    jenis: 'Banom',
    fokus: 'Pelajar & Santri',
    keterangan: 'Membina pelajar dan santri di sekolah, madrasah, serta pesantren melalui Makesta dan diskusi ilmiah.',
  },
  {
    nama: 'Pencak Silat NU Pagar Nusa',
    singkatan: 'Pagar Nusa',
    jenis: 'Banom',
    fokus: 'Seni Bela Diri & Pelestarian',
    keterangan: 'Menjaga tradisi seni bela diri santri dan membina kedisiplinan generasi muda di Caringin.',
  },
];

export const RANTING_LIST = [
  { nama: 'PRNU Ciherangpondok', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Malam Ahad' },
  { nama: 'PRNU Caringin', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Malam Jumat' },
  { nama: 'PRNU Cinagara', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Ahad Pagi' },
  { nama: 'PRNU Ciderum', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Malam Selasa' },
  { nama: 'PRNU Pasir Buncir', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Malam Rabu' },
  { nama: 'PRNU Pasir Muncang', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Kamis Sore' },
  { nama: 'PRNU Muara Jaya', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Ahad Sore' },
  { nama: 'PRNU Tangkil', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Malam Sabtu' },
  { nama: 'PRNU Lemah Duhur', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Malam Ahad' },
  { nama: 'PRNU Pancawati', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Jumat Pagi' },
  { nama: 'PRNU Cimande', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Malam Jumat' },
  { nama: 'PRNU Cimande Hilir', status: 'Aktif · SK Terdaftar', jadwal: 'Rutin Rabu Malam' },
];

export interface WartaItem {
  id: number | string;
  slug: string;
  judul: string;
  kategori: 'Kabar Organisasi' | 'Dakwah & Kajian' | 'Pendidikan' | 'Sosial & Ekonomi';
  tanggal: string;
  penulis: string;
  gambar: string;
  headline?: boolean;
  ringkasan: string;
  isi: string[];
  status?: 'published' | 'draft';
}

export const WARTA_LIST: WartaItem[] = [
  {
    id: 1,
    slug: 'pengajian-akbar-dan-turba-mwc-nu-caringin',
    judul: 'Pengajian Akbar Aswaja & Turba MWC NU Caringin Perkuat Sinergi 12 Ranting',
    kategori: 'Dakwah & Kajian',
    tanggal: '22 Desember 2026',
    penulis: 'Tim Media MWC NU Caringin',
    gambar: IMG_HERO_PENGAJIAN,
    headline: true,
    ringkasan:
      'Ratusan jamaah bersama jajaran Syuriyah dan Tanfidziyah menghadiri pengajian rutin bulanan yang dirangkai dengan silaturahmi pengurus ranting.',
    isi: [
      'Majelis Wakil Cabang Nahdlatul Ulama (MWC NU) Kecamatan Caringin kembali menggelar Pengajian Akbar Aswaja an-Nahdliyah sekaligus agenda Turun ke Bawah (Turba) bersama seluruh jajaran Pengurus Ranting NU (PRNU) se-Kecamatan Caringin.',
      'Rois Syuriyah MWC NU Caringin menyampaikan pentingnya merawat tradisi keilmuan pesantren, menjaga kesejukan dakwah di tengah masyarakat, serta meneguhkan komitmen kebangsaan Pancasila dan Negara Kesatuan Republik Indonesia.',
      'Melalui forum Turba ini, jajaran Tanfidziyah juga menyerap langsung aspirasi serta tantangan lapangan dari para pengurus ranting—mulai dari penertiban administrasi SK, penguatan majelis taklim, hingga koordinasi program sosial Koin NU.',
      'Kegiatan ditutup dengan doa bersama dan komitmen bersama menyukseskan rangkaian program kerja masa khidmat 2024–2029 secara terukur dan bermanfaat bagi umat.',
    ],
  },
  {
    id: 2,
    slug: 'musyawarah-kerja-dan-konsolidasi-lembaga-banom',
    judul: 'Musyawarah Kerja MWC NU Caringin Selaraskan Program Lembaga dan Badan Otonom',
    kategori: 'Kabar Organisasi',
    tanggal: '18 Desember 2026',
    penulis: 'Sekretariat MWC NU',
    gambar: IMG_HERO_MUSYAWARAH,
    headline: true,
    ringkasan:
      'Pengurus harian bersama perwakilan Muslimat, GP Ansor, Fatayat, IPNU-IPPNU, LAZISNU, dan LP Ma’arif menyepakati kalender kegiatan terpadu 2027.',
    isi: [
      'Bertempat di Aula Sekretariat MWC NU Caringin, jajaran pengurus Syuriyah, A’wan, dan Tanfidziyah menyelenggarakan Musyawarah Kerja Kecamatan untuk menyelaraskan rencana kerja tahunan bersama seluruh Lembaga dan Badan Otonom.',
      'Setiap unsur memaparkan prioritas lima bidang utama: penguatan organisasi & kaderisasi, dakwah keagamaan, peningkatan mutu madrasah, layanan sosial-ekonomi, serta literasi media resmi untuk menangkal berita bohong.',
      'Ketua Tanfidziyah menegaskan bahwa kolaborasi lintas Banom menjadi kunci agar layanan kepada jamaah tidak tumpang tindih dan menjangkau seluruh pelosok desa di Kecamatan Caringin.',
      'Hasil musyawarah kerja ini akan dilaporkan kepada PCNU Kabupaten Bogor sebagai bagian dari evaluasi rutin serta dasar pelaksanaan program triwulan mendatang.',
    ],
  },
  {
    id: 3,
    slug: 'bahtsul-masail-dan-kajian-kitab-kuning-rutin',
    judul: 'Forum Bahtsul Masa’il Bahas Persoalan Ubudiyah & Etika Bermedia Digital',
    kategori: 'Dakwah & Kajian',
    tanggal: '12 Desember 2026',
    penulis: 'LBMNU Caringin',
    gambar: IMG_KAJIAN_KITAB,
    ringkasan:
      'Para kiai muda dan asatidz membedah persoalan fiqh keseharian warga sekaligus panduan menyaring informasi di media sosial berdasarkan rujukan kitab mu’tabarah.',
    isi: [
      'Lembaga Bahtsul Masa’il NU (LBMNU) Caringin bersama para imam masjid dan pengasuh majelis taklim menggelar kajian kitab rutin untuk menjawab pertanyaan keagamaan yang muncul di masyarakat.',
      'Salah satu bahasan utama kali ini adalah penguatan adab dan etika bermedia sosial bagi generasi muda agar tetap menjunjung nilai tabayyun serta menghindari penyebaran hoaks.',
      'Rumusan hasil bahtsul masa’il akan dibukukan secara ringkas dan dibagikan ke seluruh PRNU sebagai materi pendamping pengajian rutin desa.',
    ],
  },
  {
    id: 4,
    slug: 'workshop-guru-madrasah-lp-maarif-caringin',
    judul: 'LP Ma’arif NU Caringin Gelar Workshop Kurikulum Aswaja bagi Guru Madrasah & TPQ',
    kategori: 'Pendidikan',
    tanggal: '05 Desember 2026',
    penulis: 'LP Ma’arif Caringin',
    gambar: IMG_PENDIDIKAN_MADRASAH,
    ringkasan:
      'Sebanyak 85 guru dan ustaz mengikuti pelatihan metode pengajaran kontekstual dan penguatan karakter Ahlussunnah wal Jamaah di sekolah.',
    isi: [
      'Dalam rangka meningkatkan kualitas pendidikan keagamaan, LP Ma’arif NU Caringin menyelenggarakan workshop bagi pendidik madrasah ibtidaiyah, madrasah diniyah, dan TPQ se-Kecamatan Caringin.',
      'Materi pelatihan berfokus pada penyusunan perangkat ajar yang ramah anak, penguatan akhlakul karimah, serta adaptasi literasi digital tanpa meninggalkan khazanah keilmuan pesantren.',
      'Program ini akan ditindaklanjuti dengan kunjungan supervisi berkala selama satu semester guna mendampingi implementasi di masing-masing lembaga.',
    ],
  },
  {
    id: 5,
    slug: 'penyaluran-bantuan-sosial-koin-nu-lazisnu',
    judul: 'LAZISNU Caringin Salurkan Paket Sembako & Santunan Pendidikan dari Gerakan Koin NU',
    kategori: 'Sosial & Ekonomi',
    tanggal: '28 November 2026',
    penulis: 'LAZISNU Caringin',
    gambar: IMG_SOSIAL_BAKSOS,
    ringkasan:
      'Relawan gabungan LAZISNU, GP Ansor, dan Fatayat NU menyalurkan bantuan logistik bagi keluarga prasejahtera dan anak yatim di wilayah Caringin.',
    isi: [
      'Hasil penghimpunan infaq dan sedekah warga melalui gerakan Koin NU kembali disalurkan secara terbuka kepada ratusan penerima manfaat yang tersebar di 12 ranting desa.',
      'Selain paket sembako dan santunan pendidikan, LAZISNU Caringin juga menyiagakan armada ambulans sosial dan tim relawan kebencanaan bersama Banser Tanggap Bencana.',
      'Laporan penghimpunan dan penyaluran dana dipublikasikan secara rutin agar amanah jamaah terjaga dengan penuh transparansi.',
    ],
  },
];

export interface AgendaItem {
  id: number | string;
  hari: string;
  bulanTahun: string;
  judul: string;
  kategori: 'Pengajian' | 'Organisasi' | 'Pendidikan' | 'Sosial';
  waktu: string;
  lokasi: string;
  penyelenggara: string;
  deskripsi: string;
}

export const AGENDA_LIST: AgendaItem[] = [
  {
    id: 1,
    hari: '04',
    bulanTahun: 'JAN 2027',
    judul: 'Pengajian Rutin Bulanan & Istighatsah Kubro Kecamatan',
    kategori: 'Pengajian',
    waktu: '08.30 – 11.30 WIB',
    lokasi: 'Masjid Jami Al-Ikhlas, Desa Caringin',
    penyelenggara: 'Syuriyah & LDNU Caringin',
    deskripsi: 'Kajian Aswaja an-Nahdliyah, doa keselamatan bangsa, dan koordinasi ranting se-Kecamatan Caringin.',
  },
  {
    id: 2,
    hari: '11',
    bulanTahun: 'JAN 2027',
    judul: 'Turba & Pembinaan Administrasi PRNU Wilayah Selatan',
    kategori: 'Organisasi',
    waktu: '13.30 – 16.00 WIB',
    lokasi: 'Majelis Taklim Desa Pancawati',
    penyelenggara: 'Tanfidziyah MWC NU',
    deskripsi: 'Monitoring SK ranting, pembaruan database KARTANU, dan pemetaan kebutuhan jamaah setempat.',
  },
  {
    id: 3,
    hari: '18',
    bulanTahun: 'JAN 2027',
    judul: 'Forum Bahtsul Masa’il Ulama Muda & Pengurus Masjid',
    kategori: 'Pengajian',
    waktu: '19.30 – 22.00 WIB',
    lokasi: 'Aula Sekretariat MWC NU Caringin',
    penyelenggara: 'LBMNU Caringin',
    deskripsi: 'Diskusi rujukan fiqh muamalah dan panduan ibadah masyarakat bersama para asatidz.',
  },
  {
    id: 4,
    hari: '24',
    bulanTahun: 'JAN 2027',
    judul: 'Workshop Peningkatan Mutu Guru TPQ & Madrasah Diniyah',
    kategori: 'Pendidikan',
    waktu: '08.00 – 15.00 WIB',
    lokasi: 'MI Ma’arif Caringin',
    penyelenggara: 'LP Ma’arif NU',
    deskripsi: 'Pelatihan strategi pembelajaran Al-Qur’an dan evaluasi kurikulum diniyah berwawasan Aswaja.',
  },
  {
    id: 5,
    hari: '31',
    bulanTahun: 'JAN 2027',
    judul: 'Bakti Sosial, Cek Kesehatan & Distribusi Koin NU',
    kategori: 'Sosial',
    waktu: '08.00 – 12.00 WIB',
    lokasi: 'Halaman Sekretariat MWC NU Caringin',
    penyelenggara: 'LAZISNU & LKNU',
    deskripsi: 'Layanan pemeriksaan kesehatan dasar gratis dan penyaluran santunan bulanan untuk warga yang membutuhkan.',
  },
];
