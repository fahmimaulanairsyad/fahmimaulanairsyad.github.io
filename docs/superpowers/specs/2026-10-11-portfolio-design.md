# Desain Portofolio Pribadi Fahmi - Eksperimental Interaktif

Tanggal: 2026-10-11
Status: draft, menunggu approval pemilik sebelum dibangun
Lokasi rencana proyek: C:\Users\Pongo\portfolio

## Design Read

Reading this as: portfolio developer pribadi buat recruiter dan juri lomba, dengan bahasa eksperimental playful agency, leaning toward Next.js plus Tailwind v4 plus Motion.

Dials: DESIGN_VARIANCE 9, MOTION_INTENSITY 9, VISUAL_DENSITY 3.
Artinya layout berani asimetris, gerak sinematik dan fisika ringan, ruang lega galeri.

## Maksud dan alasan

Tujuan: satu halaman portofolio yang isinya 1 banding 1 dengan CV, tapi rasanya hidup dan sangat interaktif sesuai permintaan pemilik. Pengunjung langsung paham siapa Fahmi, apa skillnya, bukti proyeknya apa, prestasi apa, dan cara menghubunginya, tanpa baca dokumen panjang.

Kenapa eksperimental: pemilik mau tiap scroll ada gerakan, elemen bereaksi ke kursor (ada yang mengikuti, ada yang menghindar), tombol membesar kenyal seperti jelly saat hover dan ada animasi saat klik. Jadi portofolio ini sekaligus demo skill frontend, bukan cuma daftar riwayat.

Tebakan saya (ditandai jelas): audiens utama recruiter magang atau kerja junior plus juri kompetisi. Kalau salah, koreksi sebelum bangun.

## Goals, non-goals, anti-goals

Goals:
- Semua isi CV tampil: hero identitas, pendidikan, 4 kelompok skill, 4 proyek, 2 prestasi, 2 organisasi, 2 sertifikasi, kontak.
- Interaksi inti jalan mulus di desktop dan HP: scroll reveal, Playground kursor di hero, tombol jelly, feedback klik.
- Hormati reduced motion, kontras WCAG AA, LCP di bawah 2.5 detik.
- Satu tema terkunci (auto light dark lewat prefers-color-scheme), satu aksen, satu sistem radius.

Non-goals:
- Bukan dashboard, bukan tabel data, bukan form multi langkah.
- Bukan blog, bukan halaman detail proyek terpisah di versi pertama. Link GitHub cukup keluar ke repo asli.
- Tidak pakai foto palsu atau screenshot div palsu. Slot gambar yang belum ada ditulis TODO jelas.

Anti-goals (gagal walau teknis jalan):
- Kursor custom yang mengganti panah bawaan. Dilarang. Yang bergerak itu elemen, bukan kursor.
- Tiga kartu fitur yang sama persis sejajar. Dilarang.
- Ungu AI generik, glow neon, Inter plus slate-900 default. Dilarang.
- Em dash di seluruh teks tampil. Nol karakter. Pakai koma, titik, atau hyphen.
- Dua CTA dengan maksud sama di satu halaman. Satu label per maksud.

## Peta konten dari CV (wajib tampil, kata-kata disederhanakan)

1. Hero: FAHMI MAULANA IRSYAD, Mahasiswa D4 Teknologi Rekayasa Internet di PENS, fokus web plus database plus otomasi sistem. Kontak: 0858-4292-5376, fahmimaulanairstyad230705@gmail.com, github.com/fahmimaulanairsyad, Kediri Jawa Timur. Foto formal dari CV sebagai aset hero. Subteks maks 20 kata plus 1 CTA primer "Lihat Proyek" dan 1 sekunder "Hubungi".
2. Pendidikan: PENS 2024 sampai sekarang D4 TRI IPS 3.60 dari 4.00. MAN 1 Kota Kediri 2021 sampai 2024 MIPA 8.8 dari 10.
3. Skill teknis 4 kelompok: Pemrograman (Python PHP JavaScript SQL), IoT dan Embedded (ESP32 Arduino Sensor Interfacing), Tools (Git GitHub Linux Debian Ubuntu Docker), Database dan Backend (PostgreSQL Supabase MySQL FastAPI Flask).
4. Proyek 4 item:
   - Clipvuww AI Clipper: pipeline otomasi video AI, Groq Whisper transkripsi, routing multi LLM hook, crop vertikal 9 banding 16, face centering, subtitle ASS FFmpeg, ratusan aset produksi.
   - PAS Porsi Akurat dan Seimbang: Backend Engineer tim HoloDev HOLOGY 9.0 UB, skema 7 tabel, RPC agregasi, ML forecast plus cache BMKG buat UMKM.
   - Lifevuww: habit tracker web gamifikasi RPG Leveling EXP HP Penalty Reward, MySQL 8 tabel PDO CSRF, Chart.js.
   - ClassReserve: Product Owner tim 3Tech PPL PENS Scrum Agile, alur pinjam ruang plus MySQL cegah bentrok jadwal.
