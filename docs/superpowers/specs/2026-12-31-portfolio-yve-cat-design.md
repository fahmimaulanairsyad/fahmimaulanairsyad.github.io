# Desain Portofolio Pribadi Fahmi Maulana Irsyad (Tema Yve 60-30-10 & Maskot Kucing Hitam 2D)

- **Tanggal:** 2026-12-31
- **Status:** Disetujui pemilik (2026-12-31)
- **Repositori Target:** `C:\Users\Pongo\portfolio` (branch `dev`, menjaga riwayat commit 11 Oktober 2026 tetap utuh di Git)
- **Target Deploy:** Root domain `/` (Vercel `*.vercel.app` atau `fahmimaulanairsyad.github.io`, tanpa `basePath`)
- **Ukuran Pekerjaan:** Proyek penuh (rebuild menyeluruh)

---

## 1. Design Read dan Dial

**Design Read:** Portofolio pribadi developer mahasiswa D4 Teknologi Rekayasa Internet PENS untuk HRD magang, HRD kerja, dan publik; menggunakan gaya editorial gelap modern terinspirasi palet hero Yve (60-30-10: hitam pekat, putih bersih, aksen Ungu Kristal flat) dipadukan dengan maskot 2D Kucing Hitam interaktif, tipografi tegas, dan tampilan minimalis bebas pola AI slop.

**Dials:**
- `DESIGN_VARIANCE`: **7** (layout variatif dan asimetris terstruktur, tanpa membungkus semua konten dalam kartu seragam)
- `MOTION_INTENSITY`: **6** (eye-tracking kursor 60fps pada maskot 2D, modal spring, micro-interaction tombol, kucing mengintip berbasis scroll; nol section fade-on-scroll)
- `VISUAL_DENSITY`: **4** (ruang bernapas lega, kontras hirarki tinggi, cepat dipindai dalam 15 detik)

---

## 2. Maksud, Audiens, dan Kriteria Sukses

