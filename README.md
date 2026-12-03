# Website Resmi `beusare.org`

Website resmi **BEUSARE** (*Dari Kita, Oleh Kita, Untuk Aceh.*) — gerakan kolektif masyarakat Aceh yang independen, terbuka, dan kolaboratif, dibangun mengikuti identitas visual resmi **Bungong Infinity** (`#152F4B`, `#1B7A54`, `#D9A243`).

## Fitur & Halaman Utama

- **`index.html`** — Halaman utama lengkap:
  - Top Announcement Bar & Spotlight **Beusare Global Class — Batch 1** (Live Countdown 17 Des 2026, Maskot *Po Meurah* & *Cicem Pala Kuneng*, Highlight Program, Linimasa Seleksi, Syarat 4 Langkah, & FAQ Accordion).
  - Tentang & 5 Nilai Dasar, Visi/Misi & 3 Dimensi, 5 Pilar & 8 Program interaktif, Prinsip/Struktur/Peta Jalan, Cuplikan **Ruang Beusare** & **Suara 23 Daerah**, Deklarasi Gerakan, serta Formulir Gabung 23 Kab/Kota Aceh.
- **`tulisan.html` & `data/tulisan.js`** — **Ruang Beusare**, sudut tulisan terbuka warga Aceh dengan filter kategori (*Opini & Gagasan*, *Pendidikan*, *Budaya & Sejarah*, *Cerita Daerah*), pencarian, pembaca artikel penuh (`?slug=...`), dan panduan kirim naskah.
- **`aspirasi.html`** — **Suara 23 Daerah**, wadah warga dari seluruh **23 Kabupaten/Kota di Aceh** untuk mengajukan usulan event daerah, menyampaikan persoalan nyata, sekaligus menawarkan solusi bersama (kontak disimpan privat di server).
- **`assets/beusare-ai-widget.js`** — **Asisten AI Beusare** (floating chat widget dengan maskot *Po Meurah*), tampil di seluruh halaman untuk menjawab pertanyaan seputar Beusare, simpul gerakan 23 kab/kota, Global Class, Ruang Beusare, dan Suara 23 Daerah.

## Struktur Folder

- `index.html` — Beranda utama `beusare.org`
- `tulisan.html` — Arsip & pembaca artikel penuh **Ruang Beusare**
- `aspirasi.html` — Peta partisipasi, formulir, & papan publik **Suara 23 Daerah**
- `data/tulisan.js` — Data artikel terpusat untuk **Ruang Beusare** (cukup tambah 1 objek baru untuk menayangkan tulisan baru)
- `assets/` — Logo vektor resmi Bungong Infinity (`favicon.svg`, `logo-horizontal.svg`, `logo-horizontal-white.svg`, `emblem.svg`, `emblem-inverted.svg`), maskot teroptimasi (`assets/mascots/`), dan widget AI (`beusare-ai-widget.js`)
- `netlify/functions/beusare-ai.mts` — Netlify Function `POST /api/beusare-ai` (Google Gemini via Netlify AI Gateway, rate-limited per IP)
- `netlify/functions/aspirasi.mts` — Netlify Function `GET/POST /api/aspirasi` (penyimpanan permanen via Netlify Blobs, kontak disimpan privat)
- `netlify/edge-functions/programs.ts` — Netlify Edge Function `GET /api/programs` (mendukung `?pillar=peduli|cerdas|berdaya|sinergi|lestari`)
- `netlify.toml` & `package.json` — Konfigurasi publish, header keamanan, dan dependensi Netlify Functions

## Endpoint API (Netlify)

- **`GET /api/programs`** — Metadata gerakan, 5 pilar, dan program unggulan Beusare (mendukung `?pillar=peduli|cerdas|berdaya|sinergi|lestari`).
- **`POST /api/beusare-ai`** — Asisten AI Beusare berbasis Google Gemini melalui Netlify AI Gateway (tanpa perlu menyimpan API key di kode).
- **`GET / POST /api/aspirasi`** — Membaca & menyimpan usulan event, persoalan daerah, dan solusi dari 23 Kabupaten/Kota Aceh ke Netlify Blobs.

## Deploy ke `beusare.org` via Netlify

1. Buka Dashboard Netlify project **`beusare`** → **Project configuration → Build & deploy → Link repository**.
2. Pilih GitHub → pilih repository **`chairulabrar8686-byte/beusare.org`** (branch `main`, Publish directory `.`).
3. Klik **Deploy site** — Netlify otomatis menjalankan `npm install`, membundel semua Functions & Edge Functions, dan mengaktifkan auto-deploy setiap ada pembaruan di GitHub.

## Kontak Resmi

- **Website:** https://beusare.org
- **Email:** halo@beusare.org
- **Instagram:** [@beusare_org](https://www.instagram.com/beusare_org/)
