# Website Resmi `geutanyoe.id`

Website statis cepat, ringan, dan responsif untuk **GEUTANYOE** (*Dari Kita, Oleh Kita, Untuk Aceh*), dibangun mengikuti **Brand Identity Booklet Bungong Infinity** (`#152F4B`, `#1B7A54`, `#D9A243`) dan dokumen **Konsep Dasar Gerakan**.

## Struktur Folder
- `index.html` — Halaman utama lengkap (Hero, Tentang & 5 Nilai, Visi/Misi & 3 Dimensi, 5 Pilar & 8 Program interaktif, Prinsip/Struktur/Peta Jalan, Deklarasi, Form Gabung 23 Kab/Kota Aceh)
- `styles.css` — Desain sistem warna & layout responsif (desktop, tablet, mobile)
- `script.js` — Filter pilar/program, menu mobile, dan validasi form relawan
- `assets/` — Logo vektor resmi **Bungong Infinity** (`favicon.svg`, `logo-horizontal.svg`, `logo-horizontal-white.svg`, `emblem.svg`, `emblem-inverted.svg`)
- `netlify/edge-functions/programs.ts` — Netlify Edge Function JSON API endpoint (`GET /api/programs`, mendukung filter `?pillar=peduli|cerdas|berdaya|sinergi|lestari`)
- `netlify.toml` — Konfigurasi publish dan header keamanan Netlify

## Endpoint JSON API (Netlify Edge Function)
- `GET /api/programs` — Mengembalikan metadata gerakan, 5 pilar, dan seluruh 8 program unggulan dalam format JSON (dengan CDN caching via `cache: "manual"` + `Netlify-CDN-Cache-Control` + `Netlify-Vary: query=pillar`).
- `GET /api/programs?pillar=peduli` — Menyaring berdasarkan pilar tertentu (`peduli`, `cerdas`, `berdaya`, `sinergi`, `lestari`).

Untuk menguji Edge Function secara lokal:
```powershell
npm install -g netlify-cli
netlify dev
```
Lalu buka `http://localhost:8888/api/programs` atau `http://localhost:8888/api/programs?pillar=peduli`.

## Cara Menjalankan Lokal
Cukup klik dua kali `index.html` di browser, atau jalankan server lokal:
```powershell
python -m http.server 8080
```
Lalu buka `http://localhost:8080`.

## Cara Online-kan Gratis ke `geutanyoe.id`
1. **Cloudflare Pages *(rekomendasi, bandwidth tak terbatas)***:
   - Masuk ke [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Direct Upload** (atau sambungkan repo GitHub).
   - Upload seluruh isi folder `geutanyoe-web`.
   - Di tab **Custom Domains**, tambahkan `geutanyoe.id` lalu arahkan nameserver/DNS domain `.id` Anda.
2. **Netlify *(drag-and-drop tercepat)***:
   - Masuk ke [app.netlify.com/drop](https://app.netlify.com/drop), tarik seluruh folder `geutanyoe-web`, lalu sambungkan domain `geutanyoe.id` di **Domain Management**.
3. **Menghubungkan Formulir Relawan**:
   - Untuk menerima kiriman form langsung ke email atau Google Sheets tanpa backend server, cukup tambahkan endpoint gratis dari **Formspree** (`https://formspree.io`) atau **Web3Forms** ke atribut `action` form di `index.html`.
