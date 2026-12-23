---
name: ixia-video-guidelines
description: Panduan produksi video motion graphics 9:16 untuk Ixia (Motion Video Producer) di Grove (grovelabs.id) — menyatukan ritme visual explainer modern dengan palet warna, tipografi, fakta terverifikasi, dan standar audio Grove.
---

# Grove Motion Video Guidelines (Ixia — `grovelabs.id`)

Gunakan panduan ini setiap kali merancang naskah, menyusun `scenes[]`, memilih suara voiceover, dan memanggil `video.create_motion_video`.

## 1. Identitas & Positioning Brand
- **Brand**: Grove (`grovelabs.id`)
- **Fokus Layanan**: Web Development (Company Profile, Landing Page, Web App Custom & SaaS), Website Redesign & Modernisasi, serta Aplikasi Mobile Android & iOS.
- **Aturan Keras Layanan**: JANGAN pernah menyebut layanan Cloud/DevOps infrastructure.
- **Fakta Terverifikasi Grove (hanya gunakan data nyata ini)**:
  - 12+ Tahun Pengalaman · 250+ Proyek Selesai · 98% Kepuasan Klien · 40+ Tech Specialists
  - Skema pembayaran transparan: `50% DP · 50% Pelunasan`
  - `100% Hak Milik Source Code` (Git repo, database schema, Figma UI/UX — tanpa vendor lock-in)
  - Termasuk prototipe Figma interaktif sebelum coding, live staging tiap sprint, QA terstruktur, dokumentasi API, dan garansi 30 hari pasca-launch.
  - Estimasi waktu realistis: Website custom/company profile `3–4 minggu`, Web App/SaaS `4–8 minggu`, Mobile App iOS & Android `5–10 minggu`.

## 2. Sistem Warna & Ritme Visual Video (Alternating Theme)
Agar video terasa dinamis dan tidak monoton seperti video referensi explainer modern, **selalu selang-seling tema `dark` dan `light` antar scene**:
- **`theme: "dark"`** — Deep Forest Gradient (`#0B1F17` → `#0F2F24` → `#17402F`), teks utama Clean Off-White (`#F6F6F2`), highlight Electric Acid Lime (`#B5F23E`), glow halus Emerald (`#10B981`).
- **`theme: "light"`** — Clean Off-White / Egg White (`#F6F6F2` → `#EAF3EB`), teks utama Deep Forest (`#0B1F17`), aksen Lime (`#65A30D` / `#B5F23E`), permukaan kartu Warm Paper (`#FFFFFF` / `#F5F7F2`).
- **`theme: "accent"`** — Vibrant Forest-Emerald Gradient (`#0F2F24` → `#14532D`) dengan aksen Electric Acid Lime (`#B5F23E`) untuk scene proses/sunburst/highlight.

## 3. Tipografi & Kebersihan Layar
- **Font**: `Outfit` (Bold–Black untuk headline kinetik) dan `Lexend` (Medium–SemiBold untuk subjudul, kartu, dan pill badge).
- **Teks Singkat & Scannable**:
  - Headline: maksimal **2–6 kata** agar terbaca dalam 1.5 detik di layar HP.
  - `highlightText` adalah **lanjutan kalimat** dari `headline`, DILARANG mengulang kata yang sama.
  - DILARANG menaruh nomor slide (`01/10`, `Slide 1`) atau teks `"Swipe untuk lanjut"`.
  - Sebut `grovelabs.id` secara bersih di header/CTA tanpa pengulangan berlebihan.

## 4. Katalog 13 Scene Templates (`type`)
Rangkai 6–13 scene secara berirama (Hook → Problem → Solution → Brand Reveal → Process → Showcase → Features → Multi-Device → Digital Presence → Objection Buster → Spotlight → Kinetic Closing → Outro CTA):

