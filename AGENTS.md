# AGENTS.md

Dokumen ini adalah aturan kerja untuk setiap agent yang mengembangkan SI-KPP, dari repositori kosong sampai sistem siap dipakai. Aturan di sini berlaku untuk setiap sesi, termasuk sesi yang dimulai lagi di mesin lain, dan tidak boleh diabaikan demi kecepatan.

Sumber kebenaran fitur adalah `README.md` (dokumen spesifikasi SI-KPP). Jika `README.md` dan `AGENTS.md` bertentangan, berhenti dan tanyakan kepada pemilik proyek sebelum menulis kode.

---

## 1. Prinsip Tertinggi

Prinsip ini tidak bisa ditawar. Jika sebuah keputusan melanggar salah satunya, keputusan itu ditolak.

1. **Berfungsi penuh atau tidak dikerjakan.** Tidak ada stub, placeholder, `TODO` yang menggantikan logika, tombol dekoratif, atau data dummy yang disajikan sebagai data nyata.
2. **Satu fitur selesai dalam satu waktu.** Fitur dianggap selesai hanya jika memenuhi definisi selesai di bagian 16.
3. **Tidak ada dokumentasi berlebihan.** Dokumentasi yang dibuat hanya `README.md` (dari pemilik), `AGENTS.md` ini, dan `docs/decisions.md` untuk keputusan arsitektur. Dilarang membuat dokumen laporan, ringkasan progres, atau panduan yang tidak diminta.
4. **Tidak ada folder kosong.** Folder dibuat bersamaan dengan file pertama yang berisi implementasi.
5. **Aturan bisnis tidak di-hardcode.** Tarif, satuan, periode, jatuh tempo, denda, jabatan, role, dan parameter lain tersimpan di database dan dikelola dari Dashboard Pengurus.
6. **Konsisten lintas lingkungan.** Semua pengembangan dapat dijalankan ulang di mesin baru dengan satu perintah setup, tanpa pengetahuan lisan.

---

## 2. Stack Teknologi (Tetap)

Stack ini adalah keputusan final. Mengubahnya membutuhkan persetujuan pemilik dan pencatatan di `docs/decisions.md`.

| Lapisan | Pilihan |
|---|---|
| Framework | Next.js (App Router), TypeScript strict |
| UI | Tailwind CSS, komponen dasar dari Radix UI, dibungkus di `components/ui` |
| Validasi | Zod, skema yang sama dipakai di form dan server |
| Database | PostgreSQL 16 |
| ORM dan migrasi | Drizzle ORM dan drizzle-kit |
| Antrean dan jadwal | pg-boss (berbasis PostgreSQL, tanpa Redis) |
| Autentikasi | Sesi cookie HttpOnly, hash PIN dan password dengan Argon2id |
| PDF | `@react-pdf/renderer` |
| Excel | `exceljs` |
| QR | `qrcode` untuk membuat gambar, `html5-qrcode` untuk pemindaian kamera |
| Uji | Vitest untuk modul, Playwright untuk alur end-to-end |
| Paket manajer | pnpm |
| Runtime | Node.js 22 LTS |

Tidak diperbolehkan menambah library baru tanpa alasan tertulis di `docs/decisions.md`. Setiap library harus memiliki fungsi yang tidak bisa dipenuhi oleh stack yang sudah ada.

---

## 3. Bahasa dan Penamaan

**Kode menggunakan bahasa Inggris. Tampilan untuk pengguna menggunakan bahasa Indonesia.**

Glosarium domain yang wajib dipakai secara konsisten:

| Istilah Indonesia | Identifier di kode |
|---|---|
| Warga (calon atau anggota) | `member` |
| Pelanggan (rumah yang dilayani) | `customer` |
| Rumah | `household` |
| Petugas | `officer` |
| Pengurus | `board` (pengguna dengan akses dashboard) |
| Permohonan pendaftaran | `registration` |
| Pengangkutan sampah | `pickup` |
| Pengumpulan limbah | `collection` |
| Jenis limbah | `waste_type` |
| Tarif | `tariff` |
| Tagihan | `bill` |
| Pembayaran | `payment` |
| Kontribusi warga | `contribution` |
| Pemasukan dan pengeluaran | `ledger_entry` |
| Aset | `asset` |
| Kendaraan | `vehicle` |
| Pengaduan | `complaint` |
| Mitra | `partner` |

