# Milestones

### Milestone 1: Setup Infrastruktur & Database (Prisma)

- [x] Inisiasi Next.js (App Router)
- [x] Integrasi Tailwind CSS & Shadcn UI
- [x] Konfigurasi Database lokal (PostgreSQL via Postgres.app/Docker)
- [x] Setup Prisma v7 dengan fitur prismaSchemaFolder (Modular Schema)
- [x] Pembuatan Model Booth (Data Kiosk, Lokasi, Lisensi, Pair Code)
- [x] Pembuatan Model Session & Image (Transaksi, Timer, ImageType [RAW/LAYOUT])

### Milestone 2: Sistem Autentikasi & Keamanan Lisensi Kiosk

- [x] Logika Centralized Provisioning (Pembuatan pairCode dari Admin)
- [x] API Route: /api/kiosk/auth/pair (Validasi kode 8-digit)
- [x] API Route: /api/kiosk/auth/unpair (Hapus cookie & reset status)
- [x] Konfigurasi HTTP-Only Cookie dengan maxAge 1 tahun (Persistent Login)
- [x] Route Guarding menggunakan middleware.ts (Redirect Otomatis)

### Milestone 3: Anti-Cloning & Manajemen State (Zustand)

- [x] Pembuatan Store Zustand useBoothStore dengan persist (localStorage)
- [x] Logika Sequence Tracker di useBoothStore (Client Sequence)
- [x] API Route: /api/kiosk/heartbeat (Validasi tabrakan Sequence)
- [x] Pembuatan Custom Hook useHeartbeat (Smart Pause Polling)

### Milestone 4: Attract Screen (Layar Utama)

- [ ] UI: Halaman Attract Screen (Tap to Start)
- [ ] Logika Lazy Sync: Fetch data layout/tema terbaru saat layar idle
- [x] UI: Popup Window Booth Settings
- [ ] Integrasi Video Feed Source (Pilihan Kamera) pada Popup Settings
- [x] Logika: Tombol "Tutup Booth" (Unpair) memanggil API dan reset Zustand

### Milestone 5: SPA Session Flow (Satu Halaman /kiosk/session)

- [x] Desain Arsitektur Single Page Application (Mencegah bug Back Button)
- [x] Pembuatan Store Zustand useSessionStore (Menyimpan currentStep, sessionId, sessionEnd)
- [ ] Langkah 1: UI & Logika Pemilihan Layout (API Create Session PENDING)
- [ ] Langkah 2: UI & Logika Pembayaran QRIS
- [ ] Implementasi Idle Timeout (Batal otomatis jika idle di Langkah 1 & 2)
- [ ] Langkah 3: UI & Logika Camera Capture (Timer mundur 5 menit absolut)
- [ ] Logika Pemulihan Sesi (Crash Recovery membaca sessionEnd dari Zustand)
- [ ] Langkah 4: UI & Logika Edit Foto
- [ ] Langkah 5: UI & Logika Review & Print
- [ ] Proses Upload Gambar (R2/Lokal) dan penambahan baris ke tabel Image
- [ ] Generate QR Code unduhan berdasarkan sessionId (Status COMPLETED)