- **Audiens utama (3-12 bulan ke depan):** HRD magang (KP), HRD kerja level junior, dan audiens publik.
- **Target kesan 15 detik pertama:** Pengunjung langsung menilai kualitas desainnya ("webnya sangat bagus") dari ketegasan tipografi, harmoni warna 60-30-10, maskot Kucing Hitam yang langsung hidup mengikuti kursor, dan bukti visual aplikasi nyata.
- **Prinsip isi dan kejujuran (Anti-Overestimate):** Seluruh copy memakai **Bahasa Indonesia saja**, sederhana, lugas, dan **sinkron ketat 1:1** dengan [CV_Fahmi_Revisi_DNet_1Halaman.md](file:///C:/Kuliah/KP/CV_Fahmi_Revisi_DNet_1Halaman.md) (17 Desember 2026). CV adalah sumber kebenaran tertinggi untuk teks, nama proyek, dan daftar teknologi: tidak mencantumkan istilah jebakan wawancara maupun teknologi/kompetisi yang tidak ada di CV (`PDO`, `CSRF`, `normalisasi 8 tabel`, `SQL RPC`, `FastAPI`, `Flask`, `Next.js`, `Techcomfest 2027`) dan tidak menambahkan metrik atau klaim rekayasa.

---

## 3. Goals, Non-Goals, dan Anti-Goals

### Goals
- Menampilkan seluruh identitas dan riwayat nyata dari CV terbaru: hero, 4 proyek utama, pendidikan, 4 kelompok keterampilan teknis, 2 prestasi nasional, 2 organisasi, 2 sertifikasi, foto diri asli, tombol unduh CV PDF asli, dan kontak langsung.
- Menggunakan **screenshot tampilan nyata** dari keempat aplikasi lokal Fahmi (`PAS Web`, `Clipvuww AI`, `Lifevuww`, `ClassReserve`), tanpa gambar stok palsu atau UI mockup rekaan.
- Menyediakan **pop-up/modal detail proyek** untuk setiap proyek tanpa harus berpindah halaman.
- Membangun **maskot 2D Kucing Hitam orisinal** (100% aman dari hak cipta, bukan fan art Yve/Moonton) dengan pupil mata yang melacak posisi kursor di desktop dan bereaksi saat diklik/tap di desktop maupun mobile.
- Menerapkan stack animasi wajib (**GSAP + ScrollTrigger**, **Motion (`motion/react`)**, **Lenis**) yang hanya menganimasikan `transform` dan `opacity`, menghormati `prefers-reduced-motion`, dan lulus kontras WCAG AA di setiap kombinasi teks/tombol.
- Menghasilkan build static export (`out/`) dari Next.js yang siap di-deploy ke Vercel atau GitHub Pages tanpa backend.

### Non-Goals
- Tanpa form kirim pesan (cukup tautan langsung Email + Salin Email, WhatsApp, dan GitHub).
- Tanpa halaman studi kasus terpisah (semua detail proyek berada di modal pada 1 halaman utama).
- Tanpa proyek Peta Satelit 3D Lumpur Lapindo (diputuskan pemilik untuk tidak dimasukkan).
- Tanpa toggle bahasa Inggris (Bahasa Indonesia saja).
- Tanpa tautan repo/demo eksternal untuk proyek selain **Lifevuww** (hanya Lifevuww yang memiliki tautan live `https://lifevuww.42web.io/?i=1`; tiga proyek lainnya belum memiliki tautan publik).
- Tanpa blog, CMS, atau database backend untuk portofolio.

### Anti-Goals (Gagal Walau Teknis Jalan)
Wajib **0 pelanggaran** pada seluruh 20 tanda AI slop berikut:
1. Panah pada setiap tombol (seluruh tombol aksi tidak memakai ikon panah dekoratif).
2. Titik kecil pemisah antar kata (`·`, `•`, `●`).
3. Penggunaan eyebrow label berlebihan (0 eyebrow label di seluruh halaman; judul H1/H2 berdiri tegas langsung).
4. Latar belakang warna krem.
5. Satu kata miring (*italic*) di dalam headline.
6. Ikon sparkle (`✨`).
7. Membungkus semua bagian dalam kartu kotak yang sama.
8. Kata `quiet`.
9. Penomoran section (`01`, `02`, `03`).
10. Titik hijau berkedip (*pulsing green dot*).
11. Efek glow blur di belakang hero atau elemen lain.
12. Font `Instrument Serif`.
13. Garis aksen berwarna di tepi kiri blok (`border-left` berwarna).
14. Tiga kartu ikon sejajar dalam satu baris.
15. Pill/badge di atas headline utama.
16. Kata `real`.
17. Statistik buatan atau angka yang tidak ada di CV.
18. Kalimat pendek dua kata bergaya slogan AI.
19. Section yang memudar masuk (*fade-in on scroll*) saat halaman di-scroll.
20. Efek dithering atau noise-grain sintetis.

Anti-goal tambahan:
- Nol tanda em dash (`U+2014`) di seluruh teks tampil, komentar dokumentasi, maupun metadata.
- Tidak mengganti kursor sistem bawaan pengguna.
- Tidak memakai `border-radius` yang identik pada wadah luar dan elemen bersarang di dalamnya (wajib radius konsentris: `inner = max(outer - border - padding, outer / 2)`).
- Memperbaiki typo email yang sempat ada di repo lama (`irstyad` -> wajib `fahmimaulanairsyad230705@gmail.com`).

---

## 4. Pendekatan Teknis (Approaches)

Tiga pendekatan dipertimbangkan sebelum penulisan spesifikasi ini:

1. **Rebuild bersih dengan Next.js + Tailwind v4 di `C:\Users\Pongo\portfolio` (Static Export di Root `/`) *(Dipilih pemilik)***
   - Merombak bersih komponen versi 11 Oktober 2026 dalam commit baru (riwayat lama tetap tersimpan aman di Git), memanfaatkan Next.js 16, React 19, Tailwind v4, dan Motion yang sudah terpasang, menambah GSAP dan Lenis, menyimpan seluruh isi CV pada satu sumber data (`data/portfolio.ts`), serta mengaktifkan `output: 'export'` dan `images: { unoptimized: true }` di `next.config.mjs` tanpa `basePath` (deploy di root `/`, Vercel atau `fahmimaulanairsyad.github.io`).
   - *Keputusan teknis (usulan builder):* Konfigurasi `metadataBase` pada `app/layout.tsx` menggunakan `new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://fahmimaulanairsyad.github.io')` agar Open Graph `og:image` (`/images/og-share.jpg`) selalu menghasilkan URL absolut yang valid saat link dibagikan ke WhatsApp/LinkedIn dan mudah diganti lewat satu environment variable saat deploy ke Vercel.
   - *Alasan dipilih:* Paling rapi untuk dirawat jangka panjang, bundle animasi/modal lokal tanpa ketergantungan CDN, HTML ter-prerender penuh untuk preview link HRD, dan tidak menambah folder portofolio duplikat.
   - *Trade-off:* Membutuhkan langkah `npm run build` saat update dan ukuran folder lokal lebih besar karena `node_modules`.
2. **Vite + React + Tailwind di folder baru** *(Tidak dipilih)*
   - Dev/build ringan dan menjaga folder repo lama tidak tersentuh, tetapi menambah folder portofolio ketiga di mesin dan rendering murni CSR kurang optimal untuk pratinjau link awal.
3. **HTML, CSS, dan Vanilla JavaScript statis di folder baru** *(Tidak dipilih)*
   - Tanpa langkah build dan super kecil, tetapi pengelolaan modal interaktif, galeri screenshot, dan pembaruan konten di masa depan jauh lebih rawan berantakan.

---

## 5. Sistem Visual: Palet Yve 60-30-10 dan Tipografi

### Warna (Override Eksplisit Pemilik)
Sesuai preferensi eksplisit pemilik yang mengacu pada palet hero Yve dengan aturan 60-30-10 (mengesampingkan aturan default anti-ungu pada skill frontend):
- **60% Dominan (Gelap):**
  - Background halaman: `#0B0A0F`
  - Permukaan sekunder: `#13121A`
  - Permukaan terangkat / modal / skeleton: `#1B1926`
  - Garis batas halus: `rgba(244, 243, 247, 0.12)` (hover: `rgba(244, 243, 247, 0.24)`)
- **30% Sekunder (Putih Bersih):**
  - Teks utama, H1, H2, subjudul proyek: `#F4F3F7` (kontras ~17.5:1 di atas `#0B0A0F`)
  - Teks deskripsi / sekunder: `#A9A5B8` (kontras ~7.8:1 di atas `#0B0A0F`, lulus WCAG AAA)
- **10% Tersier (Aksen Tunggal - Ungu Kristal):**
  - Warna aksen utama: `#B469FF` (hover tombol: `#C58AFF`)
  - Teks di atas tombol `#B469FF`: `#0B0A0F` (kontras ~7.0:1, lulus WCAG AAA)
  - **Aturan ketat:** Aksen Ungu Kristal selalu datar (*flat*) dan tajam. Dilarang memakai drop shadow bercahaya ungu, blur orb, atau gradasi ungu-biru.

### Tipografi (Self-Hosted lewat `next/font/google`)
Dirancang untuk mengatasi kelemahan draf sebelumnya (H1 terlalu tipis dan subjudul proyek kurang menonjol dibanding deskripsi):
- **Heading & Subjudul Proyek:** `Bricolage Grotesque` (weight `700` dan `800`).
  - H1 Hero: `clamp(2.6rem, 5.2vw, 4.4rem)`, weight `800`, `line-height: 1.04`, `letter-spacing: -0.03em`, warna `#F4F3F7`.
  - H2 Section: `clamp(1.85rem, 3vw, 2.5rem)`, weight `800`, `line-height: 1.12`, `letter-spacing: -0.025em`.
  - Subjudul Proyek (H3): `clamp(1.45rem, 2.2vw, 1.9rem)`, weight `700`, `line-height: 1.18`, warna `#F4F3F7` (kontras ukuran dan ketebalan jauh lebih kuat dibanding deskripsi `16px` warna `#A9A5B8` di bawahnya).
- **Teks Isi & UI:** `Plus Jakarta Sans` (weight `400`, `500`, `600`), ukuran paragraf minimal `16px`, `line-height: 1.65`.
- **Metadata Teknis (tahun, IPK, label stack singkat):** `JetBrains Mono` (weight `500`), `13px-14px`.

### Radius Konsentris
- Panel/modal besar (`padding: 20px`, `border: 1px`): radius luar `16px`, radius bingkai screenshot/elemen di dalamnya `8px` (`max(16 - 1 - 20, 8) = 8px`).
- Bingkai screenshot proyek langsung (tanpa kotak pembungkus berlapis): radius `12px`, border tipis `1px solid rgba(244, 243, 247, 0.14)`.
- Tombol: radius `10px` seragam di seluruh halaman.

---

## 6. Spesifikasi Maskot 2D Orisinal: Kucing Hitam

Komponen: `components/BlackCatMascot.tsx` (client component SVG murni 2D, 100% orisinal bebas hak cipta).

- **Bentuk visual:** Siluet kepala dan badan ringkas kucing hitam (`#171522`) dengan garis kontur tajam putih (`#F4F3F7`), aksen segitiga telinga dalam dan hidung Ungu Kristal (`#B469FF`), sepasang sklera mata putih ekspresif, serta pupil vertikal gelap (`#0B0A0F`) dengan pantulan titik kecil Ungu Kristal.
- **Pelacakan kursor (Eye Tracking):**
  - Listener `window.addEventListener('pointermove', ..., { passive: true })` membaca posisi kursor dan menggerakkan grup SVG `<g>` pupil langsung lewat `el.style.transform = translate(tx, ty)` di dalam `requestAnimationFrame` (tanpa memicu re-render React).
  - Jarak pergerakan pupil dibatasi di dalam elips sklera agar mata tidak pernah keluar jalur.
- **Interaksi sentuh / klik (desktop dan mobile):**
  - Saat maskot diklik atau di-tap, telinga kucing berkedut ringan dan kelopak mata berkedip singkat menggunakan spring `motion/react`.
  - Elemen diberi `aria-label` jelas (atau `aria-hidden` pada varian dekoratif di kontak) dan tidak menghalangi tombol utama.
- **Reduced Motion:** Bila `prefers-reduced-motion: reduce` aktif, pelacakan kursor dan gerakan scroll peek otomatis dimatikan sehingga pupil tenang di tengah.
- **Dua penempatan terkunci:**
  1. **Hero (`variant="full"`):** Tampil penuh di stage kanan hero bersama foto diri Fahmi (tata letak berimbang, tidak saling menimpa wajah foto), langsung terlihat dalam 15 detik pertama.
  2. **Kontak (`variant="peek"`):** Varian kepala dan cakar kecil yang mengintip muncul di atas garis pembatas section `#kontak`, digerakkan halus secara vertikal (`translateY`) oleh GSAP ScrollTrigger saat pengguna mendekati bagian kontak.

---

## 7. Struktur Halaman dan Peta Konten (1 Halaman + Modal)

Semua section berdiri langsung di `<main>` pada `opacity: 1` (tanpa fade-on-scroll), lebar konten konsisten (`max-w-[1160px] mx-auto px-5 sm:px-8`), tepi kiri dan kanan sejajar, dan tanpa penomoran section.

### 7.1 Navigasi (`components/Navbar.tsx`)
- Satu baris, tinggi `64px`, sticky dengan latar `#0B0A0F/92` dan garis bawah tipis `1px`.
- Kiri: ikon kepala Kucing Hitam mini + teks `Fahmi Irsyad` (link ke `#beranda`).
- Tengah/kanan desktop: 4 tautan anchor (`Proyek`, `Profil`, `Prestasi`, `Kontak`) dan 1 tombol sekunder (`Unduh CV` -> `/cv/CV-Fahmi-Maulana-Irsyad.pdf`).
- Mobile (`< 768px`): tombol menu minimal `44x44px` (`aria-expanded`, `aria-controls`) membuka panel tautan vertikal dengan tinggi tiap tombol minimal `44px`.
- Skip link `Lewati ke konten utama` di awal `<body>` yang muncul jelas saat fokus keyboard `Tab`.

### 7.2 Section Hero (`#beranda`)
- Mengisi layar pertama desktop (`min-h-[calc(100svh-64px)]`) tanpa section berikutnya menyembul mengganggu.
- Split asimetris 12 kolom:
  - **Kolom kiri (7 kolom):**
    - H1 tegas (Bricolage Grotesque 800, tanpa kata miring, tanpa pill di atasnya): **"Mengembangkan web, database, dan otomasi sistem."**
    - Fakta konkret singkat tepat di bawah H1: Fahmi Maulana Irsyad, mahasiswa D4 Teknologi Rekayasa Internet PENS Surabaya (IPK 3.54/4.00) dan Finalis Top 10 Nasional HoloDev HOLOGY 9.0 UB.
    - Paragraf ringkas (selaras ringkasan CV): berfokus pada pengembangan web, integrasi database, otomasi sistem, pengalaman Product Owner, serta pemanfaatan AI Agent workflows secara terarah.
    - 2 tombol aksi tanpa panah: tombol primer Ungu Kristal **`Lihat Proyek`** (scroll ke `#proyek`) dan tombol sekunder **`Unduh CV`** (buka/unduh PDF CV 1 halaman).
  - **Kolom kanan (5 kolom):**
    - Komposisi bersih memadukan **foto diri asli Fahmi berkemeja DTE PENS** (dari foto yang diunggah pemilik `585x1040`, di-crop proporsional rasio 4:5 dari bahu/dada ke atas, latar belakang dinding dihapus/diganti warna studio gelap `#13121A` agar menyatu mulus dengan tema Yve 60-30-10, tanpa caption di bawah gambar) dan **maskot Kucing Hitam 2D interaktif** (`variant="full"`) di dudukan khusus samping/sudut bawah bingkai sehingga wajah Fahmi tetap utuh dan tidak tertutup, sekaligus maskot langsung menjadi pusat perhatian interaktif.

### 7.3 Section Proyek Pilihan (`#proyek`)
- Judul H2 tegas: **"Proyek Pilihan"** disertai satu kalimat pengantar singkat.
- **Tata letak editorial bergantian (bukan grid kartu seragam):** 4 proyek disusun vertikal dengan pemisah garis tipis `1px` dan ruang bernapas lega. Di desktop, posisi bingkai screenshot dan blok teks bergantian (kiri-kanan / kanan-kiri, dengan variasi proporsi kolom 7:5 dan 6:6 agar tidak terasa repetitif), sementara di mobile bertumpuk rapi (gambar dulu, lalu teks).
- Setiap item proyek berisi:
  - Bingkai screenshot asli aplikasi (`aspect-[16/10]`, `object-cover object-top`, skeleton `#1B1926` saat belum selesai muat, zoom halus `1.02` saat hover, tanpa caption di bawah gambar).
  - Judul proyek **H3 tebal besar putih** + sub-peran/tahun dalam monospace singkat.
  - Deskripsi 2-3 kalimat jujur anti-overestimate sesuai CV.
  - Baris teknologi inti (teks monospace dipisah koma atau spasi bersih, tanpa titik dekoratif `·`).
  - Tombol **`Lihat Detail`** (membuka modal) dan khusus **Lifevuww** ditambah tautan eksternal **`Buka Aplikasi`** ke `https://lifevuww.42web.io/?i=1` (`target="_blank" rel="noopener noreferrer"`).
- **Daftar 4 proyek terkunci (sinkron ketat 1:1 dengan CV 17 Desember 2026):**
  1. **Aplikasi PAS (Porsi Akurat dan Seimbang)** - Backend dan Pengelolaan Data, Tim Kompetisi HoloDev HOLOGY 9.0 UB. Membantu bagian backend dan pengelolaan data pada tim kompetisi IT nasional, menyusun tabel database Supabase, serta mengintegrasikan API cuaca BMKG dan endpoint prediksi tim bagi UMKM. Stack (ketat sesuai CV): `Supabase`, `PostgreSQL`, `REST API`. *(Visual memakai screenshot asli antarmuka aplikasi PAS).*
  2. **Clipvuww AI** - Otomasi Pemrosesan Video Berbasis AI. Membangun alur otomasi pengolahan video panjang menjadi klip pendek 9:16 dan subtitle otomatis memakai integrasi Groq Whisper API, LLM, dan FFmpeg berbasis *AI-assisted development*, diuji dan dioperasikan mandiri hingga memproduksi ratusan video siap pakai. Stack: `Python`, `Groq Whisper API`, `LLM`, `FFmpeg`.
  3. **Lifevuww** - Web Pelacak Kebiasaan (Habit Tracker). Aplikasi web pelacak rutinitas berbasis PHP dan MySQL dengan fitur gamifikasi level, EXP, sistem poin, serta ringkasan konsistensi aktivitas berbentuk grafik interaktif Chart.js. Link live: `https://lifevuww.42web.io/?i=1`. Stack: `PHP`, `MySQL`, `JavaScript`, `Chart.js`.
  4. **ClassReserve** - Sistem Reservasi Ruang Kelas (PPL PENS), Product Owner. Memimpin kebutuhan sistem dalam tim 3Tech dengan metode Scrum/Agile, menyusun alur peminjaman ruangan, dan merancang tabel MySQL agar jadwal kelas tidak bentrok. Stack: `Product Owner`, `Scrum/Agile`, `PHP`, `MySQL`.

### 7.4 Pop-up / Modal Detail Proyek (`components/ProjectModal.tsx`)
- Dibuka saat klik tombol `Lihat Detail` atau klik bingkai gambar proyek.
- Animasi spring halus dengan `motion/react` (`AnimatePresence`, `scale` dan `opacity`, `duration` cepat, langsung statis saat `prefers-reduced-motion`).
- Aksesibilitas lengkap: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, fokus masuk otomatis ke tombol tutup, tutup via `Escape` atau klik area luar, scroll halaman utama dikunci sementara.
- Isi modal (radius luar `16px`, bingkai gambar dalam `8px` konsentris):
  - Galeri screenshot asli proyek (switcher thumbnail otomatis tampil **hanya** bila proyek memiliki lebih dari 1 screenshot asli, sehingga tidak pernah menampilkan kontrol kosong).
  - Judul H3 besar, peran, dan konteks (kompetisi / mandiri / kuliah).
  - 3 blok informasi ringkas yang ditulis **murni menguraikan fakta dari CV tanpa menambah klaim teknis di luar CV**: **Tujuan Aplikasi**, **Peran Saya**, dan **Lingkup yang Dikerjakan**.
  - Daftar teknologi inti ketat sesuai CV (tanpa istilah jebakan wawancara).
  - Tautan eksternal hanya muncul untuk **Lifevuww** (`Buka Aplikasi`).

### 7.5 Section Profil, Pendidikan, dan Keterampilan (`#profil`)
- Judul H2: **"Latar Belakang dan Keterampilan"**.
- Tata letak 2 kolom editorial (tanpa kartu kotak berulang):
  - **Kolom kiri (Pendidikan):** daftar terstruktur dengan garis bawah tipis:
    - **Politeknik Elektronika Negeri Surabaya (PENS)**, `2024 - Saat ini`, D4 Teknologi Rekayasa Internet, **IPK 3.54 / 4.00**.
    - **MAN 1 Kota Kediri**, `2021 - 2024`, Matematika dan Ilmu Pengetahuan Alam, **Nilai 8.8 / 10**.
  - **Kolom kanan (Keterampilan Teknis):** grid `2x2` rapi (4 kelompok, nol sel kosong, bukan 3 kartu ikon sejajar) dengan judul kelompok tebal putih dan daftar item persis CV:
    - **Pemrograman (Dasar):** Python, JavaScript, PHP, SQL
    - **Database dan Backend:** PostgreSQL (Supabase), MySQL, REST API (Dasar)
    - **IoT dan Sistem Embedded:** ESP32, Arduino, Sensor Interfacing
    - **Tools:** Git, GitHub, Linux (Debian/Ubuntu), Docker (Dasar)

### 7.6 Section Prestasi, Organisasi, dan Sertifikasi (`#prestasi`)
- Judul H2: **"Prestasi, Organisasi, dan Sertifikasi"**.
- Terbagi menjadi dua pola visual berbeda agar tidak monoton:
  - **Blok atas (Prestasi Nasional - 2 kolom seimbang):** angka capaian besar tegas Ungu Kristal (`Top 10` dan `Top 5`) dipadukan judul putih bold dan rincian singkat:
    - **Top 10 Nasional** - Finalis HoloDev HOLOGY 9.0 Bidang Software Development, Universitas Brawijaya (2026), Aplikasi PAS, Tim Scroll Fesnuk.
    - **Top 5 Nasional** - Finalis Samsung Innovation Campus (SIC) Batch 4 Bidang IoT (2023), Tim Mansa Stars.
  - **Blok bawah (Organisasi dan Sertifikasi - daftar baris tipis horizontal tanpa kartu):**
    - **Panitia Divisi Humas Suksesi HIMA TELKOM PENS (2025):** mengelola komunikasi resmi dan skrip otomasi broadcast.
    - **Anggota UKM GameSpace PENS (2025):** pelatihan pengembangan logika game 2D memakai Construct 3 (*Aetherhalt*).
    - **Pelatihan "Berinovasi dengan AI" (15 Jam), Plan International Indonesia & Google.org (Januari 2026).**
    - **Build an AI Agent & Intro to LLM, IBM SkillsBuild (September 2026):** dilengkapi tautan langsung **`Verifikasi Credly`** (`https://www.credly.com/go/B8fmoz89`).

### 7.7 Section Kontak dan Footer (`#kontak`)
- Tepat di atas garis pembatas section `#kontak`, **Kucing Hitam varian mengintip (`variant="peek"`)** naik perlahan saat pengguna scroll mendekati area kontak (GSAP ScrollTrigger `translateY`).
- Judul H2: **"Mari Terhubung"**, diikuti satu kalimat ajakan langsung untuk kesempatan magang, kerja, atau kolaborasi proyek dari Surabaya.
- **Tanpa form kirim pesan.** Menampilkan 4 aksi nyata dengan target sentuh lega (`>= 44px`):
  - **Email:** `fahmimaulanairsyad230705@gmail.com` (`mailto:fahmimaulanairsyad230705@gmail.com`) + tombol **`Salin Email`** dengan Optimistic UI (langsung mengubah teks menjadi `Email Tersalin` selama 2 detik, atau tampilkan pesan gagal bila izin clipboard diblokir).
  - **WhatsApp:** `0858-4292-5376` (`https://wa.me/6285842925376`).
  - **GitHub:** `github.com/fahmimaulanairsyad` (`https://github.com/fahmimaulanairsyad`).
  - **CV 1 Halaman:** tombol **`Unduh CV PDF`** (`/cv/CV-Fahmi-Maulana-Irsyad.pdf`).
- Footer 1 baris bersih: `Fahmi Maulana Irsyad` dan `Surabaya, Jawa Timur`.

---

## 8. Sumber Aset Nyata dan Strategi Penangkapan Screenshot

Seluruh gambar dan dokumen disimpan lokal di `C:\Users\Pongo\portfolio\public\` (format WebP terkompresi untuk foto/screenshot agar ukuran ringan dan LCP cepat):

| Aset Output (`public/`) | Sumber Nyata di Lokal | Cara Ekstraksi / Capture |
|---|---|---|
| `cv/CV-Fahmi-Maulana-Irsyad.pdf` | `C:\Kuliah\KP\CV_Fahmi_Revisi_DNet_1Halaman.pdf` | Salin langsung tanpa ubah isi |
| `images/fahmi-portrait.webp` | `C:\Users\Pongo\.gemini\antigravity\brain\aea44249-a081-4e49-a8e5-9755f0b5dd4d\.user_uploaded\media_1798650958655_22afd9e3.jpg` (`585x1040`) | Crop rasio 4:5 (fokus wajah dan kemeja DTE PENS), hapus latar belakang dinding dan ganti ke gelap solid `#13121A` |
| `images/projects/pas-web.webp` *(opsional `pas-web-2.webp`)* | `C:\Kuliah\Techcomfest 2027\pas-web` | Jalankan lokal sementara dan tangkap halaman `/demo` (Warung Bu Sari) pada viewport `1280x800` |
| `images/projects/clipvuww.webp` | `C:\Clipvuww AI\clipper\web_app.py` (Console UI tema gelap) | Jalankan UI Console lokal sementara pada `1280x800`. **Wajib menghindari** `reel/clipvuww-reel.html` (memuat statistik sintetis yang melanggar Anti-Goal #17) dan **menghindari** tab Library (berisi potongan video kreator pihak ketiga) |
| `images/projects/lifevuww.webp` *(opsional `lifevuww-2.webp`)* | `C:\xampp\htdocs\Lifevuww` (atau `https://lifevuww.42web.io/?i=1`) | Tangkap tampilan asli dashboard RPG & grafik Chart.js (menggunakan data contoh kebiasaan di instance lokal jika database lokal kosong, bukan sekadar form login) pada `1280x800` |
| `images/projects/classreserve.webp` *(opsional `classreserve-2.webp`)* | `C:\Kuliah\GAMESPACE\8\ClassReserve103\ClassReserve` | Tangkap tampilan asli jadwal/pengajuan reservasi ruang dari template PHP/CSS proyek dengan data ruang contoh berbasis `classreserve.sql` (bukan sekadar halaman login kosong) pada `1280x800` |
| `images/og-share.jpg` | Tangkapan layar hero portofolio final | Diambil setelah halaman selesai untuk Open Graph preview saat link dibagikan ke HRD |

**Keputusan builder terkait aset screenshot (dicatat agar pemilik bisa meninjau):**
- Tiap proyek minimal memiliki **1 screenshot utama** yang tajam dan boleh sampai **2 screenshot** jika ada tampilan fitur tambahan yang layak (switcher galeri modal hanya muncul saat jumlah screenshot > 1).
- Untuk **Clipvuww AI**, hanya memakai antarmuka Console gelap `web_app.py` agar bebas dari statistik buatan (`clipvuww-reel.html`) dan bebas video kreator pihak ketiga.
- Untuk **Lifevuww** dan **ClassReserve**, menampilkan tampilan dashboard/jadwal asli (dengan data contoh kebiasaan/ruangan di instance lokal) supaya HRD melihat inti aplikasinya, tanpa menambahkan klaim statistik pengguna pada teks portofolio.

---

## 9. Stack Motion, Interaksi, dan Performa

- **Lenis (`lenis`):** Smooth wheel scroll halus di desktop yang disinkronkan ke ticker GSAP, otomatis tidak dijalankan bila `prefers-reduced-motion: reduce`.
- **GSAP + ScrollTrigger (`gsap`):**
  1. Reading progress hairline Ungu Kristal (`2px`) di tepi atas layar memakai `scaleX` (transform only).
  2. Kucing Hitam varian `peek` naik dari balik batas section `#kontak` memakai `translateY` scrubbed (transform only).
  3. Entrance hero satu kali saat load (`transform`/`opacity`), langsung statis pada `prefers-reduced-motion`.
  4. **Dilarang keras** menggunakan ScrollTrigger untuk fade-in section atau kartu.
- **Motion (`motion/react`):**
  1. Modal detail proyek (`AnimatePresence`, spring ringan).
  2. Micro-interaction semua tombol interaktif: hover feedback tegas, active press `scale: 0.975`, focus ring Ungu Kristal (`2px` offset `2px`).
  3. Reaksi klik/tap maskot Kucing Hitam (kedip mata dan gerak telinga).
- **Async Feedback dan Optimistic UI (Steal These 4):**
  - Proses `< 1 detik` (scroll anchor, buka modal lokal): tanpa spinner berkedip.
  - Pemuatan screenshot proyek dan modal: skeleton `#1B1926` sesuai rasio bingkai gambar asli, hilang begitu `onLoad` selesai.
  - Interaksi ringan `Salin Email`: update state UI langsung (optimistic), rollback dengan pesan error jelas jika clipboard gagal.

---

## 10. Rencana Verifikasi

Sebelum proyek dinyatakan selesai:
1. Build static export bersih (`npm run build`) menghasilkan folder `out/` tanpa error TypeScript atau Next.js.
2. Audit otomatis 20 tanda AI slop + verifikasi 0 em dash (`U+2014`) + verifikasi email benar (`fahmimaulanairsyad230705@gmail.com`).
3. Uji visual dan layout nyata di browser headless/live pada 5 ukuran layar (`1440x900`, `1024x768`, `768x1024`, `390x844`, `320x568`): nol horizontal overflow, nol elemen bertabrakan, semua tombol sentuh mobile minimal `44px`, semua gambar ter-render (`naturalWidth > 0`).
4. Uji fungsional: tracking mata Kucing Hitam, reaksi klik kucing, buka/tutup modal tiap 4 proyek (termasuk tombol `Escape`), klik tautan live Lifevuww dan Credly, klik `Salin Email`, dan unduh file PDF CV.
5. Uji performa dan aksesibilitas: kontras teks WCAG AA, fokus keyboard `Tab` dan skip link, `prefers-reduced-motion`, dan bebas console error.

---

## 11. Bagian yang Diserahkan ke Builder

- Detail koordinat path SVG Kucing Hitam 2D agar siluetnya proporsional, ekspresif, dan tajam pada varian `full`, `peek`, dan ikon navbar mini.
- Pemilihan angka spacing mikro, kelas Tailwind v4, dan pembagian file komponen internal di `components/` dan `data/portfolio.ts`.
- Pengaturan rasio kompresi WebP untuk setiap screenshot agar tajam di layar Retina namun ringan dimuat.
- Penghapusan/pembersihan komponen lama versi 11 Oktober 2026 (`Starfield.tsx`, `CursorPlayground.tsx`, `JellyButton.tsx`, `Marquee.tsx`, `Reveal.tsx`, dll.) dalam commit baru agar codebase bersih.