### Aturan penamaan file dan folder

- Semua file dan folder memakai **kebab-case huruf kecil**: `collection-service.ts`, `payment-form.tsx`, `waste-types/`.
- Komponen React diekspor dengan **PascalCase**, tetapi nama filenya tetap kebab-case: file `payment-form.tsx` mengekspor `PaymentForm`.
- Dilarang memakai nama generik atau sementara: `utils2`, `new`, `final`, `temp`, `copy`, `misc`, `helpers`, `stuff`, `test1`.
- Dilarang membuat file `index.ts` sebagai barrel hanya untuk re-export. Impor langsung ke file sumbernya.
- Satu file satu tanggung jawab. Jika file melewati sekitar 300 baris, pecah berdasarkan tanggung jawab.
- Nama tabel database memakai **snake_case jamak**: `members`, `collection_items`, `tariff_versions`.
- Nama kolom database memakai snake_case. Nama route URL memakai kebab-case bahasa Inggris: `/portal/bills`, `/dashboard/waste-types`.
- Permission memakai format `domain.action`, persis seperti daftar di `README.md`: `member.approve`, `finance.verify`.

---

## 4. Struktur Repositori

Struktur ini adalah target. Folder dibuat saat dibutuhkan, bukan semua di awal.

```
si-kpp/
├─ app/
│  ├─ (public)/                 halaman publik tanpa login
│  ├─ (auth)/sign-in/           satu form login universal
│  ├─ portal/                   Portal Warga
│  ├─ field/                    Aplikasi Petugas (mobile-first)
│  ├─ dashboard/                Dashboard Pengurus
│  └─ api/                      route handler: unduhan PDF/Excel, gambar QR
├─ modules/                     logika bisnis per domain
│  └─ <domain>/
│     ├─ actions.ts             server actions (pintu masuk dari UI)
│     ├─ queries.ts             pembacaan data
│     ├─ service.ts             aturan bisnis dan transaksi database
│     ├─ schema.ts              skema Zod
│     └─ components/            komponen khusus domain
├─ server/
│  ├─ db/                       klien, transaksi, skema tabel
│  ├─ auth/                     sesi, kredensial, throttle
│  ├─ rbac/                     daftar permission, requirePermission, ownership
│  ├─ audit/                    pencatatan audit
│  ├─ config/                   pembacaan konfigurasi dinamis dengan tanggal efektif
│  ├─ jobs/                     definisi job pg-boss
│  └─ storage/                  penyimpanan bukti dan dokumen
├─ worker/
│  └─ index.ts                  proses terpisah untuk antrean dan jadwal
├─ components/
│  ├─ ui/                       primitif desain (tombol, sheet, segmented control)
│  └─ shared/                   tabel, filter, status badge, state kosong
├─ lib/                         fungsi murni: format rupiah, tanggal, token QR
├─ design/
│  └─ tokens.css                satu-satunya sumber warna, tipografi, spasi, radius
├─ drizzle/                     skema dan migrasi
├─ tests/
│  ├─ unit/                     aturan bisnis
│  └─ e2e/                      alur pengguna
├─ docker/
│  ├─ Dockerfile
│  └─ compose.yaml
├─ scripts/
│  ├─ setup.sh                  membuat .env dengan secret acak, satu perintah
│  └─ backup.sh                 pg_dump ke luar kontainer
├─ docs/
│  └─ decisions.md              catatan keputusan arsitektur
├─ middleware.ts                pengalihan cepat saja, bukan pemeriksaan akses
├─ .env.example
├─ AGENTS.md
└─ README.md
```

Route group `(public)`, `portal`, `field`, dan `dashboard` memisahkan tiga antarmuka. Ketiganya memakai backend, database, dan modul yang sama.

---

## 5. Konfigurasi Dinamis

