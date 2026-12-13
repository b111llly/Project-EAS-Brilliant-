# MultiRoute

Aplikasi web navigasi multi-tujuan untuk wilayah Jawa Timur yang dibangun menggunakan OpenStreetMap dan OSRM. Aplikasi ini membandingkan dua pendekatan penentuan rute—urutan manual (*Sesuai Urutan*) dan *Greedy Nearest Neighbor*—serta menyediakan halaman simulasi algoritma graph untuk keperluan pembelajaran.

## Video Demo

https://github.com/b111llly/Project-EAS-Brilliant-/raw/main/video%20demo.mp4

## Fitur Utama

- **Perbandingan Rute Multi-Tujuan:** Menghitung dan membandingkan total jarak serta waktu tempuh antara urutan titik manual dan hasil optimasi *Greedy Nearest Neighbor*.
- **Peta Interaktif:** Menampilkan titik lokasi, rute jalan nyata dari OSRM, dan animasi penelusuran langkah algoritma (*Greedy Trace*) di atas peta OpenStreetMap.
- **Mode Demo Offline:** Menyediakan graph lokal statis sehingga aplikasi tetap dapat diuji tanpa koneksi internet ke server OSM/OSRM.
- **Lab Algoritma (`/lab`):** Simulasi interaktif untuk algoritma BFS, DFS, Dijkstra, dan penelusuran Tree lengkap dengan langkah eksekusi (*step-by-step*).

## Teknologi

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS 4
- **Peta & Routing:** Leaflet, React Leaflet, OpenStreetMap Tiles, OSRM API
- **Testing:** Vitest, Testing Library, Playwright

## Cara Menjalankan

Pastikan Node.js dan npm sudah terpasang, lalu jalankan perintah berikut di dalam folder `multiroute`:

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

### Perintah Lainnya

```bash
npm run typecheck   # Pemeriksaan tipe TypeScript
npm test            # Menjalankan unit test (Vitest)
npm run test:e2e    # Menjalankan end-to-end test (Playwright)
npm run build       # Build aplikasi untuk produksi
```

## Struktur Direktori

```text
src/
├── app/
│   ├── api/         # Endpoint API (/api/matrix dan /api/route) ke OSRM
│   ├── lab/         # Halaman Lab Algoritma Graph
│   └── page.tsx     # Halaman utama navigasi multi-tujuan
├── components/      # Komponen UI (Peta, Kontrol Rute, Ringkasan, Lab)
├── hooks/           # Custom hook pengelolaan state navigasi
└── lib/
    ├── algorithms/  # Implementasi BFS, DFS, Dijkstra, Greedy, Ordered, Tree
    ├── data/        # Daftar lokasi preset di Jawa Timur
    └── routing/     # Client OSRM, validasi Zod, dan data fixture offline
```

## Catatan Konfigurasi

Secara default, aplikasi menggunakan server publik OSRM (`https://router.project-osrm.org`). Jika ingin menggunakan instance OSRM sendiri, atur environment variable `OSRM_BASE_URL` sebelum menjalankan server.
