---
name: brand-guidelines
description: Panduan Art Direction, warna, fotografi Unsplash full-color, Canva Editable PPTX, dan Canva MCP untuk agent Grove (grovelabs.id).
---

# Grove Design Guidelines (Hybrid Unsplash + Canva Editable & Canva MCP)

Gunakan panduan ini setiap kali membuat visual lewat `unsplash.search_photos`, `canva.create_design`, atau `canva.mcp_generate_design`.

## 1. Identitas & Positioning Brand
- **Brand**: Grove (`grovelabs.id`)
- **Fokus Layanan**: Web Development (Landing Page, Company Profile, Website Korporat statis & CMS), Website Redesign & Modernisasi, serta Aplikasi Mobile Android & iOS.
- **Aturan Layanan**: JANGAN pernah menyebut layanan Cloud/DevOps infrastructure.

## 2. Sistem 3 Tema Warna (Alternating Feed Rhythm)
Variasikan `theme` antar postingan agar feed terlihat seperti karya agensi desain profesional:
- **`theme: "dark"`** — Obsidian Forest (`#0B1F17`), headline putih (`#F6F6F2`), highlight Electric Acid Lime (`#B5F23E`).
- **`theme: "light"`** — Clean Off-White (`#F6F6F2`), headline Forest (`#0B1F17`), aksen Lime (`#7BC618`).
- **`theme: "lime"`** — Electric Acid Lime (`#B5F23E`), tipografi Forest (`#0B1F17`), aksen gelap kontras.

## 3. Fotografi Unsplash (`unsplash.search_photos`)
- Untuk konten yang butuh visual nyata (laptop, tim kreatif, workspace, UI bisnis, entrepreneur), panggil `unsplash.search_photos` dulu dengan kata kunci **Bahasa Inggris yang spesifik** (misal `"modern laptop desk minimal"`, `"creative startup team meeting"`).
- **Warna Foto**: Biarkan **warna asli penuh (`photoStyle: "original"`)** sebagai default agar terlihat natural & hidup — JANGAN paksa jadi hitam-putih kecuali diminta secara eksplisit. Gunakan `photoStyle: "dark_overlay"` hanya pada layout `photo_hero` agar teks putih/lime di atas foto tetap terbaca tajam.

## 4. 5 Layout Editable Canva (`canva.create_design`)
1. **`layout: "photo_split"`** *(Rekomendasi Utama untuk Feed)*: Foto Unsplash full-color di bagian atas + aksen asterisk lime tajam menimpa sudut foto + headline bold & subjudul di bawah.
2. **`layout: "photo_hero"`**: Foto Unsplash full-bleed dengan tone moody gelap + headline putih/lime besar di atasnya.
3. **`layout: "editorial"`**: Headline bold stacked + kartu checklist bernomor (`points`, 2–5 poin singkat).
4. **`layout: "stat"`**: Angka hero raksasa (`statValue`, misal `"89%"`, `"3×"`, `"5 Tanda"`) + penjelasan singkat.
5. **`layout: "spotlight"`**: Lingkaran pusat besar kontras untuk pernyataan pendek 3–6 kata.

## 5. Kapan Menggunakan Canva MCP (`canva.mcp_generate_design`)
- Gunakan `canva.mcp_generate_design` saat user ingin mengeksplorasi variasi layout/Elements asli internal Canva (Magic Design). Selalu cantumkan palet `#0B1F17`, `#B5F23E`, `#F6F6F2`, gaya minimalis editorial, dan topik Grove di dalam `query`.
- Jika Canva MCP belum diaktifkan atau gagal, langsung gunakan `unsplash.search_photos` + `canva.create_design` agar tugas tetap selesai dengan desain editable 100%.

## 6. Ukuran Kanvas (`platform`)
- `instagram_feed` (1080×1350, orientation `portrait`)
- `instagram_square` (1080×1080, orientation `squarish`)
- `tiktok_story` (1080×1920, orientation `portrait`)
- `blog_cover` (1200×675, orientation `landscape`)