Ini aturan paling penting untuk menjaga sistem tetap fleksibel.

- **Dilarang menulis angka atau teks bisnis di kode.** Contoh yang dilarang: `const FEE = 5000`, `if (role === "bendahara")`, `dueDay = 10`, `"Rp"` yang tersebar di banyak file.
- Semua nilai yang bisa berubah disimpan di tabel konfigurasi, dikelola lewat Dashboard Pengurus, dan dibaca melalui `server/config/`.
- Konfigurasi yang punya masa berlaku memakai **versi dengan `effective_from`**. Tarif baru tidak mengubah tarif lama. Pembacaan selalu menerima tanggal, misalnya `getActiveTariff(serviceId, date)`.
- Setiap perubahan konfigurasi:
  - divalidasi dengan Zod,
  - mencatat pengguna dan waktu,
  - masuk ke audit log dengan nilai sebelum dan sesudah,
  - hanya bisa dilakukan oleh pengguna yang memiliki permission `configuration.update`.
- Nilai wajib yang belum dikonfigurasi membuat transaksi ditolak dengan pesan yang jelas, misalnya "Tarif untuk layanan ini belum diatur". Sistem tidak boleh memakai nilai cadangan diam-diam.
- Daftar role, permission, jabatan, jenis layanan, jenis limbah, satuan, dan kategori transaksi berasal dari tabel. Seed awal hanya mengisi data pertama kali.

---

## 6. Aturan Data dan Transaksi

- **Uang disimpan sebagai `bigint` dalam rupiah penuh.** Dilarang memakai `float` atau `double` untuk uang.
- **Kuantitas berat memakai `numeric(12,3)`** untuk kilogram, dan integer untuk satuan jumlah.
- **Waktu disimpan sebagai `timestamptz` UTC.** Tampilan selalu memakai zona `Asia/Jakarta`. Jadwal, jatuh tempo, dan laporan harian dihitung dalam zona ini.
- **Snapshot wajib.** Setiap transaksi (pengangkutan, pengumpulan limbah, tagihan, pembayaran) menyimpan tarif, satuan, harga, dan konfigurasi yang berlaku saat transaksi dibuat. Perubahan tarif berikutnya tidak boleh mengubah transaksi lama.
- **Nilai kontribusi dihitung di server:** `Nilai Kontribusi = Kuantitas × Harga Satuan`, dengan harga dari snapshot.
- **Transaksi dibungkus database transaction.** Perubahan yang terdiri dari beberapa tabel harus berhasil seluruhnya atau dibatalkan seluruhnya.
- **Pencegahan transaksi ganda:**
  - Form pencatatan membawa idempotency key yang dibuat klien.
  - Kolom tersebut memiliki constraint `unique`.
  - Pengiriman ulang dengan key yang sama mengembalikan hasil yang sama, tidak membuat data baru.
- **Pembayaran transfer** berstatus `pending` sampai diverifikasi oleh pengguna dengan permission `finance.verify`. Dilarang menganggap transfer diterima sebelum verifikasi.
- **Status keberhasilan hanya setelah backend mengonfirmasi.** UI menampilkan status "menyimpan" sampai server membalas sukses. Jika koneksi putus, UI menampilkan status gagal atau belum pasti, bukan sukses.
- **Hapus data dilarang untuk transaksi.** Gunakan pembatalan dengan alasan, yang tetap tersimpan.
- **Denda** hanya dihitung jika aturan denda aktif di konfigurasi.

---

## 7. Autentikasi dan Hak Akses

### Login

- Satu halaman login universal. Dilarang menambahkan tab, dropdown jenis pengguna, atau halaman login terpisah.
- Sistem mengenali jenis akun dari identitas yang dimasukkan:
  - Nomor HP dengan PIN 6 digit untuk warga.
  - ID petugas dengan PIN untuk petugas.
  - ID pengguna dengan password untuk pengurus dan Super Admin.
