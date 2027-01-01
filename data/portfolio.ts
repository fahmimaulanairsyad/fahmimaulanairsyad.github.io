export interface ProjectScreenshot {
  src: string;
  alt: string;
  label: string;
}

export interface ProjectModalDetails {
  purpose: string;
  roleSummary: string;
  scopeItems: string[];
}

export interface ProjectItem {
  id: "pas" | "clipvuww" | "lifevuww" | "classreserve";
  title: string;
  contextLabel: string;
  roleLine: string;
  summary: string;
  stack: string[];
  liveUrl: string | null;
  screenshots: ProjectScreenshot[];
  modalDetails: ProjectModalDetails;
}

export interface EducationItem {
  institution: string;
  period: string;
  program: string;
  scoreLabel: string;
  scoreValue: string;
  logoPath: string;
  logoAlt: string;
}

export interface SkillEntry {
  name: string;
  iconSrc?: string;
  fallbackIcon?: "sql" | "api" | "sensor";
}

export interface SkillGroup {
  title: string;
  items: SkillEntry[];
}

export interface AchievementItem {
  rankDisplay: string;
  year: string;
  title: string;
  detail: string;
  organizer: string;
  logoPath: string;
  logoAlt: string;
}

export interface ActivityItem {
  period: string;
  category: string;
  title: string;
  detail: string;
  logoPath?: string;
  logoAlt?: string;
  logoBg?: "light" | "dark";
  secondaryLogoPath?: string;
  secondaryLogoAlt?: string;
  fallbackIcon?: "hima" | "game";
  verifyUrl?: string;
  verifyLabel?: string;
}

export interface ContactChannel {
  id: string;
  label: string;
  value: string;
  href: string;
  iconSrc: string;
}

export const SITE_META = {
  title: "Fahmi Maulana Irsyad | Portofolio Web, Database, dan Otomasi",
  description:
    "Portofolio pribadi Fahmi Maulana Irsyad, mahasiswa D4 Teknologi Rekayasa Internet PENS Surabaya dengan fokus pengembangan web, integrasi database, dan otomasi sistem.",
  ogImage: "/images/og-share.jpg",
} as const;

export const PORTFOLIO_OWNER = {
  name: "Fahmi Maulana Irsyad",
  shortName: "Fahmi Maulana Irsyad",
  email: "fahmimaulanairsyad230705@gmail.com",
  phoneDisplay: "0858-4292-5376",
  whatsappUrl: "https://wa.me/6285842925376",
  githubUrl: "https://github.com/fahmimaulanairsyad",
  location: "Surabaya, Jawa Timur",
  cvPdfPath: "/cv/CV-Fahmi-Maulana-Irsyad.pdf",
  portraitPath: "/images/fahmi-portrait.webp",
} as const;

export const NAV_LINKS = [
  { label: "Proyek", href: "#proyek" },
  { label: "Pendidikan", href: "#pendidikan" },
  { label: "Keterampilan", href: "#keterampilan" },
  { label: "Prestasi", href: "#prestasi" },
  { label: "Kontak", href: "#kontak" },
] as const;