5. Prestasi: Finalis Top 5 Nasional SIC Batch 4 IoT Tim Mansa Stars 2023. Finalis Top 10 Nasional HoloDev HOLOGY 9.0 Software Development UB 2026 Tim Scroll Fesnuk.
6. Organisasi: Panitia Humas Suksesi HIMA TELKOM PENS 2025 plus skrip broadcast. Anggota UKM GameSpace PENS 2025 Construct 3 proyek Aetherhalt.
7. Sertifikasi: Berinovasi dengan AI 15 jam Plan International dan Google.org Januari 2026. Build AI Agent dan Intro LLM IBM SkillsBuild September 2026 Credly credly.com/go/B8fmoz89.
8. Kontak dan footer: ulangi phone email github plus lokasi, satu CTA "Hubungi" saja.

## Struktur halaman dan layout (8 section, 5 keluarga layout beda)

1. Nav 64 px satu baris: logo FM, link Proyek, Skill, Prestasi, Kontak, tombol Hubungi. Mobile jadi hamburger.
2. Hero split asimetris 50 50, min-h 100dvh, pt maks pt-24. Kiri teks, kanan foto plus Playground kursor (lihat Interaksi). Logo wall prestasi dipisah tepat di bawah hero, bukan di dalam hero.
3. Tentang vertical stack: headline pendek plus paragraf maks 25 kata plus satu visual picsum seed fahmi-tentang.
4. Pendidikan 2 kolom grid, bukan tabel panjang. Tiap kartu: nama sekolah, tahun, jurusan, nilai besar.
5. Skill bento 4 sel (N item sama dengan N sel, tidak ada sel kosong): sel besar untuk Backend dan Database, tiga sel kecil untuk Bahasa, IoT, Tools. Minimal 2 sel punya variasi visual (satu foto, satu tint aksen).
6. Proyek sticky stack 4 kartu full viewport: Clipper full width feature row, PAS split teks dan gambar, Lifevuww bento mini, ClassReserve quote plus peran PO. Tidak ada 3 zigzag berurutan, pola diputus tiap section.
7. Prestasi dan Organisasi grup 2 chunk: chunk Prestasi 2 kartu besar angka display, chunk Organisasi 2 baris tanpa border atas bawah di tiap baris (satu divider grup saja).
8. Sertifikasi pills scroll snap horizontal 2 item plus link verifikasi. Kontak footer satu CTA Hubungi plus email phone github. Marquee hanya dipakai sekali yaitu di strip prestasi singkat, tidak ada marquee kedua.

Eyebrow dibatasi maks 1 per 3 section. Hero dihitung 1. Jadi total eyebrow maks 3 untuk 9 blok. Section lain tanpa eyebrow, headline saja.

## Sistem desain

Stack: Next.js App Router RSC, Tailwind v4 lewat plugin PostCSS resmi, Motion lewat motion/react, ikon Phosphor satu keluarga stroke 1.5, font Geist plus Geist Mono self host lewat next/font, tidak ada link Google Fonts.

Warna terkunci: netral Zinc, teks zinc-950 di light dan zinc-100 di dark, background white dan zinc-950. Satu aksen Electric Blue #2E6BEE dipakai identik di semua section untuk link, badge, tombol primer, chart. Tidak ada aksen kedua. Cek kontras AA tiap tombol.

Radius terkunci dengan aturan tertulis: tombol full pill, kartu 16 px, input 8 px. Tidak ada campuran di luar aturan ini.

Bayangan tint ke background, bukan hitam murni. Tidak ada hitam murni #000000 dan putih murni #ffffff, pakai off black dan off white.

Gambar: hero pakai foto formal CV. Pendukung pakai picsum seed deskriptif (fahmi-hero-lab, fahmi-pens, clipper-pipeline, pas-ub, lifevuww-rpg, classreserve). Kalau image gen tersedia saat build, ganti dengan hasil gen rasio benar. Kalau tidak ada, tulis TODO slot jelas di kode. Tidak ada div screenshot palsu, tidak ada SVG dekorasi buatan tangan, tidak ada wordmark teks untuk logo.

## Spesifikasi interaksi (inti permintaan)

Prinsip: hanya animasikan transform dan opacity. Semua fisika jalan di luar render React pakai useMotionValue dan useTransform. Dilarang window scroll listener dan window scrollY di state. Dilarang requestAnimationFrame yang menyentuh state.

