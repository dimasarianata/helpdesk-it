# HelpDesk IT – Sistem Ticketing Helpdesk Berbasis Web

Aplikasi web sistem ticketing layanan dukungan IT perusahaan/kampus berbasis **React + TypeScript + Tailwind CSS + Firebase (Authentication & Cloud Firestore)** yang dibangun dari prototype **HelpDesk IT Support System**.

---

## 1. Struktur Project

```text
├── firebase-applet-config.json   # Konfigurasi Firebase Web SDK & firestoreDatabaseId
├── firebase-blueprint.json       # Skema entitas & koleksi Firestore
├── firebase.json                 # Konfigurasi Firebase Hosting & Firestore Rules
├── firestore.rules               # Aturan keamanan RBAC (Admin, Helpdesk, User)
├── eslint.config.mjs             # Konfigurasi ESLint Security Rules
├── index.html                    # Entry point HTML & font Plus Jakarta Sans / JetBrains Mono
├── package.json                  # Dependensi dan skrip npm
└── src/
    ├── App.tsx                   # Shell utama, routing per role, & sinkronisasi Firestore
    ├── main.tsx                  # Mount React
    ├── index.css                 # Konfigurasi Tailwind CSS v4 & print styles
    ├── types.ts                  # Definisi tipe TypeScript & batas validasi input
    ├── firebase/
    │   ├── config.ts             # Inisialisasi Firebase App, Auth, Firestore & testConnection
    │   └── errorHandler.ts       # Penanganan error terstruktur Firestore
    ├── context/
    │   └── AuthContext.tsx       # Pengelolaan sesi login & profil role pengguna
    ├── services/
    │   ├── authService.ts        # Login Email/Password, Google Sign-In, & Registrasi User
    │   ├── ticketService.ts      # CRUD Tiket, Subkoleksi Tanggapan, & Update Status
    │   ├── userService.ts        # Manajemen akun pengguna & Helpdesk oleh Admin
    │   └── activityService.ts    # Pencatatan & pembacaan log aktivitas sistem
    ├── components/
    │   ├── ErrorBoundary.tsx     # Penangkap error tampilan React
    │   ├── Sidebar.tsx           # Navigasi sidebar kiri per aktor
    │   ├── StatCard.tsx          # Kartu statistik dashboard
    │   └── StatusIndicator.tsx   # Label status, prioritas, dan role
    └── pages/
        ├── LoginPage.tsx             # Login & Registrasi User
        ├── UserDashboardPage.tsx     # Dashboard User
        ├── CreateTicketPage.tsx      # Form Buat Tiket
        ├── TicketHistoryPage.tsx     # Riwayat Tiket User
        ├── TicketDetailPage.tsx      # Detail Tiket & Tanggapan Helpdesk
        ├── HelpdeskDashboardPage.tsx # Dashboard Helpdesk
        ├── ManageTicketsPage.tsx     # Kelola Tiket (Helpdesk & Admin)
        ├── AdminDashboardPage.tsx    # Dashboard Admin & Aktivitas Sistem
        ├── ManageUsersPage.tsx       # Kelola Pengguna (Admin)
        └── ReportsPage.tsx           # Laporan Rekapitulasi & Ekspor CSV
```

---

## 2. Persyaratan & Instalasi Lokal

Pastikan perangkat Anda sudah terpasang **Node.js versi 18 atau lebih baru** dan **npm**.

1. Ekstrak folder project (jika dari file ZIP), lalu buka terminal di dalam folder project.
2. Pasang seluruh dependensi:
   ```bash
   npm install
   ```
3. Jalankan aplikasi secara lokal:
   ```bash
   npm run dev
   ```
4. Buka browser dan akses `http://localhost:3000`.
5. Untuk build produksi:
   ```bash
   npm run build
   ```

---

## 3. Pengaturan Firebase Authentication (Wajib untuk Login Email/Password)

Project ini sudah terhubung ke project Firebase **`gen-lang-client-0317345494`** dan database Firestore **`ai-studio-helpdeskitsuppor-5dfd257c-abd9-4335-84a4-ab8837c1d85f`**.