export const HERO_CONTENT = {
  headlineLines: ["Mengembangkan", "web, database,", "dan otomasi."],
  headline: "Mengembangkan web, database, dan otomasi.",
  credentialLine:
    "Fahmi Maulana Irsyad, mahasiswa D4 TRI PENS Surabaya (IPK 3.54/4.00) dan Finalis Top 10 Nasional HOLOGY 9.0 UB.",
  profileBio:
    "Mahasiswa D4 Teknologi Rekayasa Internet di PENS dengan fokus pada pengembangan web, integrasi database, dan otomasi sistem. Berpengalaman memimpin alur proyek perangkat lunak sebagai Product Owner, aktif mengikuti perlombaan, serta memanfaatkan AI Agent workflows secara terarah untuk merancang, menguji, dan menyelesaikan masalah teknis.",
  primaryCta: "Lihat Proyek",
  secondaryCta: "Unduh CV",
  portraitAlt: "Foto Fahmi Maulana Irsyad mengenakan kemeja DTE PENS",
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: "pas",
    title: "Aplikasi PAS (Porsi Akurat dan Seimbang)",
    contextLabel: "Tim Kompetisi HoloDev HOLOGY 9.0 UB (2026)",
    roleLine: "Backend dan Pengelolaan Data, Tim Scroll Fesnuk",
    summary:
      "Aplikasi mobile perencana porsi produksi bagi UMKM kuliner yang menggabungkan data penjualan harian, simulasi cuaca BMKG, dan rekomendasi porsi untuk menekan sisa bahan.",
    stack: ["Supabase", "PostgreSQL", "REST API"],
    liveUrl: null,
    screenshots: [
      {
        src: "/images/projects/pas-01-beranda.webp",
        alt: "Layar beranda aplikasi mobile PAS menampilkan daftar rencana produksi harian Es Susu dan Vanilla Milkshake serta pengingat pencatatan",
        label: "Beranda",
      },
      {
        src: "/images/projects/pas-02-saran.webp",
        alt: "Layar penjelasan saran pada aplikasi mobile PAS menampilkan rincian perhitungan 16 porsi Es Susu dan alasan rekomendasi",
        label: "Alasan Saran",
      },
      {
        src: "/images/projects/pas-03-simulasi.webp",
        alt: "Layar simulasi produksi aplikasi mobile PAS membandingkan rencana asli 25 porsi dengan hasil simulasi cuaca hujan deras dan stok tambahan",
        label: "Simulasi",
      },
      {
        src: "/images/projects/pas-04-catat.webp",
        alt: "Layar catat jualan aplikasi mobile PAS untuk mengisi jumlah produksi dan penjualan menu harian",
        label: "Catat",
      },
      {
        src: "/images/projects/pas-05-hasil.webp",
        alt: "Layar hasil jualan aplikasi mobile PAS menampilkan grafik batang penjualan tujuh hari dan hitungan kehabisan lebih awal",
        label: "Grafik Hasil",
      },
      {
        src: "/images/projects/pas-06-dampak.webp",
        alt: "Layar dampak sisa aplikasi mobile PAS menampilkan jumlah porsi dibagikan serta perkiraan makanan dan biaya terbuang",
        label: "Dampak",
      },
      {
        src: "/images/projects/pas-07-usaha.webp",
        alt: "Layar profil usaha aplikasi mobile PAS menampilkan daftar menu, pengaturan lokasi cuaca, penyimpanan data, dan mode data contoh",
        label: "Usaha",
      },
      {
        src: "/images/projects/pas-09-form-menu.webp",
        alt: "Lembar ubah menu aplikasi mobile PAS untuk mengatur nama menu, perkiraan terjual harian, serta pengaturan produksi",
        label: "Atur Menu",
      },
      {
        src: "/images/projects/pas-08-onboarding.webp",
        alt: "Layar onboarding aplikasi mobile PAS menjelaskan kombinasi faktor penjualan, cuaca, hari, musim, dan stok",
        label: "Onboarding",
      },
      {
        src: "/images/projects/pas-10-login.webp",
        alt: "Layar masuk akun aplikasi mobile PAS menggunakan alamat email atau kata sandi untuk menyimpan data usaha",
        label: "Masuk",
      },
    ],
    modalDetails: {
      purpose:
        "Membantu pelaku UMKM kuliner menentukan jumlah porsi harian secara terukur lewat aplikasi mobile dengan mempertimbangkan riwayat penjualan dan kondisi cuaca setempat.",
      roleSummary:
        "Membantu bagian Backend dan pengelolaan data pada tim kompetisi IT nasional HoloDev HOLOGY 9.0 Universitas Brawijaya hingga lolos Finalis Top 10 Nasional.",
      scopeItems: [
        "Menyusun struktur tabel database pada Supabase untuk menyimpan data menu, catatan produksi, dan riwayat harian UMKM.",
        "Mengintegrasikan data API cuaca BMKG ke alur pengelolaan data aplikasi mobile.",
        "Menghubungkan endpoint prediksi tim agar saran jumlah porsi dan simulasi tampil konsisten di aplikasi.",
      ],
    },
  },
  {
    id: "clipvuww",
    title: "Clipvuww AI",
    contextLabel: "Otomasi Pemrosesan Video Berbasis AI",
    roleLine: "Pengembang Mandiri, AI-Assisted Development",
    summary:
      "Alur otomasi pengolahan video panjang menjadi klip pendek vertikal 9:16 lengkap dengan subtitle otomatis menggunakan integrasi Groq Whisper API, LLM, dan FFmpeg.",
    stack: ["Python", "Groq Whisper API", "LLM", "FFmpeg"],
    liveUrl: null,
    screenshots: [
      {
        src: "/images/projects/clipvuww.webp",
        alt: "Antarmuka Console Clipvuww AI mode gelap untuk input tautan YouTube, parameter render klip 9 banding 16, dan visualisasi Cut Prism",
        label: "Console",
      },
      {
        src: "/images/projects/clipvuww-02-batch.webp",
        alt: "Tab Batch pada Console Clipvuww AI untuk memproses banyak tautan video sekaligus dengan Smart Auto-Clip",
        label: "Batch URL",
      },
      {
        src: "/images/projects/clipvuww-03-upload.webp",
        alt: "Tab Unggah pada Console Clipvuww AI untuk mengunggah berkas video lokal MP4, MOV, atau MKV",
        label: "Unggah Video",
      },
      {
        src: "/images/projects/clipvuww-04-library.webp",
        alt: "Halaman Library keluaran Clipvuww AI untuk mencari dan mengelola daftar klip hasil render",
        label: "Library",
      },
      {
        src: "/images/projects/clipvuww-05-kredensial.webp",
        alt: "Modal kredensial layanan Clipvuww AI dengan seluruh kunci API tersamar untuk Groq Whisper, LLM, Pexels, dan publikasi",
        label: "Kredensial",
      },
      {
        src: "/images/projects/clipvuww-06-light.webp",
        alt: "Tampilan mode terang Console Clipvuww AI lengkap dengan parameter render, Smart Auto-Clip, Cut Prism, dan log engine",
        label: "Mode Terang",
      },
    ],
    modalDetails: {
      purpose:
        "Mempercepat pengolahan video berdurasi panjang menjadi potongan klip pendek berformat vertikal 9:16 dengan subtitle otomatis yang siap dipakai.",
      roleSummary:
        "Merancang, menguji, melakukan debugging, dan mengoperasikan seluruh alur otomasi secara mandiri berbasis AI-assisted development.",
      scopeItems: [
        "Mengintegrasikan transkripsi audio melalui Groq Whisper API untuk menghasilkan teks bertanda waktu.",
        "Menghubungkan pemrosesan LLM untuk menyeleksi segmen video dan menjalankan pemotongan serta subtitle otomatis memakai FFmpeg.",
        "Melakukan pengujian berulang, debugging, dan pengoperasian sistem hingga memproduksi ratusan video siap pakai.",
      ],
    },
  },
  {
    id: "lifevuww",
    title: "Lifevuww",
    contextLabel: "Web Pelacak Kebiasaan (Habit Tracker)",
    roleLine: "Pengembang Web, AI-Assisted Development",
    summary:
      "Aplikasi web pelacak rutinitas harian berbasis PHP dan MySQL dengan fitur gamifikasi level, EXP, sistem poin, serta ringkasan konsistensi aktivitas lewat grafik interaktif Chart.js.",
    stack: ["PHP", "MySQL", "JavaScript", "Chart.js"],
    liveUrl: "https://lifevuww.42web.io/?i=1",
    screenshots: [
      {
        src: "/images/projects/lifevuww.webp",
        alt: "Halaman utama aplikasi web Lifevuww pelacak kebiasaan dengan sistem progres RPG",
        label: "Beranda",
      },
      {
        src: "/images/projects/lifevuww-2.webp",
        alt: "Dashboard akun demo Lifevuww menampilkan prioritas kebiasaan harian, level, EXP, gold, dan streak",
        label: "Dashboard",
      },
      {
        src: "/images/projects/lifevuww-03-habits.webp",
        alt: "Halaman daftar Habit Lifevuww dengan filter kategori atribut, indikator streak, bonus EXP, dan tombol penyelesaian harian",
        label: "Habit",
      },
      {
        src: "/images/projects/lifevuww-04-quests.webp",
        alt: "Halaman Quest Lifevuww menampilkan target berbatas waktu dan Boss Quest Lari 5K lengkap dengan progres HP Boss",
        label: "Quest",
      },
      {
        src: "/images/projects/lifevuww-05-calendar.webp",
        alt: "Halaman Kalender Lifevuww menampilkan agenda kebiasaan harian, timeline jam WIB, serta tombol ekspor berkas kalender",
        label: "Kalender",
      },
      {
        src: "/images/projects/lifevuww-06-shop.webp",
        alt: "Halaman Shop Lifevuww untuk menukar Gold dengan item pemulihan HP, Streak Freeze, dan Relic permanen",
        label: "Shop",
      },
      {
        src: "/images/projects/lifevuww-07-skills.webp",
        alt: "Halaman Skills dan Companion Lifevuww menampilkan grafik radar lima atribut karakter serta rincian progres level",
        label: "Skills",
      },
      {
        src: "/images/projects/lifevuww-08-focus.webp",
        alt: "Modal timer fokus Focus Rift pada Lifevuww dengan pilihan durasi Alpha, Beta, dan Crimson Rift berhadiah EXP serta Gold",
        label: "Focus Rift",
      },
      {
        src: "/images/projects/lifevuww-09-dungeon.webp",
        alt: "Halaman Dungeon mingguan Lifevuww menampilkan Boss Ironhide Crawler, sisa HP, total damage, dan riwayat serangan",
        label: "Dungeon",
      },
    ],
    modalDetails: {
      purpose:
        "Membantu pengguna membangun konsistensi rutinitas harian melalui pendekatan gamifikasi yang langsung memvisualisasikan perkembangan diri.",
      roleSummary:
        "Membangun aplikasi web pelacak kebiasaan berbasis PHP dan MySQL menggunakan AI-assisted development hingga aktif dapat dicoba langsung secara daring.",
      scopeItems: [
        "Membangun pencatatan kebiasaan harian dengan mekanisme gamifikasi berupa level, EXP, dan sistem poin.",
        "Menyimpan dan mengelola data progres pengguna menggunakan database MySQL.",
        "Menampilkan ringkasan konsistensi aktivitas pengguna dalam bentuk grafik interaktif menggunakan Chart.js.",
      ],
    },
  },
  {
    id: "classreserve",
    title: "ClassReserve",
    contextLabel: "Proyek Sistem Reservasi Ruang Kelas (PPL PENS)",
    roleLine: "Product Owner, Tim 3Tech (Scrum/Agile)",
    summary:
      "Sistem reservasi ruang kelas kampus PENS untuk menyusun alur peminjaman ruangan serta rancangan tabel MySQL yang menjaga jadwal pemakaian kelas tidak bentrok.",
    stack: ["Product Owner", "Scrum/Agile", "PHP", "MySQL"],
    liveUrl: null,
    screenshots: [
      {
        src: "/images/projects/classreserve.webp",
        alt: "Halaman utama ClassReserve menampilkan status ketersediaan ruang laboratorium kampus PENS",
        label: "Beranda",
      },
      {
        src: "/images/projects/classreserve-02-rooms.webp",
        alt: "Halaman detail ruangan ClassReserve menampilkan foto, kapasitas, fokus praktikum, dan kepala laboratorium TRI PENS",
        label: "Detail Ruangan",
      },
      {
        src: "/images/projects/classreserve-03-dashboard.webp",
        alt: "Dashboard pengguna ClassReserve menampilkan matriks ketersediaan jadwal penggunaan laboratorium selama tujuh hari",
        label: "Dashboard",
      },
      {
        src: "/images/projects/classreserve-04-pengajuan.webp",
        alt: "Formulir pengajuan peminjaman ruang kelas ClassReserve lengkap dengan pilihan slot SKS 50 menit dan status ketersediaan ruang",
        label: "Pengajuan",
      },
      {
        src: "/images/projects/classreserve-07-history.webp",
        alt: "Halaman riwayat peminjaman mahasiswa pada ClassReserve menampilkan status menunggu, disetujui, ditolak, dan aksi pembatalan",
        label: "Riwayat",
      },
      {
        src: "/images/projects/classreserve-05-admin.webp",
        alt: "Dashboard admin ClassReserve menampilkan ringkasan pengajuan peminjaman serta tombol setujui dan tolak untuk tiap reservasi",
        label: "Panel Admin",
      },
      {
        src: "/images/projects/classreserve-06-jadwal.webp",
        alt: "Halaman kelola jadwal ruangan admin ClassReserve menampilkan matriks slot pemakaian laboratorium selama tujuh hari",
        label: "Kelola Jadwal",
      },
    ],
    modalDetails: {
      purpose:
        "Menyediakan alur peminjaman ruang kelas yang tertata bagi warga kampus dan admin agar pemakaian ruangan tidak saling bertabrakan.",
      roleSummary:
        "Berperan sebagai Product Owner dalam tim 3Tech pada mata kuliah PPL PENS dengan metode Scrum/Agile.",
      scopeItems: [
        "Menyusun daftar kebutuhan sistem dan prioritas fitur bersama tim menggunakan kerangka Scrum/Agile.",
        "Merancang alur peminjaman ruangan mulai dari pengecekan ketersediaan hingga persetujuan jadwal.",
        "Menyusun rancangan tabel database MySQL agar jadwal pemakaian ruang kelas tidak bentrok.",
      ],
    },
  },
];