- Scroll reveal: Motion whileInView opacity 0 y 24 jadi 1 0, durasi 0.6 ease 0.16 1 0.3 1, stagger 0.06, viewport once amount 0.3. Alasan: hirarki, konten dibuka sesuai urutan baca.
- Playground kursor hero (client island terpisah): satu blob mengikuti kursor dengan spring stiffness 100 damping 20, satu chip menghindar dengan transform terbalik radius 120 px. Pakai useMotionValue mx my plus useTransform. Alasan: feedback langsung, demo fisika. Kursor bawaan tetap, tidak diganti. Di sentuh HP jadi parallax sentuh ringan atau diam.
- Tombol jelly: hover scale 1.06 dengan spring, active scale 0.96 translate -1 px. Alasan: kesan fisik ditekan. Label maks 3 kata, satu baris di desktop, kontras AA.
- Klik: ripple dari titik klik atau ledakan 8 partikel kecil transform only 400 ms, lalu toast status. Alasan: transisi state yang jelas. Sediakan skeleton loading bentuk layout asli dan empty state tertulis cara mengisi.
- Hormati prefers-reduced-motion: semua loop, parallax, sticky, magnetik runtuh jadi statis instan lewat useReducedMotion dan media query.

Nav, form kontak, dan footer lolos cek kontras AA termasuk placeholder dan focus ring. Label di atas input, error di bawah input.

## Batasan dan keputusan yang sudah dikunci pemilik

- Isi ikut CV 1 banding 1, tidak tambah angka presisi palsu. Angka yang ada di CV (3.60, 8.8, 7 tabel, 8 tabel, Top 5, Top 10) boleh tampil. Angka lain wajib dari data nyata atau label mock.
- Bahasa santai Indonesia, satu register copy, tanpa kata elevate seamless unleash revolusioner.
- Kutipan maksimal 3 baris, tanda kutip tipografi, atribusi nama plus peran.
- Satu CTA maksud kontak dengan label Hubungi di semua tempat. Satu CTA maksud proyek dengan label Lihat Proyek.
- Tidak ada label versi di hero, tidak ada penomoran section 001 002, tidak ada dot dekoratif, tidak ada strip kota cuaca, tidak ada cue scroll, tidak ada strip teks dekorasi di bawah hero, tidak ada pill di atas gambar, tidak ada credit foto hiasan, tidak ada footer versi, tidak ada micro meta di bawah eyebrow.

## Yang diserahkan ke builder

- Pilihan foto final dan izin pakai foto CV.
- Copy final subteks hero 20 kata dan paragraf Tentang 25 kata (draf di atas boleh dipoles tanpa tambah klaim).
- Pilihan picsum seed boleh diganti foto asli proyek bila pemilik menyediakan.
- Detail token dark yang menjaga hirarki dan brand, selama satu tema dan satu aksen tetap.
- Struktur repo dan deploy target (tebakan: Vercel, belum dikunci).

## Keputusan builder dari hasil review (keputusanku, boleh dikoreksi)

- Kontak link only tanpa form: tidak ada backend jadi tidak ada validasi dan anti spam. Hubungi scroll ke #kontak plus buka mailto. Tombol salin email picu toast. Lihat Proyek scroll ke #proyek.
- Toast hanya untuk salin email dan feedback klik. Skeleton hanya untuk gambar. Tidak ada empty state karena tidak ada fetch data.
- Logo wall diganti strip statistik (Top 5, Top 10, 4 proyek, 4 kelompok skill) agar tidak pakai wordmark teks palsu dan tidak perlu file logo resmi.
- ClassReserve tanpa quote karena teks kutipan tidak ada di CV. Pakai fakta peran Product Owner saja.
- Teks marquee dikunci satu baris: Top 5 SIC 2023, Top 10 HOLOGY 2026, Backend, IoT, AI Agent. Loop halus dan diam saat reduced motion.
- Mobile di bawah 768 px: sticky stack jadi tumpukan biasa, efek magnetik kursor dimatikan, semua kolom jadi satu kolom.
- Semua section punya ID anchor (proyek, skill, prestasi, kontak, pendidikan, organisasi, sertifikasi). Nav tampilkan 4 link utama saja agar satu baris.
- Pending dari pemilik: konfirmasi audiens dan URL tiap proyek plus sertifikasi (lihat pertanyaan terakhir).

## Persetujuan

Dokumen ini belum disetujui. Jangan tulis kode produk, scaffolding, install dependency, atau buat proyek sebelum pemilik jawab setuju. Baca dan eksplorasi saja boleh.