- Setelah login, pengalihan ditentukan oleh permission dan role dari database, bukan dari input klien.
- Wajib ada pembatasan percobaan login, penguncian sementara, rotasi sesi, dan pencatatan login.
- Dilarang memakai email, OTP SMS, OTP WhatsApp, atau notifikasi eksternal sebagai autentikasi.
- Admin dapat mereset kredensial tetapi tidak dapat melihat PIN atau password. Setelah reset, pengguna wajib membuat kredensial baru.

### Hak akses

- **Setiap action dan route handler yang dilindungi memanggil `requirePermission("...")` di baris pertama.** Pemeriksaan di middleware atau penyembunyian menu tidak dianggap sebagai keamanan.
- **Pemeriksaan kepemilikan:** warga hanya dapat membaca data miliknya. Gunakan `ownership.ts` untuk memastikan `member_id` cocok dengan sesi.
- **Role dan permission adalah data.** Tidak ada cek `if (role === "...")` di kode. Cek selalu berdasarkan permission.
- Satu pengguna boleh memiliki lebih dari satu role.
- Setiap perubahan role dan permission masuk ke audit.

---

## 8. Backend dan Server Actions

- Alur wajib: **UI → action → service → database**. Komponen tidak berisi logika bisnis, dan tidak boleh memanggil database langsung.
- Action selalu menerima input yang divalidasi Zod di sisi server, walaupun form sudah divalidasi di klien.
- Action mengembalikan hasil bertipe (`{ ok: true, data }` atau `{ ok: false, error: { code, message } }`). Dilarang melempar error mentah ke UI.
- Setiap mutasi yang penting menulis audit log di dalam transaction yang sama.
- Pekerjaan berat (ekspor laporan, notifikasi, denda otomatis, pembuatan QR massal) dikirim ke pg-boss dan dijalankan oleh proses `worker/`. Tidak dijalankan di request.
- Jadwal (misalnya tagihan bulanan dan pengecekan jatuh tempo) didaftarkan sebagai job berulang di worker, dengan zona waktu `Asia/Jakarta`.

---

## 9. Frontend dan Desain

### Arah visual: gaya Apple modern

Tujuan: tampilan terasa tenang, rapi, dan presisi, bukan seperti template admin atau hasil generator AI.

**Wajib:**
- **Tipografi:** stack sistem `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui`. Judul halaman besar dan tebal, label kecil dengan tracking sedikit lebih lebar, angka memakai `font-variant-numeric: tabular-nums` untuk nominal dan tabel.
- **Warna:** netral abu-abu hangat atau dingin dengan satu warna aksen. Warna semantik (sukses, peringatan, bahaya) hanya untuk status. Dukung mode terang dan gelap lewat token, bukan dengan menimpa kelas manual.
- **Permukaan:** kartu dengan radius 16–20 px, border hairline 0.5 px, bayangan sangat halus, dan panel kaca (`backdrop-filter: blur`) untuk toolbar dan sheet.
- **Spasi:** grid 8 px. Ruang kosong lebih banyak daripada kepadatan template admin.
- **Navigasi:** sidebar ringan di dashboard, bottom tab bar di Aplikasi Petugas, large title yang mengecil saat scroll di perangkat seluler.
- **Komponen:** segmented control untuk filter, sheet dari bawah di mobile, modal yang muncul di tengah di desktop, toggle gaya iOS, tombol dengan state tekan (`scale` 0.98).
- **Ikon:** satu set ikon garis tipis yang konsisten (misalnya Lucide dengan stroke 1.5). Dilarang memakai emoji sebagai ikon UI.
- **Gerak:** transisi 200–300 ms dengan easing lembut (`cubic-bezier(0.32, 0.72, 0, 1)`). Wajib menghormati `prefers-reduced-motion`.

**Dilarang:**
- Gradien ungu-biru dan hero besar dengan ilustrasi generik.
- Kartu dengan `shadow-lg` dan `rounded-xl` yang sama di setiap tempat.
- Warna default Tailwind yang dibiarkan apa adanya (`blue-500` sebagai tombol di mana-mana).
- Emoji di judul, tombol, atau status.
- Teks placeholder seperti "Lorem ipsum", "Welcome to", atau "Your amazing dashboard".
- Ikon kotak kosong atau gambar stok sebagai pengganti data.
- Angka atau grafik yang tidak berasal dari database.

