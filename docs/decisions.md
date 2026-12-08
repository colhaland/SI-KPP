# Keputusan Arsitektur

## 2026-12-08 - Stack fondasi SI-KPP

**Keputusan:** Menggunakan Next.js App Router, TypeScript strict, Tailwind CSS, Drizzle ORM, PostgreSQL 16, Zod, pg-boss, Vitest, Playwright, pnpm, dan pola deployment Docker sesuai AGENTS.md.

**Alasan:** Keputusan ini mengikuti sumber aturan proyek dan memastikan fondasi dapat dijalankan ulang di server baru.

**Dampak:** Semua modul berikutnya wajib menggunakan struktur, skema, audit, permission, dan mekanisme migrasi yang sama.

## 2026-12-08 - Login universal berbasis sesi

**Keputusan:** Menggunakan sesi cookie HttpOnly dengan token acak yang disimpan sebagai hash SHA-256, kredensial Argon2id, pembatasan percobaan login database, dan pengalihan berdasarkan permission.

**Alasan:** Membentuk autentikasi yang konsisten lintas Portal Warga, Aplikasi Petugas, dan Dashboard Pengurus tanpa mengandalkan role sebagai keputusan frontend.

**Dampak:** Semua route dan action terlindungi selanjutnya wajib memeriksa permission di backend serta mencatat aktivitas autentikasi dan administrasi.

## 2026-12-08 - Render halaman terautentikasi

**Keputusan:** Menggunakan dynamic rendering standar untuk halaman yang membaca sesi, tanpa Cache Components atau partial prefetching.

**Alasan:** Pembacaan cookie sesi menghasilkan `DYNAMIC_SERVER_USAGE` pada image produksi Docker ketika Cache Components aktif. Mode rendering standar membuat halaman privat berjalan per request dan lulus uji E2E di Docker.

**Dampak:** Route publik tetap dapat diprerender; route Portal, Field, dan Dashboard dirender dinamis sampai strategi caching yang kompatibel dengan autentikasi sesi diuji.

## 2026-12-08 - Ekspor audit melalui worker

**Keputusan:** Permintaan ekspor audit diproses oleh pg-boss pada layanan worker terpisah. File CSV disimpan pada volume Docker privat yang dibaca aplikasi hanya saat pengguna mengunduh ekspor miliknya.

**Alasan:** Ekspor dapat berisi riwayat dalam jumlah besar dan tidak boleh menahan request atau memakai memori aplikasi untuk seluruh file.

**Dampak:** Layanan app dan worker berbagi volume privat; status ekspor persisten disimpan di PostgreSQL dan unduhan mensyaratkan permission `audit.view` serta kepemilikan ekspor.

## 2026-12-08 - Menjaga administrator role terakhir

**Keputusan:** Perubahan assignment permission role, penugasan role ke pengguna, atau penonaktifan akun ditolak jika akan menghilangkan seluruh pengguna aktif yang memiliki permission `role.manage`. Pemeriksaan dan perubahan assignment dijalankan dalam transaksi yang diserialisasi dengan advisory lock yang sama. Pengguna tidak dapat menonaktifkan akunnya sendiri.

**Alasan:** Mencegah perubahan akses yang tidak dapat dipulihkan melalui antarmuka manajemen role.

**Dampak:** Setidaknya satu pengguna aktif harus tetap memiliki `role.manage`; perubahan yang melanggar aturan ini tidak disimpan dan tidak menghasilkan audit perubahan. Penonaktifan juga mencabut seluruh sesi aktif pengguna. Pengelolaan role pengguna mensyaratkan permission `user.manage` dan `role.manage`.