export const EDUCATION: EducationItem[] = [
  {
    institution: "Politeknik Elektronika Negeri Surabaya",
    period: "2024 - Saat ini",
    program: "D4 Teknologi Rekayasa Internet",
    scoreLabel: "IPK",
    scoreValue: "3.54/4.00",
    logoPath: "/images/schools/pens.webp",
    logoAlt: "Logo resmi Politeknik Elektronika Negeri Surabaya (PENS)",
  },
  {
    institution: "MAN 1 Kota Kediri",
    period: "2021 - 2024",
    program: "Matematika dan Ilmu Pengetahuan Alam",
    scoreLabel: "Nilai",
    scoreValue: "8.8/10",
    logoPath: "/images/schools/man1-kediri.webp",
    logoAlt: "Logo resmi MAN 1 Kota Kediri",
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: "Pemrograman (Dasar)",
    items: [
      { name: "Python", iconSrc: "/images/skills/python.svg" },
      { name: "JavaScript", iconSrc: "/images/skills/javascript.svg" },
      { name: "PHP", iconSrc: "/images/skills/php.svg" },
      { name: "SQL", fallbackIcon: "sql" },
    ],
  },
  {
    title: "Database dan Backend",
    items: [
      { name: "PostgreSQL (Supabase)", iconSrc: "/images/skills/supabase.svg" },
      { name: "MySQL", iconSrc: "/images/skills/mysql.svg" },
      { name: "REST API (Dasar)", fallbackIcon: "api" },
    ],
  },
  {
    title: "IoT dan Sistem Embedded",
    items: [
      { name: "ESP32", iconSrc: "/images/skills/espressif.svg" },
      { name: "Arduino", iconSrc: "/images/skills/arduino.svg" },
      { name: "Sensor Interfacing", fallbackIcon: "sensor" },
    ],
  },
  {
    title: "Tools",
    items: [
      { name: "Git", iconSrc: "/images/skills/git.svg" },
      { name: "GitHub", iconSrc: "/images/skills/github.svg" },
      { name: "Linux (Debian/Ubuntu)", iconSrc: "/images/skills/linux.svg" },
      { name: "Docker (Dasar)", iconSrc: "/images/skills/docker.svg" },
    ],
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    rankDisplay: "Top 10",
    year: "2026",
    title: "Finalis Top 10 Tingkat Nasional, HoloDev HOLOGY 9.0 UB",
    detail:
      "Bidang Software Development, Universitas Brawijaya bersama Tim Scroll Fesnuk melalui Aplikasi PAS.",
    organizer: "Universitas Brawijaya",
    logoPath: "/images/awards/ub.webp",
    logoAlt: "Logo resmi Universitas Brawijaya (UB)",
  },
  {
    rankDisplay: "Top 5",
    year: "2023",
    title: "Finalis Top 5 Tingkat Nasional, Samsung Innovation Campus Batch 4",
    detail: "Bidang Internet of Things (IoT) bersama Tim Mansa Stars.",
    organizer: "Samsung",
    logoPath: "/images/awards/samsung.webp",
    logoAlt: "Logo resmi Samsung",
  },
];