Semua nilai desain (warna, radius, bayangan, durasi, font) hanya didefinisikan di `design/tokens.css`. Komponen memakai variabel, bukan nilai langsung.

### Aturan komponen dan halaman

- Setiap halaman memiliki **empty state**, **loading state**, dan **error state** yang nyata. Empty state menjelaskan langkah berikutnya, bukan hanya teks "Tidak ada data".
- Setiap tombol harus memanggil action sungguhan. Tombol yang belum berfungsi tidak boleh ditampilkan.
- Tabel memiliki pencarian, filter, dan pengurutan yang bekerja pada data server.
- Form menunjukkan pesan validasi di bawah field dalam bahasa Indonesia yang jelas.
- Aplikasi Petugas diuji pada viewport 390 px. Portal Warga diuji pada desktop dan seluler. Dashboard diuji pada desktop dan tablet.
- Uji kontras minimal WCAG AA dan navigasi keyboard untuk setiap komponen interaktif.

---

## 10. Database dan Migrasi

- Semua perubahan skema lewat **drizzle-kit migration**. Dilarang mengubah database secara manual di luar migrasi.
- Setiap migrasi harus bisa dijalankan ulang di database kosong dan di database yang sudah ada datanya.
- Dilarang mengedit migrasi yang sudah pernah dijalankan. Buat migrasi baru.
- Setiap tabel transaksi memiliki kolom `created_at`, `created_by`, dan kolom untuk snapshot yang relevan.
- Foreign key wajib. Index wajib untuk kolom yang dipakai filter laporan dan pencarian.
- Seed awal (role, permission, jenis limbah contoh, Super Admin) berjalan idempoten: aman dijalankan berkali-kali.
- Data contoh untuk pengembangan dipisah dari seed produksi, dan tidak pernah dijalankan otomatis di produksi.

---

## 11. Audit

- Setiap perubahan konfigurasi, transaksi, verifikasi pembayaran, perubahan hak akses, persetujuan pendaftaran, dan aktivitas admin menghasilkan entri audit.
- Entri audit berisi: pengguna, jenis aksi, entitas, ID entitas, waktu, nilai sebelum, nilai sesudah, dan alasan jika wajib.
- Tabel audit hanya bisa ditambah. Tidak ada endpoint atau halaman untuk mengubah atau menghapus audit.
- Halaman audit di dashboard dapat difilter dan diekspor, dengan permission `audit.view`.

---

## 12. Keamanan

- Hash PIN dan password dengan Argon2id. Jangan pernah menyimpan atau mencatat PIN atau password dalam bentuk apa pun, termasuk di log.
- Token QR adalah string acak panjang yang tidak memuat data pribadi. Token bisa dinonaktifkan dan diterbitkan ulang, dan setiap pemindaian dicatat.
- Pemindaian hanya dapat dilakukan oleh petugas yang sudah masuk.
- Unggahan (bukti transfer, lampiran pengaduan, dokumen arsip) divalidasi tipe dan ukurannya di server, disimpan di luar folder publik, dan hanya bisa diakses oleh pengguna yang berhak.
- Cookie sesi: `HttpOnly`, `Secure` di produksi, `SameSite=Lax`.
- Header keamanan dasar aktif (CSP yang masuk akal, `X-Content-Type-Options`, `Referrer-Policy`).
- Tidak ada rahasia di repositori. `.env` di `.gitignore`. Rahasia dibuat oleh `scripts/setup.sh`.
- Pesan error ke pengguna tidak membocorkan detail internal (stack trace, query, nama tabel).

---

## 13. Docker dan Deployment

Tujuan: satu perintah menjalankan seluruh sistem di server baru.

```bash
./scripts/setup.sh      # membuat .env dengan secret acak
docker compose -f docker/compose.yaml up -d --build
```

### Layanan di compose

- `db`: PostgreSQL 16 dengan volume bernama.
- `migrate`: satu kali jalan, menjalankan migrasi, lalu selesai. `app` dan `worker` menunggu layanan ini selesai.
- `app`: Next.js dalam mode produksi, dengan health check di `/api/health`.
- `worker`: proses pg-boss dari image yang sama.

