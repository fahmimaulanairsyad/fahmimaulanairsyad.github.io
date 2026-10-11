// Satu sumber data portfolio, isinya ikut CV 1 banding 1.
// Angka tampil hanya yang ada di CV, sisanya label jelas tanpa klaim palsu.

export const links = {
  github: "https://github.com/fahmimaulanairsyad",
  lifevuww: "https://github.com/fahmimaulanairsyad/Lifevuww",
  credly: "https://www.credly.com/go/B8fmoz89",
  email: "fahmimaulanairstyad230705@gmail.com",
  phone: "0858-4292-5376",
  phoneHref: "tel:+6285842925376",
  location: "Kediri, Jawa Timur",
} as const;

export const content = {
  hero: {
    name: "FAHMI MAULANA IRSYAD",
    role: "Mahasiswa D4 Teknologi Rekayasa Internet di PENS",
    // 14 kata, batas 20 kata
    subtext:
      "Mahasiswa PENS yang suka web, database, dan otomasi sistem buat kerja harian jadi gampang.",
    photoAlt: "Foto Fahmi Maulana Irsyad",
  },
  // 21 kata, batas 25 kata
  about:
    "Saya Fahmi, mahasiswa PENS yang fokus di web, database, dan otomasi. Suka bikin sistem kecil yang rapi, cepat, dan gampang dipakai orang.",
  education: [
    {
      school: "Politeknik Elektronika Negeri Surabaya",
      short: "PENS",
      years: "2024 sampai sekarang",
      major: "D4 Teknologi Rekayasa Internet",
      value: "3.60",
      scale: "dari 4.00",
      label: "IPS",
    },
    {
      school: "MAN 1 Kota Kediri",
      short: "MAN 1 Kediri",
      years: "2021 sampai 2024",
      major: "MIPA",
      value: "8.8",
      scale: "dari 10",
      label: "Nilai",
    },
  ],
  skills: [
    {
      title: "Bahasa",
      items: ["Python", "PHP", "JavaScript", "SQL"],
    },
    {
      title: "IoT dan Embedded",
      items: ["ESP32", "Arduino", "Sensor", "Interfacing"],
    },
    {
      title: "Tools",
      items: ["Git", "GitHub", "Linux", "Docker"],
    },
    {
      title: "Backend dan Database",
      items: ["PostgreSQL", "Supabase", "MySQL", "FastAPI", "Flask"],
    },
  ],
  projects: [
    {
      name: "Clipvuww",
      tag: "AI Clipper",
      description:
        "Pipeline otomasi video AI, transkripsi Groq Whisper, routing multi LLM, crop vertikal 9 banding 16, face centering, subtitle FFmpeg.",
      // TODO: isi URL repo Clipvuww kalau sudah publik
      href: null as string | null,
    },
    {
      name: "PAS",
      tag: "Porsi Akurat dan Seimbang",
      description:
        "Backend Engineer tim HoloDev HOLOGY 9.0 UB, skema 7 tabel, RPC agregasi, forecast ML plus cache BMKG buat UMKM.",
      // TODO: isi URL repo PAS kalau sudah publik
      href: null as string | null,
    },
    {
      name: "Lifevuww",
      tag: "Habit tracker RPG",
      description:
        "Habit tracker web gamifikasi RPG, Leveling EXP HP Penalty Reward, MySQL 8 tabel PDO CSRF, Chart.js.",
      href: links.lifevuww,
    },
    {
      name: "ClassReserve",
      tag: "Product Owner",
      description:
        "Product Owner tim 3Tech PPL PENS Scrum Agile, alur pinjam ruang plus MySQL cegah bentrok jadwal.",
      // TODO: isi URL repo ClassReserve kalau sudah publik
      href: null as string | null,
    },
  ],
  achievements: [
    {
      value: "Top 5",
      label: "Finalis Nasional SIC Batch 4 IoT 2023, tim Mansa Stars",
    },
    {
      value: "Top 10",
      label: "Finalis Nasional HoloDev HOLOGY 9.0 Software Development UB 2026, tim Scroll Fesnuk",
    },
  ],
  orgs: [
    {
      name: "Panitia Humas Suksesi HIMA TELKOM PENS 2025",
      detail: "Bikin skrip broadcast buat info acara",
    },
    {
      name: "Anggota UKM GameSpace PENS 2025",
      detail: "Construct 3, proyek Aetherhalt",
    },
  ],
  certs: [
    {
      name: "Berinovasi dengan AI",
      issuer: "Plan International dan Google.org",
      date: "Januari 2026",
      detail: "Pelatihan 15 jam",
      href: null as string | null,
    },
    {
      name: "Build AI Agent dan Intro LLM",
      issuer: "IBM SkillsBuild",
      date: "September 2026",
      detail: "Verifikasi di Credly",
      href: links.credly,
    },
  ],
  contact: {
    heading: "Yuk ngobrol",
    text: "Buat magang, lomba, atau proyek seru, kabari saya lewat email atau telepon.",
  },
} as const;

export type Content = typeof content;
