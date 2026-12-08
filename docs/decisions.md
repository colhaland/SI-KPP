# Keputusan Arsitektur

## 2026-12-08 - Stack fondasi SI-KPP

**Keputusan:** Menggunakan Next.js App Router, TypeScript strict, Tailwind CSS, Drizzle ORM, PostgreSQL 16, Zod, pg-boss, Vitest, Playwright, pnpm, dan pola deployment Docker sesuai AGENTS.md.

**Alasan:** Keputusan ini mengikuti sumber aturan proyek dan memastikan fondasi dapat dijalankan ulang di server baru.

**Dampak:** Semua modul berikutnya wajib menggunakan struktur, skema, audit, permission, dan mekanisme migrasi yang sama.