### Aturan

- Image dibangun dengan multi-stage build. Image akhir tidak berisi source, dev dependency, atau file `.env`.
- Container berjalan sebagai user non-root.
- Penyimpanan file (bukti transfer, dokumen) memakai volume bernama yang terdokumentasi di `.env.example`.
- Zona waktu container: `TZ=Asia/Jakarta`.
- `scripts/backup.sh` membuat `pg_dump` terkompresi ke folder yang dapat dikonfigurasi. Jadwalnya dapat diatur lewat cron di host.
- Port dan domain diatur lewat `.env`. Tidak ada nilai yang harus diedit di file compose untuk deployment biasa.
- `.env.example` hanya berisi variabel yang benar-benar dipakai, masing-masing dengan komentar satu baris.

---

## 14. Proses Kerja Agent

### Sebelum menulis kode

1. Baca `AGENTS.md` ini dan `README.md`.
2. Periksa keadaan repositori: struktur, migrasi yang sudah ada, seed, dan `docs/decisions.md`.
3. Tentukan fase dan fitur yang sedang dikerjakan. Kerjakan sesuai urutan fase di bagian 15.
4. Jika ada ambiguitas aturan bisnis, tanyakan kepada pemilik proyek sebelum membuat asumsi. Jika pertanyaan tidak bisa menunggu, catat asumsi di `docs/decisions.md` dan tandai dengan jelas.

### Urutan pengerjaan satu fitur

1. **Skema**: tabel, constraint, index, dan migrasi.
2. **Aturan bisnis**: `service.ts` dengan unit test untuk kasus normal dan kasus gagal.
3. **Permission**: tambahkan permission ke seed dan `requirePermission` di action.
4. **Action dan query**: validasi Zod, hasil bertipe, audit.
5. **Antarmuka**: halaman, state kosong, loading, error, dan mode gelap.
6. **Uji alur**: skenario end-to-end untuk pengguna dengan permission dan tanpa permission.
7. **Verifikasi manual**: buka di browser, lakukan alur sebenarnya, cek data di database.