export const ACTIVITIES: ActivityItem[] = [
  {
    period: "Jan 2027",
    category: "Sertifikasi",
    title: "Directing Agents, SpaceXSI - Grok University",
    detail:
      "Badge terverifikasi tentang manajemen konteks, rules dan skills tim, integrasi MCP, serta orkestrasi paralel multi-agent.",
    logoPath: "/images/activities/spacexsi.webp",
    logoAlt: "Logo resmi SpaceXSI - Grok University",
    verifyUrl: "https://grokcredentials.com/98b94e8a-3dd9-41b0-9f2a-df1a9f7d3edb",
    verifyLabel: "Verifikasi Badge",
  },
  {
    period: "Des 2026",
    category: "Sertifikasi",
    title: "Getting Started With Grok Build, SpaceXSI - Grok University",
    detail: "Badge terverifikasi dengan ID kredensial 205653337 (Grok Build Fall 2026).",
    logoPath: "/images/activities/spacexsi.webp",
    logoAlt: "Logo resmi SpaceXSI - Grok University",
    verifyUrl: "https://grokcredentials.com/8611ac91-b668-4f66-b84f-4578f182c71d",
    verifyLabel: "Verifikasi Badge",
  },
  {
    period: "Sep 2026",
    category: "Sertifikasi",
    title: "Build an AI Agent dan Intro to LLM, IBM SkillsBuild",
    detail: "Kredensial digital terverifikasi melalui Credly.",
    logoPath: "/images/activities/ibm.svg",
    logoAlt: "Logo resmi IBM",
    verifyUrl: "https://www.credly.com/go/B8fmoz89",
    verifyLabel: "Verifikasi Credly",
  },
  {
    period: "Jan 2026",
    category: "Pelatihan",
    title: 'Pelatihan "Berinovasi dengan AI" (15 Jam)',
    detail: "Diselenggarakan oleh Yayasan Plan International Indonesia dan Google.org.",
    logoPath: "/images/activities/plan-international.svg",
    logoAlt: "Logo resmi Plan International",
    secondaryLogoPath: "/images/activities/google.svg",
    secondaryLogoAlt: "Logo resmi Google",
  },
  {
    period: "2025",
    category: "Organisasi",
    title: "Panitia Divisi Humas Suksesi HIMA TELKOM PENS",
    detail: "Mengelola komunikasi resmi kegiatan dan menyusun skrip otomasi broadcast informasi.",
    fallbackIcon: "hima",
  },
  {
    period: "2025",
    category: "Organisasi",
    title: "Anggota UKM GameSpace PENS",
    detail: "Mengikuti pelatihan pengembangan logika game 2D menggunakan Construct 3 pada proyek Aetherhalt.",
    fallbackIcon: "game",
  },
];

export const CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: "email",
    label: "Email",
    value: PORTFOLIO_OWNER.email,
    href: `mailto:${PORTFOLIO_OWNER.email}`,
    iconSrc: "/images/contact/gmail.svg",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    value: PORTFOLIO_OWNER.phoneDisplay,
    href: PORTFOLIO_OWNER.whatsappUrl,
    iconSrc: "/images/contact/whatsapp.svg",
  },
  {
    id: "github",
    label: "GitHub",
    value: "github.com/fahmimaulanairsyad",
    href: PORTFOLIO_OWNER.githubUrl,
    iconSrc: "/images/contact/github.svg",
  },
];
