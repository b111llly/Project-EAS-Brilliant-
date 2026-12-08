# MultiRoute — Smart Multi-Destination Navigation (Jawa Timur)

Aplikasi web navigasi multi-tujuan untuk mata kuliah **Struktur Data dan Analisa Algoritma (EC234303)** — Proyek II.

> **Identitas Mahasiswa:** *(Isi Nama & NRP Anda sebelum pengumpulan)*

## Fitur Utama

- **Peta OpenStreetMap Jawa Timur (Leaflet + OSRM):**
  - Peta interaktif dengan pan, zoom, klik koordinat, quick-jump wilayah Jawa Timur (ITS Surabaya, Surabaya, Sidoarjo, Gresik, Mojokerto, Malang & Batu, Pasuruan, Kediri, Jember, Banyuwangi, hingga seluruh Jawa Timur), serta atribusi `© OpenStreetMap contributors`.
  - Pemilihan **1 titik awal (S)** dan **2–10 titik tujuan** via klik peta, POI Jawa Timur, preset rute, atau input koordinat manual (aksesibel keyboard).
- **Dua Mode Navigasi + Perbandingan:**
  - **Sesuai Urutan Masukan (Biru):** Mengunjungi tujuan sesuai urutan input pengguna — kompleksitas `O(n)`.
  - **Greedy Nearest Neighbor (Jingga):** Diimplementasikan mandiri (bukan OSRM Trip API), selalu memilih tujuan terdekat belum dikunjungi dengan tie-break indeks masukan terkecil — kompleksitas `O(n²)`.
  - **Perbandingan & Jejak Langkah Greedy:** Menampilkan selisih jarak, persentase penghematan (atau penjelasan jika Greedy lebih panjang), serta tabel kandidat tiap langkah.
- **Mode Demo Offline (`DEMO DATA`):**
  - Graph sintetis lokal dengan matriks jarak dihitung menggunakan **Dijkstra lokal**, ditampilkan via SVG tanpa tile eksternal.
- **Laboratorium Algoritma EAS (`/lab`):**
  - Visualisasi langkah demi langkah **Dijkstra** (`O((V+E) log V)` dengan Min-Heap), **BFS** (`O(V+E)` + Queue + Traversal Tree Preorder/Postorder), dan **DFS** (`O(V+E)` + Stack + Traversal Tree) termasuk pengujian graph bersiklus dan node terisolasi.

## Stack Teknologi

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript Strict
- **Styling:** Tailwind CSS 4 + Lucide React
- **Peta & Routing:** Leaflet, React Leaflet, OpenStreetMap Tiles, OSRM Table & Route API
- **Validasi & Pengujian:** Zod, Vitest, Playwright

## Cara Menjalankan (Windows & macOS)

### Prasyarat
- Node.js LTS & npm

### Instalasi & Menjalankan Lokal
```bash
npm ci
# Windows PowerShell:
Copy-Item .env.example .env.local
# macOS / Linux:
cp .env.example .env.local

npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser.
Pada Windows dengan setup Disk D (`D:\MULTIROUTE_DEV`), Anda juga dapat menjalankan `D:\MULTIROUTE_DEV\START_MULTIROUTE.bat`.

### Pengujian & Build
```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

## Keterbatasan & Catatan Akademik

1. **Rute Tercepat vs Terpendek:** Profil mobil OSRM mencari rute tercepat berdasarkan estimasi waktu tempuh jalan, sehingga tidak selalu identik dengan jarak geometris terpendek.
2. **Heuristik Greedy:** Greedy Nearest Neighbor adalah heuristik lokal dan tidak menjamin solusi optimum global (bahkan dapat menghasilkan rute lebih panjang pada kasus tertentu atau jalan buntu pada graph berarah).
3. **Atribusi:** Data peta © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Routing jalan menggunakan OSRM API.