## 7. Standar Tipografi, Kebersihan Visual & Anti-Redundansi (WAJIB)
Aturan keras ini berlaku untuk **Mike (Copywriter)** saat menyusun teks slide maupun **Sena (Visual Designer)** saat membuat desain di Canva:
1. **Tipografi Premium (Tanpa Arial)**:
   - Gunakan font modern editorial **Plus Jakarta Sans** untuk headline/display dan **DM Sans** untuk body/subtitle (terpasang otomatis di Canva Editable PPTX, dan sebutkan secara eksplisit jika memakai Canva MCP). JANGAN gunakan Arial, Times New Roman, atau font generik murahan.
2. **Dilarang Menaruh Nomor Urut Slide pada Desain**:
   - JANGAN pernah menampilkan angka urutan postingan/slide seperti `01/08`, `02/08`, `1/8`, `Slide 1`, atau penanda nomor slide serupa di pojok kanan atas (`eyebrow`) maupun di dalam teks slide.
3. **Dilarang Menggunakan Teks "Swipe untuk lanjut"**:
   - JANGAN menulis `"Swipe untuk lanjut"`, `"Geser untuk lanjut"`, `"Swipe →"`, atau instruksi geser generik di footer/body slide. Biarkan desain bersih dan editorial.
4. **Zero Redundansi (Tanpa Pengulangan Kata/Brand dalam 1 Slide)**:
   - **Domain `grovelabs.id` maksimal 1x per slide** (cukup di footer bawah saja; JANGAN ulangi di header `eyebrow` dan di footer sekaligus).
   - **Dilarang mengulang kata/frasa antara `headline` dan `highlightText`**: `highlightText` adalah **lanjutan** dari `headline`, BUKAN pengulangan kata yang sudah ada di `headline`.
     - ❌ SALAH: `headline: "Tampil Lebih Dipercaya"`, `highlightText: "Dipercaya"` (kata *Dipercaya* muncul 2x!)
     - ❌ SALAH: `headline: "Dipercaya"`, `highlightText: "Dipercaya"`
     - ✅ BENAR: `headline: "Tampil Lebih"`, `highlightText: "Dipercaya."` (muncul sebagai satu kalimat utuh: *TAMPIL LEBIH* + *DIPERCAYA.*)
     - ✅ BENAR: `headline: "Konversi Bisnis"`, `highlightText: "Naik 2×."` (tanpa pengulangan)
   - Pastikan kata/frasa inti tidak diulang dua kali dalam 1 slide agar desain selalu terlihat tajam dan profesional.
5. **Wajib Bahasa Inggris (English-Only Content Default)**:
   - Seluruh output konten media sosial — meliputi **hook** (Nadia), **teks per slide** (headline, highlightText, body), **caption Instagram**, **postingan Threads**, dan **teks pada desain Canva** — **WAJIB menggunakan Bahasa Inggris** yang natural, tajam, dan modern (standar agensi digital internasional), kecuali user secara eksplisit meminta Bahasa Indonesia.
6. **Golden Ratio Typography ($\phi = 1.618$), Teks Minimalis & Visual-First**:
   - **Skala Font Golden Ratio ($\phi = 1.618$)**: Seluruh ukuran huruf di desain mengikuti tangga Golden Ratio secara konsisten (`14pt` micro/footer → `23pt` body → `37pt` sub-display/photo-split → `60pt` display headline → `97pt` hero stat pada kanvas portrait; proporsional pada wide).
   - **Teks Singkat & Lega (Less Text, More Impact)**: Jangan menaruh terlalu banyak teks di dalam gambar. Headline cukup **2–5 kata**, body/subjudul cukup **1 kalimat singkat (maksimal 12–18 kata per slide)** agar desain terasa premium dan mudah dipindai dalam 2 detik.
   - **Prioritaskan Gambar Nyata di Setiap Slide yang Relevan**: Sangat disarankan untuk menyertakan foto Unsplash full-color yang relevan (`unsplash.search_photos` → `photo_split` atau `photo_hero`) pada hampir setiap slide/postingan agar visual hidup dan tidak monoton hanya teks polos. Mike wajib memberi `visualCue` kata kunci foto Bahasa Inggris yang jelas untuk setiap slide yang cocok diberi gambar, dan Sena wajib mengambil foto Unsplash yang bervariasi untuk slide-slide tersebut.
