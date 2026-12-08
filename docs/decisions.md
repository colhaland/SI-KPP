# Keputusan Arsitektur

## 2026-12-08 - Stack fondasi SI-KPP

**Keputusan:** Menggunakan Next.js App Router, TypeScript strict, Tailwind CSS, Drizzle ORM, PostgreSQL 16, Zod, pg-boss, Vitest, Playwright, pnpm, dan pola deployment Docker sesuai AGENTS.md.

**Alasan:** Keputusan ini mengikuti sumber aturan proyek dan memastikan fondasi dapat dijalankan ulang di server baru.

**Dampak:** Semua modul berikutnya wajib menggunakan struktur, skema, audit, permission, dan mekanisme migrasi yang sama.

## 2026-12-08 - Login universal berbasis sesi

**Keputusan:** Menggunakan sesi cookie HttpOnly dengan token acak yang disimpan sebagai hash SHA-256, kredensial Argon2id, pembatasan percobaan login database, dan pengalihan berdasarkan permission.

**Alasan:** Membentuk autentikasi yang konsisten lintas Portal Warga, Aplikasi Petugas, dan Dashboard Pengurus tanpa mengandalkan role sebagai keputusan frontend.

**Dampak:** Semua route dan action terlindungi selanjutnya wajib memeriksa permission di backend serta mencatat aktivitas autentikasi dan administrasi.
