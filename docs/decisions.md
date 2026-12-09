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

## 2026-12-08 - Serah terima reset kredensial secara langsung

**Keputusan:** Admin yang memiliki `user.manage` mengonfirmasi verifikasi identitas secara langsung, lalu menyerahkan perangkat kepada pengguna untuk membuat PIN atau password baru. Token reset acak disimpan dalam bentuk hash di database, berlaku selama 15 menit, hanya dapat digunakan sekali, dan dikirim melalui cookie HttpOnly dengan cakupan route reset. Seluruh sesi akun dicabut saat reset dimulai.

**Alasan:** Alur ini mengikuti pemulihan akun pada README tanpa email atau OTP dan mencegah admin mengetahui kredensial baru.

**Dampak:** Login akun diblokir selama reset aktif. Penyelesaian mencatat audit tanpa token atau nilai kredensial dan mengarahkan pengguna ke halaman masuk.

## 2026-12-09 - Pendaftaran dan persetujuan warga

**Keputusan:** Pendaftaran warga disimpan sebagai permohonan idempotent dengan PIN Argon2id, nomor telepon, nama, dan alamat. Persetujuan berjalan dalam transaksi database dan sekaligus membuat member, household, customer, akun pengguna, role `Warga/Pelanggan`, serta audit. Status dan penolakan disimpan pada permohonan.

**Alasan:** Alur ini memenuhi pendaftaran mandiri dan mencegah persetujuan ganda, permohonan duplikat, atau akun pelanggan yang dibuat tanpa seluruh data terkait.

**Dampak:** Nomor telepon unik dijaga untuk anggota dan akun. Persetujuan hanya dapat dilakukan oleh permission `member.approve`; permohonan ditolak wajib memiliki alasan. Kode pelanggan dibuat acak oleh server dan disimpan sebagai identitas unik.

## 2026-12-09 - QR pelanggan berbasis token acak

**Keputusan:** QR pelanggan dibuat dari token acak yang tidak memuat identitas pribadi. Hanya hash SHA-256 token yang disimpan. Token lama dapat dinonaktifkan dan diterbitkan ulang; pemindaian oleh petugas dicatat dalam tabel audit pemindaian QR. Pembuatan QR menggunakan library `qrcode` dan pemindaian kamera memakai `html5-qrcode` jika digabungkan pada antarmuka lapangan.

**Alasan:** Library QR sudah ditetapkan oleh stack proyek dan pemisahan token dari identitas menjaga privasi serta memungkinkan pencabutan QR.

**Dampak:** Paket `qrcode` dan `html5-qrcode` ditambahkan sebagai dependency stack yang telah disetujui. Tampilan warga hanya dapat membaca QR miliknya, sedangkan aksi QR petugas mensyaratkan permission operasional.

## 2026-12-09 - Pengangkutan sampah berbasis transaksi

**Keputusan:** Status pengangkutan disimpan sebagai data aktif di tabel `pickup_statuses` dan dipilih petugas berdasarkan data database. Setiap pencatatan menyimpan snapshot kode pelanggan, nama warga, alamat, nama status, petugas, waktu, dan idempotency key; pengiriman ulang mengembalikan pencatatan yang sama.

**Alasan:** Snapshot mempertahankan riwayat meskipun data pelanggan atau konfigurasi berubah, sementara idempotency mencegah pencatatan ganda akibat koneksi terputus atau pengiriman ulang.

**Dampak:** Pencatatan mensyaratkan permission `collection.create`, riwayat petugas tersedia di `/field`, dan riwayat warga tersedia di `/portal`. Data penting dicatat dalam transaksi database bersamaan dengan audit.

## 2026-12-09 - Kontribusi limbah berbasis snapshot tarif

**Keputusan:** Jenis limbah dan satuannya disimpan sebagai data aktif; harga satuan memakai versi `effective_from` dan disimpan sebagai rupiah penuh `bigint`. Kuantitas disimpan sebagai `numeric(12,3)`, sedangkan tiap item pengumpulan menyimpan nama, satuan, kuantitas, harga, dan kontribusi snapshot.

**Alasan:** Harga lama tidak boleh berubah oleh konfigurasi baru, dan kontribusi harus dihitung deterministik di server sebagai kuantitas dikalikan harga satuan.

**Dampak:** Pengumpulan mensyaratkan permission `collection.create`; konfigurasi jenis limbah dan tarif dikelola oleh permission `waste.create` dan `waste.update`. Transaksi idempotent membuat collection dan collection_items dalam satu database transaction beserta audit.

## 2026-12-09 - Tagihan layanan berbasis snapshot

**Keputusan:** Jenis layanan dan status tagihan disimpan sebagai data aktif di database. Tarif layanan memakai versi effective_from dan tagihan menyimpan jumlah, nama layanan, status, periode, jatuh tempo, serta idempotency key sebagai snapshot. Pembatalan dilakukan dengan status data dan alasan audit.

**Alasan:** Tarif berikutnya tidak boleh mengubah kewajiban lama, dan tagihan harus dapat dibatalkan tanpa menghapus transaksi.

**Dampak:** Pembuatan layanan, tarif, dan tagihan mensyaratkan `finance.create`; pembacaan mensyaratkan `finance.view`. Riwayat tagihan ditampilkan kepada pemilik pelanggan di Portal Warga.

## 2026-12-09 - Pembayaran lunas dan verifikasi transfer

**Keputusan:** Pembayaran per tagihan harus melunasi seluruh nominal snapshot. Petugas/pengurus dengan `finance.create` dapat mencatat pembayaran tunai (langsung lunas) atau transfer (menunggu verifikasi); warga pemilik tagihan dapat mengirim laporan transfer dari Portal Warga. Transfer hanya mengubah tagihan menjadi lunas setelah pengurus dengan `finance.verify` menyetujui. Penolakan dan pembatalan memerlukan alasan, dan pembayaran tidak dihapus.

**Alasan:** README mensyaratkan dukungan tunai dan transfer, serta melarang transfer dianggap diterima sebelum verifikasi. Pemilik proyek memilih pembayaran lunas dan pelaporan transfer warga untuk alur awal.

**Dampak:** Riwayat pembayaran dan status disimpan di PostgreSQL dengan snapshot nominal/status dan audit dalam transaksi. Bukti transfer dibatasi 5 MiB, diperiksa berdasarkan signature JPEG/PNG/PDF, disimpan pada volume privat, dan hanya dapat diunduh oleh pemilik tagihan atau pengguna dengan permission keuangan. Server Action mengizinkan payload sampai 6 MiB agar unggahan valid dapat diproses.