Agar fitur **Login & Registrasi menggunakan Email/Password** aktif sepenuhnya:
1. Buka [Firebase Console](https://console.firebase.google.com/) dan pilih project **`gen-lang-client-0317345494`**.
2. Masuk ke menu **Authentication** -> tab **Sign-in method**.
3. Pastikan **Google** sudah aktif, lalu klik **Add new provider** -> pilih **Email/Password** -> aktifkan toggle **Enable** -> klik **Save**.

---

## 4. Panduan Membuat Akun Admin, Helpdesk, dan User (Akun Demo untuk Dosen)

Untuk keamanan, kata sandi tidak pernah ditampilkan di halaman publik aplikasi. Gunakan langkah berikut untuk menyiapkan tiga akun demo bagi dosen penguji:

### Langkah 1: Masuk sebagai Admin Pertama
1. Login melalui tombol **Masuk dengan Google** menggunakan email pemilik project (`dimasarianto200605@gmail.com`).
2. Sistem otomatis mengenali email tersebut sebagai **Admin** dan membawa Anda ke **Dashboard Admin**.

### Langkah 2: Buat Akun Demo dari Halaman "Kelola Pengguna"
Di **Dashboard Admin** -> menu **Kelola Pengguna** -> klik **Tambah Akun**, lalu buat tiga akun demo berikut (simpan kata sandi di catatan pribadi/laporan UAS untuk diserahkan ke dosen):

| Role | Contoh Email Demo | Departemen | Cara Pembuatan |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin.demo@helpdesk.id` | Manajemen Sistem Informasi | Dibuat oleh Admin melalui menu **Kelola Pengguna -> Tambah Akun** (Role: `Admin`) |
| **Helpdesk** | `helpdesk.demo@helpdesk.id` | Tim IT Support | Dibuat oleh Admin melalui menu **Kelola Pengguna -> Tambah Akun** (Role: `Helpdesk`) |
| **User** | `user.demo@helpdesk.id` | Mahasiswa / Karyawan | Dibuat melalui menu **Kelola Pengguna** atau langsung daftar mandiri melalui tab **Daftar User** di halaman Login |

*(Alternatif melalui Firebase Console: Anda juga dapat membuat user di **Authentication -> Users -> Add user**, lalu menambahkan dokumen profilnya di Firestore collection `users/{UID}` dengan field `uid`, `name`, `email`, `department`, `role`, `active: true`, `createdAt`, `updatedAt`.)*

---

## 5. Panduan Hosting Online (Firebase Hosting - Gratis)

File `firebase.json` sudah disiapkan agar aplikasi React + Vite ini bisa langsung di-deploy ke **Firebase Hosting** (gratis):

1. Pasang Firebase CLI (jika belum ada):
   ```bash
   npm install -g firebase-tools
   ```
2. Login ke akun Google Firebase Anda:
   ```bash
   firebase login
   ```
3. Hubungkan folder lokal ke project Firebase:
   ```bash
   firebase use gen-lang-client-0317345494
   ```
4. Build aplikasi produksi:
   ```bash
   npm run build
   ```
5. Deploy ke Firebase Hosting:
   ```bash
   firebase deploy --only hosting
   ```
6. Setelah selesai, terminal akan menampilkan URL publik aplikasi (misalnya `https://gen-lang-client-0317345494.web.app`).
7. **Penting**: Buka **Firebase Console -> Authentication -> Settings -> Authorized domains**, pastikan domain hosting Anda (`gen-lang-client-0317345494.web.app` atau domain Vercel/Netlify jika memakai layanan lain) sudah masuk daftar agar login Google & Email berfungsi normal.

---

## 6. Skenario & Dokumentasi Pengujian Fitur

Lakukan pengujian berurutan berikut untuk memverifikasi seluruh alur sistem:

| No | Skenario Pengujian | Aktor | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| 1 | Login dengan email & password / Google | Semua Role | User masuk ke Dashboard User, Helpdesk ke Dashboard Helpdesk, Admin ke Dashboard Admin. |
| 2 | Registrasi akun baru | User | Akun baru otomatis mendapat role `user` dan masuk ke Dashboard User. |
| 3 | Membuat tiket baru | User | Form tervalidasi (`Hardware/Software/Network/Account/Other`, `Low/Medium/High/Urgent`), tiket berstatus `Open` tersimpan di Firestore dengan nomor unik `TIK-2026-XXXX`. |
| 4 | Tutup & buka ulang browser | User | Data tiket tetap muncul dari Cloud Firestore (bukan data dummy lokal). |
| 5 | Melihat tiket masuk & ambil tiket | Helpdesk | Tiket `Open` muncul di Dashboard Helpdesk; klik **Ambil Tiket** mengubah status menjadi `In Progress` dan mencatat nama teknisi. |
| 6 | Memberikan tanggapan & ubah status | Helpdesk | Tanggapan tersimpan ke subkoleksi `responses`, status dapat diubah ke `Resolved` / `Closed` disertai catatan penyelesaian. |
| 7 | Memantau perubahan status & tanggapan | User | User melihat status terbaru dan tanggapan Helpdesk secara langsung di halaman **Detail Tiket**. |
| 8 | Melihat semua tiket, statistik, & aktivitas | Admin | Admin melihat seluruh tiket, grafik kategori, log aktivitas sistem, serta dapat melihat detail dan mengubah status tiket. |
| 9 | Mengelola akun pengguna & Helpdesk | Admin | Admin dapat menambah akun baru, mengubah role (`User`/`Helpdesk`/`Admin`), dan menonaktifkan/mengaktifkan akun (tidak dapat mengubah role diri sendiri). |
| 10 | Logout | Semua Role | Klik **Keluar Akun** mengakhiri sesi Firebase Auth dan mengembalikan ke halaman Login. |