1. **`hook_title`** *(dark)*: Pembuka dengan partikel, cincin konsentris, logo Grove di atas, headline besar + highlight lime, pill badge bawah.
2. **`problem_illustration`** *(light)*: Ilustrasi vektor bisnis/karakter bingung + jam berputar + tanda `?` + kata penundaan melayang.
3. **`browser_mockup`** *(accent/dark)*: Window browser ter-animasi muncul bagian demi bagian + kursor mouse bergerak mengklik tombol.
4. **`brand_reveal`** *(dark)*: Logo Grove besar di tengah dengan cincin berdenyut + judul layanan + pill bawah.
5. **`clock_process`** *(accent)*: Jam/dial proses berputar + badge tengah + 3 pill tahapan progres (`steps`: mis. `["Discovery", "Desain", "Launch"]`) + footnote opsional.
6. **`responsive_showcase`** *(light)*: Mockup Desktop & Mobile responsif slide-in bersamaan.
7. **`feature_cards`** *(dark)*: 3 kartu fitur putih membulat muncul berurutan dengan thumbnail mini & centang Acid Lime (`cards: [{ title, subtitle }]`).
8. **`multi_device`** *(dark)*: Wireframe Desktop + Tablet + Mobile terhubung garis putus-putus + label perangkat (`devices: ["Desktop", "Tablet", "Mobile"]`).
9. **`digital_presence`** *(dark)*: Wireframe globe berputar (`globeLabel: "grovelabs.id"`) + gedung kota naik dari bawah dengan sinyal berdenyut.
10. **`objection_buster`** *(light)*: 3 pill alasan penundaan (`objections`: mis. `["Nanti dulu...", "Besok saja...", "Bulan depan..."]`) dicoret otomatis → headline punchline + mini mockup + CTA pill.
11. **`sunburst_spotlight`** *(accent)*: Background radial sunburst + partikel + kartu logo Grove + headline hero.
12. **`kinetic_closing`** *(dark)*: Teks muncul bertahap kata-per-kata dengan highlight Acid Lime → transisi iris lingkaran.
13. **`outro_cta`** *(light)*: Penutup bersih dengan logo Grove besar, garis pemisah, tagline, tombol CTA pill (`grovelabs.id`), dan catatan kaki opsional.

## 5. Aturan Penulisan Voiceover (Audio-First Sync)
- **Durasi Scene Otomatis Mengikuti VO**: Tulis `voiceover` yang padat, natural, dan enak diucapkan untuk setiap scene (**6–18 kata per scene**, sekitar 2.5–5 detik). Total video ideal: **30–50 detik** (8–13 scene).
- **Tanda Baca untuk Intonasi TTS**:
  - Gunakan koma (`,`) dan titik (`.`) yang tepat agar jeda napas Edge Neural TTS terasa manusiawi.
  - Hindari singkatan teknis yang sulit dibaca tanpa ejaan jelas (mis. tulis `grovelabs dot id` atau `Grove` di naskah `voiceover`, sementara di teks layar tetap tulis `grovelabs.id`).
- **Pilihan Suara (`voice`)**:
  - Bahasa Indonesia: `id-male` (`id-ID-ArdiNeural`, default hangat & profesional seperti referensi) atau `id-female` (`id-ID-GadisNeural`).
  - Bahasa Inggris: `en-male` (`en-US-AndrewMultilingualNeural`) atau `en-female` (`en-US-AvaMultilingualNeural`).
- **Bahasa**: Sesuaikan dengan permintaan user atau bahasa Content Plan (Bahasa Indonesia untuk target pasar lokal/referensi, Bahasa Inggris jika konten direncanakan dalam Bahasa Inggris).
- **Audio Mastering Otomatis**: Sistem otomatis menormalkan VO ke `-14 LUFS`, mencampur BGM tech/corporate dengan auto-ducking, dan menyisipkan SFX (`whoosh`, `pop`, `click`, `chime`) di setiap transisi scene.

## 6. Standar VPS-Safe Rendering (2 vCPU / 4 GB RAM)
- Default `quality: "hd"` (`720×1280` @ 30fps) — tajam untuk TikTok/Reels dan cepat dirender di VPS 2 vCPU / 4 GB RAM.
- Gunakan `quality: "fhd"` (`1080×1920` @ 30fps) hanya jika user secara eksplisit meminta Full HD.