### Perintah verifikasi wajib sebelum menyatakan selesai

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
docker compose -f docker/compose.yaml up -d --build
```

Semua harus lolos. Jika ada yang gagal, perbaiki sebelum melanjutkan ke fitur berikutnya.

### Cara melapor di akhir setiap pekerjaan

Laporan singkat, berisi:
- Fitur apa yang sekarang berfungsi, dan bagaimana menguji secara manual.
- Apa yang sudah diuji otomatis dan manual.
- Apa yang belum selesai, dinyatakan terang-terangan. Jangan menyembunyikan kekurangan.
- Keputusan baru yang diambil, dan apakah sudah dicatat di `docs/decisions.md`.

Tidak perlu menjelaskan setiap langkah yang sudah dikerjakan.

---

## 15. Urutan Fase

Fase berikutnya hanya dimulai jika fase sebelumnya sudah lolos definisi selesai.

1. **Fondasi**: struktur, konfigurasi dinamis dasar, login universal, role dan permission, pengaturan sistem, audit dasar, halaman publik, Docker.
2. **Administrasi dan pelanggan**: pendaftaran warga, persetujuan, data warga, rumah, pelanggan, ID pelanggan, QR Code.
3. **Operasional lapangan**: manajemen petugas, wilayah, jadwal, penugasan, pengangkutan, pengumpulan limbah, riwayat aktivitas, Aplikasi Petugas.
4. **Keuangan**: tagihan, pembayaran tunai dan transfer, verifikasi, kontribusi, buku kas, pemasukan dan pengeluaran.
5. **Pendukung**: inventaris, kendaraan dan BBM, pengaduan, arsip dokumen, kemitraan, notifikasi internal.
6. **Laporan dan penyempurnaan**: dashboard analitik, laporan dengan filter, ekspor PDF dan Excel, uji menyeluruh, penyempurnaan keamanan.

Urutan dapat berubah jika ada ketergantungan, tetapi perubahan urutan dicatat di `docs/decisions.md`.

---

## 16. Definisi Selesai

Sebuah fitur hanya boleh disebut selesai jika seluruh poin berikut terpenuhi:

- [ ] Antarmuka tersedia, sesuai desain di bagian 9, dan dapat dipakai dari awal sampai akhir.
- [ ] Proses backend berjalan dan data tersimpan di database.
- [ ] Data yang tampil kembali berasal dari database, bukan dari konstanta.
- [ ] Validasi di server sudah ada.
- [ ] Permission diuji: pengguna yang berhak berhasil, pengguna yang tidak berhak ditolak.
- [ ] Kondisi gagal ditangani dengan pesan yang jelas, termasuk koneksi putus.
- [ ] Audit tercatat untuk aksi penting.
- [ ] Konfigurasi yang dipakai dapat diubah dari dashboard tanpa mengubah kode.
- [ ] Tidak ada stub, TODO yang menggantikan logika, tombol dekoratif, atau data simulasi.
- [ ] Lolos seluruh perintah verifikasi di bagian 14.
- [ ] Sudah berjalan di Docker.

---

## 17. Larangan Mutlak

- Membuat stub atau fungsi kosong dan menyatakannya selesai.
- Menampilkan data dummy atau angka simulasi sebagai data nyata.
- Menambahkan tombol, menu, atau halaman yang belum berfungsi.
- Membuat folder atau file kosong untuk "nanti".
- Membuat dokumen ringkasan progres, laporan, atau panduan yang tidak diminta.
- Menulis angka tarif, nama role, jatuh tempo, atau teks bisnis di kode.
- Memeriksa akses hanya di UI atau middleware.
- Menganggap transaksi berhasil sebelum backend mengonfirmasi.
- Menyimpan rahasia, PIN, atau password dalam kode, log, atau repositori.
- Mengedit migrasi yang sudah pernah dijalankan.
- Menghapus data transaksi secara permanen.
- Menambah library baru tanpa alasan tertulis.
- Mengganti stack di bagian 2 tanpa persetujuan dan catatan di `docs/decisions.md`.

---

## 18. Pemeliharaan AGENTS.md

- `AGENTS.md` diperbarui setiap kali ada keputusan yang mengubah cara kerja. Perubahan kecil langsung ditulis di sini, bukan di dokumen lain.
- Keputusan arsitektur yang penting dicatat di `docs/decisions.md` dengan format: tanggal, keputusan, alasan, dan dampak.
- Saat berpindah lingkungan atau mesin baru, agent wajib membaca `AGENTS.md`, `docs/decisions.md`, dan menjalankan `./scripts/setup.sh` sebelum menyentuh kode.
- Jika kode dan `AGENTS.md` bertentangan, perbaiki kode agar sesuai aturan, atau ubah `AGENTS.md` jika keputusan memang berubah, dengan catatan di `docs/decisions.md`. Jangan membiarkan keduanya berbeda.

---

## 19. Checklist Awal Repositori

Dijalankan sekali saat repositori masih berisi README saja:

1. Inisialisasi proyek Next.js dengan TypeScript strict, App Router, dan pnpm.
2. Pasang Tailwind, Drizzle, Zod, Vitest, Playwright, dan ESLint sesuai bagian 2.
3. Buat `design/tokens.css` dan terapkan ke layout root.
4. Buat `server/db` dan migrasi pertama: tabel `users`, `roles`, `permissions`, `role_permissions`, `user_roles`, `audit_logs`, `settings`.
5. Buat seed idempoten: role awal dan permission dari `README.md` bagian 6.
6. Buat halaman login universal dengan throttle dan sesi.
7. Buat `middleware.ts` (pengalihan) dan `requirePermission`.
8. Buat `docker/Dockerfile`, `docker/compose.yaml`, `scripts/setup.sh`, dan `/api/health`.
9. Buat `docs/decisions.md` dengan keputusan stack pertama.
10. Jalankan seluruh perintah verifikasi di bagian 14. Fase 1 dimulai setelah semua lolos.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
