SOFTWARE REQUIREMENTS SPECIFICATION (SRS)

SI-KPP — SISTEM INFORMASI KELOMPOK PEMANFAAT DAN PEMELIHARA

Versi: 2.0
Status: Draft Spesifikasi Pengembangan
Jenis Sistem: Web-Based Operational Management System
Arsitektur: Modular Monolith
Pendekatan: Configuration-Driven System

---

1. TUJUAN DOKUMEN

Dokumen ini merupakan spesifikasi kebutuhan perangkat lunak untuk pengembangan SI-KPP.

Dokumen digunakan sebagai acuan implementasi bagi:

- Software Developer.
- Backend Engineer.
- Frontend Engineer.
- Database Engineer.
- UI/UX Designer.
- Quality Assurance.
- AI Coding Agent.

Setiap pihak yang terlibat dalam pengembangan wajib mengikuti ketentuan, struktur, batasan, dan perilaku sistem yang dijelaskan dalam dokumen ini.

Dokumen ini berfokus pada pembangunan platform website operasional. Dokumen ini tidak menetapkan identitas resmi, struktur organisasi, kebijakan, maupun ketentuan operasional suatu KPP.

2. DEFINISI DAN RUANG LINGKUP

2.1 Definisi Sistem

SI-KPP adalah platform website untuk mengelola aktivitas administrasi dan operasional Kelompok Pemanfaat dan Pemelihara.

Sistem menyediakan fasilitas untuk:

1. Mengelola data warga dan pelanggan.
2. Mengelola aktivitas pengangkutan sampah.
3. Mengelola pengumpulan dan pengolahan limbah.
4. Mengelola kontribusi warga.
5. Mengelola layanan operasional.
6. Mengelola tagihan dan pembayaran.
7. Mengelola keuangan.
8. Mengelola petugas dan penugasan.
9. Mengelola aset dan inventaris.
10. Mengelola pengaduan dan permintaan layanan.
11. Mengelola dokumen dan arsip.
12. Menyediakan laporan operasional dan keuangan.
13. Mengelola konfigurasi sistem.
14. Mencatat aktivitas dan perubahan data.

2.2 Prinsip Dasar Sistem

Sistem wajib menerapkan prinsip berikut:

A. Satu ekosistem

Seluruh antarmuka menggunakan satu backend, satu database utama, dan satu mekanisme autentikasi.

B. Configuration-driven

Aturan dan parameter operasional yang dapat berubah harus dikelola melalui Dashboard Admin, bukan ditulis permanen dalam source code.

C. Backend sebagai sumber kebenaran

Seluruh validasi, perhitungan transaksi, pemeriksaan permission, dan penyimpanan data dilakukan atau diverifikasi oleh backend.

D. Transaction integrity

Transaksi yang sudah tercatat harus memiliki identitas unik, riwayat, dan perlindungan dari duplikasi.

E. Auditability

Aktivitas penting harus dapat ditelusuri berdasarkan pengguna, waktu, tindakan, dan perubahan data.

F. Online-only

Sistem membutuhkan koneksi ke backend untuk menjalankan operasi yang mengubah data. Sistem tidak boleh menyatakan transaksi berhasil ketika backend tidak dapat mengonfirmasi penyimpanannya.

2.3 Ruang Lingkup

Termasuk dalam pengembangan

- Dashboard Pengurus/Admin.
- Antarmuka Petugas berbasis mobile.
- Portal Warga.
- Sistem autentikasi dan otorisasi.
- Sistem manajemen data.
- Modul operasional.
- Sistem transaksi.
- Sistem konfigurasi dinamis.
- Sistem laporan.
- Sistem audit.
- Sistem notifikasi internal.
- Database dan API.
- Deployment dan infrastruktur aplikasi.

Tidak termasuk dalam penetapan sistem

- Penentuan nama resmi KPP.
- Penentuan identitas organisasi.
- Penetapan struktur organisasi yang berlaku.
- Penentuan nominal tarif dan kontribusi.
- Penetapan jadwal atau periode operasional.
- Penetapan kebijakan denda.
- Penetapan ketentuan kerja sama.
- Penetapan kebijakan internal lainnya.

Hal-hal tersebut disediakan sebagai data konfigurasi yang dapat diisi dan dikelola administrator.

3. ARSITEKTUR APLIKASI

3.1 Struktur Antarmuka

SI-KPP memiliki tiga antarmuka utama.

A. Dashboard Pengurus

Antarmuka untuk administrator dan pengurus yang memiliki permission sesuai kewenangannya.

Fungsi:

- Dashboard statistik.
- Manajemen warga.
- Manajemen pelanggan.
- Manajemen petugas.
- Pengelolaan layanan.
- Pengelolaan transaksi.
- Pengelolaan keuangan.
- Pengelolaan aset.
- Pengelolaan konfigurasi.
- Pengelolaan pengguna dan permission.
- Audit log.
- Laporan.

B. Aplikasi Petugas

Antarmuka responsif yang dioptimalkan untuk smartphone.

Fungsi:

- Login petugas.
- Melihat penugasan.
- Melihat data pelanggan sesuai kewenangan.
- Memindai QR Code pelanggan.
- Mencatat pengangkutan.
- Mencatat pengumpulan limbah.
- Mencatat aktivitas lapangan.
- Melihat riwayat aktivitas.
- Mengirim laporan operasional.
- Melihat notifikasi internal.

C. Portal Warga

Antarmuka sederhana untuk pengguna warga/pelanggan.

Fungsi:

- Registrasi akun.
- Login.
- Melihat profil dan data rumah.
- Melihat QR Code pelanggan.
- Melihat riwayat layanan.
- Melihat tagihan.
- Melihat status pembayaran.
- Melihat riwayat kontribusi.
- Mengirim pengaduan atau permintaan layanan.
- Melihat notifikasi.
- Mengubah informasi akun yang diizinkan.

3.2 Arsitektur Teknis

Gunakan arsitektur Modular Monolith.

Komponen:

Komponen| Teknologi
Frontend| Next.js + TypeScript
UI| Tailwind CSS + shadcn/ui
Backend| NestJS + TypeScript
API| REST API
Database| PostgreSQL
ORM| Prisma
Authentication| Custom Authentication
Password/PIN Hash| Argon2id
Validation| Zod dan backend DTO validation
Form| React Hook Form
QR Generator| qrcode
QR Scanner| html5-qrcode
Charts| Recharts
PDF| PDFKit atau Puppeteer
Excel| ExcelJS
Deployment| Docker + Nginx
Server| Ubuntu VPS
Version Control| GitHub
CI/CD| GitHub Actions

Versi paket dan runtime harus dikunci melalui package manager dan lockfile. Penggunaan dependensi harus mempertimbangkan kompatibilitas dan keamanan.

3.3 Prinsip Komunikasi

Frontend tidak boleh mengakses database secara langsung.

Alur komunikasi:

1. Pengguna melakukan tindakan pada frontend.
2. Frontend mengirim request ke backend.
3. Backend memeriksa autentikasi.
4. Backend memeriksa permission.
5. Backend memvalidasi request.
6. Backend menjalankan business logic.
7. Backend melakukan transaksi database jika diperlukan.
8. Backend mengembalikan response.
9. Frontend menampilkan hasil berdasarkan response backend.

4. PENGGUNA, ROLE, DAN PERMISSION

4.1 Sistem Otorisasi

Gunakan Role-Based Access Control (RBAC) dengan permission granular.

Pemeriksaan permission wajib dilakukan di backend. Menyembunyikan tombol atau menu di frontend tidak dianggap sebagai mekanisme keamanan.

Satu pengguna dapat memiliki lebih dari satu role.

Role dan permission harus dapat dikelola melalui Dashboard Admin oleh pengguna yang berwenang.

4.2 Role Awal

Role berikut merupakan konfigurasi awal yang disediakan saat instalasi. Seluruhnya harus dapat dikelola melalui sistem.

Role| Fungsi
Super Admin| Mengelola konfigurasi inti, pengguna, role, permission, dan keamanan
Ketua KPP| Melakukan pengawasan dan persetujuan sesuai kewenangan
Sekretaris| Mengelola administrasi dan data warga
Bendahara| Mengelola tagihan, pembayaran, dan keuangan
Petugas Operasional| Menjalankan aktivitas lapangan sesuai penugasan
Warga/Pelanggan| Mengakses data dan layanan milik sendiri
Auditor/Pengawas| Mengakses data pemeriksaan secara read-only

Role awal tidak boleh menjadi batas permanen. Administrator yang memiliki kewenangan dapat menambah, mengubah, atau menonaktifkan role sesuai aturan keamanan sistem.

4.3 Permission

Permission disimpan sebagai data dan dapat dikelola melalui Dashboard Admin.

Contoh permission awal:

Data warga

- member.view
- member.create
- member.update
- member.delete
- member.approve
- member.reject

Pengangkutan

- collection.view
- collection.create
- collection.update
- collection.verify
- collection.correct
- collection.cancel

Limbah

- waste.view
- waste.create
- waste.update
- waste.verify
- waste.correct

Keuangan

- finance.view
- finance.create
- finance.update
- finance.verify
- finance.export

Pembayaran

- payment.view
- payment.create
- payment.verify
- payment.cancel

Konfigurasi

- configuration.view
- configuration.create
- configuration.update
- configuration.delete

Pengguna dan keamanan

- user.manage
- role.manage
- permission.manage
- audit.view

Laporan

- report.view
- report.export

Permission harus dapat dikaitkan dengan role melalui relasi database.

4.4 Pembatasan Data

Selain permission berbasis role, backend harus mendukung pembatasan akses berdasarkan kepemilikan data.

Contoh:

- Warga hanya dapat melihat data rumah yang terhubung dengan akun miliknya.
- Petugas hanya dapat mengakses data operasional sesuai penugasan dan permission.
- Bendahara hanya dapat menjalankan tindakan keuangan sesuai permission.
- Auditor dapat membaca data sesuai ruang lingkup aksesnya, tetapi tidak boleh mengubah transaksi.

5. AUTENTIKASI DAN MANAJEMEN AKUN

5.1 Metode Login

Metode login dibedakan berdasarkan jenis pengguna.

Pengguna| Identitas login| Kredensial
Warga| Nomor HP| PIN 6 digit
Petugas| ID Petugas| PIN
Pengurus| ID Pengguna| Password
Super Admin| ID Pengguna| Password

Email tidak diwajibkan.

Sistem tidak menggunakan OTP melalui SMS, WhatsApp, maupun email.

5.2 Keamanan Autentikasi

Ketentuan:

1. Password dan PIN disimpan menggunakan Argon2id.
2. PIN tidak boleh disimpan dalam bentuk teks biasa.
3. PIN tidak boleh dapat dibaca oleh administrator.
4. Percobaan login dibatasi menggunakan rate limiting.
5. Sistem menerapkan cooldown atau temporary lockout.
6. Session menggunakan cookie Secure dan HTTP-only.
7. Cookie menerapkan SameSite yang sesuai.
8. Sistem menerapkan idle timeout.
9. Login dan logout dicatat dalam audit log.
10. Reset akun dicatat dalam audit log.
11. Endpoint autentikasi harus terlindungi dari brute-force.
12. Sistem harus menyediakan mekanisme pencabutan session.

PIN enam digit memiliki entropi rendah. Karena itu, penerapan rate limiting, lockout, perlindungan session, dan kontrol akses harus menjadi bagian wajib implementasi.

5.3 Pemulihan Akun

Pemulihan akun dilakukan oleh administrator berwenang melalui proses verifikasi identitas secara langsung sesuai prosedur pengelola.

Setelah verifikasi:

1. Administrator menjalankan reset kredensial.
2. Sistem mencatat identitas administrator dan waktu reset.
3. Sistem mewajibkan pengguna membuat PIN atau password baru.
4. Session lama yang relevan dicabut.
5. Sistem tidak menampilkan PIN lama maupun PIN baru kepada administrator.

6. SPESIFIKASI MODUL SISTEM

Setiap modul harus menggunakan pola implementasi yang konsisten:

- Backend module.
- Database model.
- API endpoint.
- Service/business logic.
- Permission.
- Validasi input.
- Audit log jika tindakan bersifat penting.
- Frontend interface.
- Loading state.
- Empty state.
- Error state.
- Success state.
- Acceptance test.

6.1 Dashboard

Fungsi:

- Menampilkan ringkasan operasional.
- Menampilkan jumlah pelanggan.
- Menampilkan aktivitas pengangkutan.
- Menampilkan aktivitas pengumpulan limbah.
- Menampilkan ringkasan pembayaran.
- Menampilkan ringkasan keuangan.
- Menampilkan aktivitas petugas.
- Menampilkan pengaduan.
- Menampilkan notifikasi.
- Menampilkan statistik berdasarkan filter yang tersedia.

Dashboard harus menyesuaikan tampilan berdasarkan permission pengguna.

Angka statistik harus berasal dari database melalui backend, bukan angka statis.

6.2 Master Data

Sediakan pengelolaan data master untuk:

- Data warga.
- Data rumah.
- Data pelanggan.
- Wilayah.
- Kategori pelanggan.
- Jenis layanan.
- Jenis sampah.
- Jenis limbah.
- Satuan pengukuran.
- Petugas.
- Kendaraan.
- Peralatan.
- Mitra.
- Kategori transaksi.
- Parameter operasional lainnya.

Setiap master data harus memiliki identitas unik, status, waktu pembuatan, dan waktu perubahan.

Master data yang sudah digunakan dalam transaksi tidak boleh dihapus secara fisik jika penghapusan akan merusak referensi historis. Gunakan mekanisme penonaktifan atau soft delete.

6.3 Pendaftaran Warga

Fungsi:

1. Warga mengisi formulir pendaftaran.
2. Backend memvalidasi data.
3. Sistem membuat data pendaftaran dengan status menunggu persetujuan.
4. Pengurus yang berwenang melihat permohonan.
5. Pengurus menyetujui atau menolak permohonan.
6. Sistem mencatat keputusan dan pelakunya.
7. Jika disetujui, sistem membuat atau mengaktifkan akun dan data pelanggan sesuai proses yang ditetapkan.

Persyaratan:

- Nomor HP harus divalidasi.
- Duplikasi identitas pelanggan harus dicegah.
- Dokumen pendaftaran dapat dikonfigurasi.
- Formulir dapat dikembangkan berdasarkan field konfigurasi yang didukung sistem.
- Alasan penolakan dicatat.
- Riwayat keputusan disimpan.

6.4 Manajemen Rumah dan Pelanggan

Setiap rumah memiliki satu ID pelanggan unik.

Data minimal:

- ID pelanggan.
- Identitas rumah.
- Data warga penanggung jawab.
- Nomor HP terkait.
- Wilayah.
- Kategori pelanggan.
- Status pelanggan.
- QR pelanggan.
- Riwayat layanan.

Sistem harus mendukung perubahan data pelanggan dengan audit trail.

Hubungan akun warga dan rumah harus dapat ditangani dengan aturan relasi yang jelas, sehingga sistem tidak mengasumsikan satu akun selalu identik dengan satu orang atau satu rumah.

6.5 QR Code Pelanggan

Setiap rumah memiliki QR Code unik.

Ketentuan:

1. QR Code menggunakan token acak atau opaque.
2. QR tidak boleh berisi data pribadi secara langsung.
3. Token disimpan di database dalam bentuk yang aman, misalnya hash token.
4. QR dapat ditampilkan dan dicetak.
5. QR dapat dinonaktifkan.
6. QR dapat diterbitkan ulang.
7. QR lama yang dicabut tidak boleh digunakan kembali.
8. Scan harus dilakukan oleh petugas yang sudah login.
9. Semua aktivitas scan dicatat.
10. Backend memeriksa validitas QR dan status pelanggan.
11. Sistem mencegah transaksi ganda berdasarkan aturan idempotensi dan pemeriksaan transaksi.
12. Koreksi atau pembatalan hasil scan harus memiliki alasan dan audit trail.

6.6 Pengangkutan Sampah

Fungsi:

- Melihat pelanggan yang menjadi target layanan.
- Menampilkan jadwal dan penugasan.
- Memindai QR pelanggan.
- Memvalidasi pelanggan.
- Mencatat hasil layanan.
- Menyimpan identitas petugas.
- Menyimpan waktu aktivitas.
- Menampilkan riwayat pengangkutan.

Status operasional awal yang disediakan:

- Berhasil diangkut.
- Tidak ada sampah.
- Rumah kosong.
- Tertunda.
- Gagal dilakukan.

Daftar status harus dikelola melalui konfigurasi dengan batasan bahwa status sistem yang digunakan dalam proses transaksi tidak boleh dihapus secara sembarangan.

Tarif pengangkutan tidak ditentukan dalam kode. Backend mengambil tarif aktif dari konfigurasi yang berlaku ketika transaksi dibuat.

Setiap transaksi menyimpan snapshot tarif dan kategori yang digunakan.

6.7 Pengumpulan dan Pengelolaan Limbah

Sistem harus mendukung pencatatan limbah berdasarkan jenis dan satuan pengukuran.

Contoh satuan yang dapat disediakan:

- Kilogram.
- Gram.
- Buah.
- Unit.
- Satuan lain yang dikonfigurasi.

Sistem tidak boleh mengasumsikan semua jenis limbah dihitung berdasarkan berat.

Konfigurasi setiap jenis limbah setidaknya mendukung:

- Nama jenis limbah.
- Kode.
- Satuan pengukuran.
- Harga per satuan.
- Status aktif.
- Masa berlaku harga jika diperlukan.

Rumus perhitungan dasar:

Nilai kontribusi = Kuantitas × Harga per satuan

Contoh:

- Berat 5 kg × harga per kg.
- Jumlah 3 buah × harga per buah.

Rumus dan pembulatan harus ditetapkan secara konsisten oleh backend berdasarkan konfigurasi satuan dan presisi yang didukung.

Transaksi menyimpan:

- ID pelanggan.
- Jenis limbah.
- Kuantitas.
- Satuan.
- Harga satuan pada saat transaksi.
- Nilai kontribusi.
- Petugas.
- Waktu pencatatan.
- Status verifikasi jika diperlukan.

6.8 Kontribusi Warga

Sistem harus menyediakan pencatatan kontribusi yang berasal dari aktivitas pengumpulan limbah atau sumber operasional lain yang dikonfigurasi.

Fungsi:

- Menghitung nilai kontribusi.
- Mengelompokkan kontribusi berdasarkan warga dan periode.
- Menampilkan saldo kontribusi yang belum dibayarkan.
- Mencatat pembayaran kontribusi.
- Mencatat status pembayaran.
- Menyediakan riwayat.
- Menghasilkan laporan.

Periode pembayaran dan ketentuan perhitungan tidak boleh di-hardcode.

Sistem harus menyediakan mekanisme konfigurasi periode dan metode penghitungan.

6.9 Layanan Tambahan

Sistem harus mendukung penambahan jenis layanan tanpa harus mengubah source code untuk setiap jenis layanan baru, selama layanan tersebut menggunakan pola data dan proses generik yang didukung sistem.

Konfigurasi layanan minimal:

- Nama layanan.
- Kode layanan.
- Deskripsi.
- Kategori layanan.
- Metode penghitungan.
- Satuan.
- Harga atau tarif jika relevan.
- Status aktif.
- Parameter layanan.

Contoh penggunaan: kebersihan lingkungan, penjemputan khusus, dan layanan pengolahan.

6.10 Tagihan dan Retribusi

Fungsi:

- Membuat tagihan.
- Menghubungkan tagihan dengan pelanggan.
- Menetapkan periode tagihan.
- Menetapkan nilai tagihan berdasarkan konfigurasi.
- Menampilkan tanggal jatuh tempo.
- Menampilkan status pembayaran.
- Menampilkan tunggakan.
- Menyediakan riwayat perubahan.

Status dasar:

- Belum dibayar.
- Menunggu verifikasi.
- Dibayar sebagian.
- Lunas.
- Dibatalkan.

Ketentuan:

- Periode dan jatuh tempo dapat dikonfigurasi.
- Denda hanya diterapkan apabila diaktifkan dan dikonfigurasi.
- Nilai tagihan yang sudah diterbitkan tidak berubah otomatis akibat perubahan tarif.
- Perubahan tagihan harus melalui mekanisme koreksi yang tercatat.
- Sistem harus mencegah pembuatan tagihan ganda untuk kombinasi pelanggan dan periode yang sama apabila jenis tagihan tersebut ditetapkan unik.

6.11 Pembayaran

Metode awal:

- Tunai.
- Transfer.

Fungsi:

- Mencatat pembayaran.
- Menghubungkan pembayaran dengan tagihan atau kewajiban terkait.
- Menyimpan nominal.
- Menyimpan waktu pembayaran.
- Menyimpan metode pembayaran.
- Menyimpan referensi pembayaran.
- Menyimpan bukti transfer jika tersedia.
- Memverifikasi pembayaran.
- Membatalkan pembayaran melalui prosedur berwenang.

Pembayaran transfer harus diverifikasi oleh pengguna yang memiliki permission.

Integrasi payment gateway tidak termasuk dalam fase awal.

Sistem harus memiliki proteksi transaksi ganda, pencatatan verifikasi, dan audit trail.

6.12 Keuangan

Fungsi:

- Buku kas.
- Pemasukan.
- Pengeluaran.
- Saldo.
- Kategori transaksi.
- Rekap keuangan.
- Rekap berdasarkan layanan.
- Riwayat transaksi.
- Ekspor laporan.

Pencatatan keuangan harus menggunakan model transaksi yang konsisten.

Sistem harus membedakan transaksi operasional, transaksi pembayaran, dan pencatatan akuntansi agar tidak terjadi pencatatan pemasukan atau pengeluaran ganda.

Transaksi keuangan yang sudah disahkan tidak boleh dihapus tanpa prosedur koreksi atau pembatalan yang sah.

6.13 SDM dan Petugas

Fungsi:

- Data petugas.
- ID petugas.
- Jabatan atau posisi.
- Status aktif.
- Penugasan.
- Jadwal.
- Absensi.
- Riwayat aktivitas.
- Rekap kinerja.

Jabatan, posisi, dan klasifikasi petugas harus dapat dikelola sebagai data konfigurasi.

6.14 Inventaris dan Aset

Fungsi:

- Data aset.
- Kategori aset.
- Kode inventaris.
- Kondisi aset.
- Lokasi aset.
- Status penggunaan.
- Riwayat pemeliharaan.
- Riwayat perubahan kepemilikan atau penanggung jawab.

Sistem harus mendukung kendaraan, gerobak, tong sampah, peralatan, dan aset lainnya melalui master kategori aset.

6.15 Kendaraan dan BBM

Fungsi:

- Data kendaraan.
- Nomor identifikasi kendaraan.
- Kondisi kendaraan.
- Kilometer.
- Riwayat perjalanan.
- Penggunaan BBM.
- Biaya BBM.
- Riwayat servis.
- Jadwal pemeliharaan.

Kategori biaya dan satuan yang digunakan harus dapat dikonfigurasi.

6.16 Pengaduan dan Permintaan Layanan

Fungsi:

- Warga membuat pengaduan.
- Sistem membuat nomor tiket.
- Pengurus memeriksa pengaduan.
- Pengurus menetapkan petugas jika diperlukan.
- Petugas memperbarui status.
- Warga melihat perkembangan.
- Sistem menyimpan riwayat komunikasi dan penyelesaian.

Status pengaduan harus dikelola sebagai konfigurasi status yang terkontrol.

6.17 Notifikasi Internal

Sistem hanya menyediakan notifikasi di dalam website.

Jenis notifikasi dapat mencakup:

- Pendaftaran baru.
- Persetujuan atau penolakan.
- Tagihan.
- Pembayaran.
- Verifikasi transfer.
- Penugasan petugas.
- Jadwal.
- Pengaduan.
- Perubahan status transaksi.

Pengiriman notifikasi SMS, WhatsApp, dan email tidak termasuk dalam kebutuhan fase awal.

6.18 Arsip Dokumen

Fungsi:

- Upload dokumen.
- Kategori dokumen.
- Nomor dokumen.
- Tanggal dokumen.
- Relasi dokumen dengan transaksi atau entitas.
- Download dokumen sesuai permission.
- Riwayat perubahan dokumen.

File harus disimpan menggunakan penyimpanan file yang sesuai, bukan sebagai file bebas tanpa kontrol akses.

Sistem harus memvalidasi tipe file, ukuran, nama file, dan hak akses.

6.19 Kemitraan

Fungsi:

- Data mitra.
- Jenis mitra.
- Informasi kontak.
- Status kerja sama.
- Dokumen kerja sama.
- Riwayat transaksi.
- Riwayat aktivitas.

Kategori mitra dan jenis hubungan harus dapat dikonfigurasi.

6.20 Laporan dan Analitik

Sistem menyediakan laporan:

- Data warga dan pelanggan.
- Pengangkutan sampah.
- Pengumpulan limbah.
- Kontribusi warga.
- Tagihan.
- Pembayaran.
- Keuangan.
- Aktivitas petugas.
- Aset.
- Kendaraan.
- Pengaduan.
- Aktivitas sistem.

Filter laporan dapat mencakup:

- Rentang tanggal.
- Bulan.
- Tahun.
- Wilayah.
- Kategori.
- Jenis layanan.
- Status.
- Petugas.
- Pelanggan.

Format ekspor:

- PDF.
- Excel (.xlsx).

Laporan harus dihasilkan dari data backend dan mengikuti permission pengguna.

7. SISTEM KONFIGURASI DINAMIS

Bagian ini merupakan persyaratan inti SI-KPP.

7.1 Prinsip

Semua parameter operasional yang dapat berubah harus disimpan di database dan dapat dikelola melalui Dashboard Admin.

Developer tidak boleh menanamkan nilai operasional sebagai konstanta permanen di dalam kode.

Konstanta teknis yang memang diperlukan untuk menjaga integritas sistem tetap diperbolehkan, misalnya batas keamanan, struktur protokol, dan aturan validasi internal.

7.2 Kelompok Konfigurasi

Dashboard Admin harus menyediakan pengelolaan untuk:

Kelompok| Data yang dikelola
Identitas sistem| Nama tampilan, logo, informasi organisasi
Wilayah| Wilayah, area, dan pembagian lokasi
Pelanggan| Kategori, status, dan klasifikasi
Layanan| Jenis layanan, kategori, metode perhitungan
Tarif| Harga, tarif, dan masa berlaku
Limbah| Jenis limbah, satuan, harga satuan
Jadwal| Jadwal dan pola operasional
Tagihan| Periode, jatuh tempo, aturan tagihan
Pembayaran| Metode dan ketentuan verifikasi
Kontribusi| Formula, periode, dan ketentuan pembayaran
Petugas| Jabatan, posisi, dan klasifikasi
Aset| Kategori dan status aset
Pengaduan| Kategori dan status tiket
Pengguna| Akun dan status pengguna
Otorisasi| Role dan permission
Notifikasi| Jenis dan aturan notifikasi internal
Laporan| Parameter dan format laporan yang didukung

7.3 Persyaratan Pengelolaan Konfigurasi

Setiap konfigurasi harus mendukung:

- Identitas unik.
- Nama atau kode.
- Nilai konfigurasi.
- Status aktif/nonaktif.
- Validasi.
- Waktu pembuatan.
- Waktu perubahan.
- Pengguna pembuat.
- Pengguna pengubah.
- Riwayat perubahan.

Untuk konfigurasi yang berdampak pada transaksi, sistem juga harus mendukung masa berlaku dan versioning.

7.4 Riwayat Konfigurasi

Setiap perubahan konfigurasi harus menyimpan:

- ID konfigurasi.
- Nilai sebelum perubahan.
- Nilai setelah perubahan.
- Pengguna yang melakukan perubahan.
- Waktu perubahan.
- Alasan perubahan jika diwajibkan.
- Masa berlaku perubahan jika relevan.

7.5 Snapshot Transaksi

Setiap transaksi yang menggunakan konfigurasi harus menyimpan nilai konfigurasi yang digunakan saat transaksi dibuat atau disahkan.

Contoh:

Jika tarif berubah setelah transaksi dibuat, transaksi lama tetap menggunakan nilai tarif pada saat transaksi tersebut terjadi.

Data snapshot minimal mengikuti jenis transaksi, misalnya:

- ID tarif.
- Nama tarif saat transaksi.
- Harga satuan saat transaksi.
- Kuantitas.
- Satuan.
- Total.
- Versi konfigurasi atau masa berlaku.

Perhitungan ulang transaksi historis hanya boleh terjadi melalui prosedur koreksi yang memiliki audit trail.

7.6 Konfigurasi Belum Tersedia

Apabila konfigurasi wajib belum tersedia:

1. Backend menolak operasi yang membutuhkan konfigurasi tersebut.
2. Backend mengembalikan kode error yang konsisten.
3. Frontend menampilkan pesan yang dapat dipahami pengguna.
4. Sistem tidak boleh menggunakan nilai default yang tidak ditentukan.
5. Sistem tidak boleh membuat transaksi dengan nilai perkiraan.

8. DATABASE SPECIFICATION — KERANGKA AWAL

Database menggunakan PostgreSQL.

Seluruh tabel harus memiliki primary key dan aturan relasi yang jelas.

Gunakan UUID sebagai identitas utama untuk entitas yang memerlukan ID global dan sulit ditebak. Nomor transaksi atau nomor pelanggan yang ditampilkan kepada pengguna dapat menggunakan nomor bisnis terpisah.

8.1 Kelompok Tabel

Authentication dan Authorization

- users
- user_credentials
- user_sessions
- roles
- permissions
- user_roles
- role_permissions

Master Data

- members
- households
- customers
- regions
- customer_categories
- service_categories
- service_types
- waste_types
- measurement_units
- staff
- staff_positions
- partners
- asset_categories

QR Code

- customer_qr_codes
- qr_scan_logs

Operasional

- service_schedules
- service_assignments
- collection_records
- waste_collection_records
- contribution_records
- operational_services

Keuangan

- bills
- bill_items
- payments
- payment_verifications
- finance_transactions
- finance_categories
- contribution_payouts

SDM dan Aset

- staff_assignments
- staff_attendances
- assets
- asset_maintenance_records
- vehicles
- vehicle_trips
- fuel_records

Pengaduan dan Dokumen

- complaints
- complaint_histories
- documents
- document_categories
- partners
- partnership_records

Sistem

- system_configurations
- configuration_versions
- notifications
- audit_logs

Daftar ini merupakan kelompok tabel awal. Struktur final harus ditentukan melalui normalisasi database, analisis relasi, dan pemetaan seluruh alur transaksi sebelum implementasi.

8.2 Aturan Database

1. Gunakan foreign key untuk relasi antartabel.
2. Terapkan unique constraint pada identitas yang harus unik.
3. Gunakan index untuk kolom pencarian dan filter yang sering digunakan.
4. Gunakan transaction database untuk operasi multi-tabel yang harus atomik.
5. Gunakan numeric/decimal untuk nilai uang dan kuantitas yang memerlukan presisi.
6. Jangan menggunakan floating-point untuk perhitungan nominal uang.
7. Simpan timestamp secara konsisten.
8. Gunakan soft delete untuk data yang harus mempertahankan referensi historis.
9. Terapkan migration versioning.
10. Jangan mengubah struktur database produksi secara manual tanpa migration.

8.3 Konsistensi Transaksi

Operasi yang melibatkan beberapa perubahan data harus menggunakan database transaction.

Contoh:

- Pembuatan tagihan beserta item tagihan.
- Pembayaran dan pembaruan status tagihan.
- Pembayaran kontribusi dan pembaruan saldo kontribusi.
- Pencatatan transaksi limbah dan nilai kontribusi.
- Koreksi transaksi dan pencatatan audit.

Sistem harus mencegah kondisi ketika sebagian operasi berhasil sementara bagian penting lainnya gagal.

9. BACKEND API SPECIFICATION

9.1 Standar API

Gunakan REST API dengan prefix versi, misalnya:

"/api/v1"

Setiap endpoint harus memiliki:

- HTTP method.
- URL.
- Deskripsi.
- Authentication requirement.
- Permission requirement.
- Request schema.
- Response schema.
- Validasi.
- Error response.
- Aturan pagination jika diperlukan.

9.2 Standar Response

Response berhasil harus memiliki struktur konsisten, misalnya:

{
  "success": true,
  "message": "Data berhasil diproses",
  "data": {},
  "meta": null
}

Response gagal:

{
  "success": false,
  "message": "Permintaan tidak dapat diproses",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": []
  }
}

Contoh tersebut merupakan format standar yang harus diimplementasikan secara konsisten, bukan response literal untuk semua endpoint.

9.3 Kelompok Endpoint

Kelompok endpoint minimal:

- "/auth"
- "/users"
- "/roles"
- "/permissions"
- "/members"
- "/households"
- "/customers"
- "/customer-qr"
- "/regions"
- "/services"
- "/collections"
- "/waste"
- "/contributions"
- "/bills"
- "/payments"
- "/finance"
- "/staff"
- "/assets"
- "/vehicles"
- "/complaints"
- "/documents"
- "/partners"
- "/notifications"
- "/reports"
- "/configurations"
- "/audit-logs"

Daftar endpoint final harus disertai API contract terperinci sebelum modul terkait dinyatakan siap diimplementasikan.

9.4 Idempotensi

Endpoint yang dapat membuat transaksi harus memiliki mekanisme pencegahan duplikasi.

Gunakan idempotency key atau mekanisme identifikasi operasi yang setara pada operasi yang relevan.

Permintaan berulang tidak boleh membuat transaksi yang sama berkali-kali.

9.5 Error Handling

Backend wajib menangani:

- Input tidak valid.
- Data tidak ditemukan.
- Akses ditolak.
- Session tidak valid.
- Konflik data.
- Duplikasi transaksi.
- Konfigurasi tidak tersedia.
- Kegagalan database.
- Kegagalan penyimpanan file.
- Koneksi backend gagal.

Error internal tidak boleh membocorkan informasi sensitif.

10. FRONTEND SPECIFICATION

10.1 Standar Antarmuka

Gunakan Next.js, TypeScript, Tailwind CSS, dan shadcn/ui.

Frontend harus:

- Responsive.
- Memiliki navigasi konsisten.
- Menampilkan menu berdasarkan permission.
- Menggunakan komponen UI reusable.
- Menggunakan validasi form.
- Menampilkan loading state.
- Menampilkan empty state.
- Menampilkan error state.
- Menampilkan konfirmasi untuk tindakan berisiko.
- Menggunakan pagination pada daftar data yang besar.
- Mendukung pencarian dan filter.
- Menghindari duplikasi komponen.

10.2 Antarmuka Petugas

Prioritaskan penggunaan smartphone.

Persyaratan:

- Tombol mudah disentuh.
- Navigasi sederhana.
- Scanner QR mudah diakses.
- Form aktivitas lapangan ringkas.
- Status proses mudah dipahami.
- Tampilkan hasil penyimpanan hanya setelah backend memberikan konfirmasi.

10.3 Portal Warga

Prioritaskan kemudahan penggunaan.

Persyaratan:

- Bahasa Indonesia.
- Istilah nonteknis.
- Form sederhana.
- Tombol jelas.
- Navigasi mudah dipahami.
- Informasi tagihan dan layanan mudah ditemukan.
- Tidak memaksa penggunaan email.

10.4 Kondisi Offline

Sistem bersifat online-only untuk transaksi operasional.

Jika koneksi terputus:

- Sistem menampilkan status koneksi.
- Operasi yang membutuhkan backend tidak boleh diklaim berhasil.
- Sistem tidak boleh menampilkan transaksi palsu atau status sukses sementara.
- Pengguna harus dapat mencoba kembali setelah koneksi tersedia.

PWA dapat digunakan untuk kemudahan instalasi dan akses, tetapi bukan sebagai mekanisme penyimpanan transaksi offline.

11. AUDIT LOG DAN KEAMANAN

11.1 Audit Log

Aktivitas berikut harus dicatat:

- Login.
- Logout.
- Percobaan login yang relevan.
- Reset kredensial.
- Pembuatan data.
- Perubahan data.
- Penonaktifan data.
- Approval dan rejection.
- Pembuatan transaksi.
- Verifikasi transaksi.
- Koreksi transaksi.
- Pembatalan transaksi.
- Perubahan konfigurasi.
- Perubahan role.
- Perubahan permission.
- Ekspor laporan.
- Aktivitas administratif penting.

Audit log minimal menyimpan:

- Actor ID.
- Action.
- Entity type.
- Entity ID.
- Timestamp.
- Data sebelum perubahan jika relevan.
- Data sesudah perubahan jika relevan.
- Alasan tindakan jika diperlukan.
- Metadata request yang aman.

Audit log tidak boleh dapat diubah atau dihapus oleh pengguna operasional biasa.

11.2 Keamanan Aplikasi

Wajib menerapkan:

- Password hashing Argon2id.
- Rate limiting.
- Session security.
- Backend authorization.
- Input validation.
- SQL injection prevention melalui ORM dan query yang aman.
- XSS protection.
- CSRF protection sesuai mekanisme autentikasi.
- Secure HTTP headers.
- HTTPS.
- Validasi upload file.
- Proteksi brute-force.
- Pengamanan secret dan environment variable.
- Pembatasan akses dokumen.
- Backup database.
- Audit aktivitas penting.

12. NON-FUNCTIONAL REQUIREMENTS

12.1 Performance

Sistem harus dirancang agar:

- API tidak menjalankan query database yang tidak diperlukan.
- Daftar data besar menggunakan pagination.
- Pencarian dan filter menggunakan query yang terindeks jika relevan.
- Operasi berat tidak memblokir request interaktif tanpa kebutuhan.
- Dashboard menggunakan agregasi data yang efisien.

Target performa numerik harus ditetapkan berdasarkan kapasitas server dan pengujian beban sebelum rilis produksi.

12.2 Reliability

Sistem harus:

- Menghindari kehilangan transaksi.
- Menangani kegagalan proses.
- Menjaga konsistensi database.
- Menyediakan backup dan prosedur pemulihan.
- Memiliki logging untuk investigasi kesalahan.

12.3 Maintainability

Sistem harus:

- Menggunakan modular architecture.
- Memiliki struktur folder konsisten.
- Menggunakan TypeScript.
- Memiliki dokumentasi API.
- Memiliki database migration.
- Memiliki automated testing.
- Menggunakan reusable components.
- Memisahkan konfigurasi lingkungan dari source code.

12.4 Compatibility

Sistem harus mendukung browser modern dan perangkat desktop maupun smartphone.

13. ATURAN BISNIS SISTEM

Aturan berikut merupakan batasan teknis sistem, bukan penetapan kebijakan organisasi.

BR-001 — Data historis

Perubahan master data tidak boleh merusak referensi transaksi historis.

BR-002 — Snapshot konfigurasi

Transaksi menyimpan konfigurasi dan nilai perhitungan yang berlaku saat transaksi dibuat.

BR-003 — Otorisasi

Semua operasi yang dilindungi harus diperiksa oleh backend.

BR-004 — Kepemilikan data

Pengguna hanya boleh mengakses data sesuai permission dan ruang lingkup kepemilikannya.

BR-005 — QR pelanggan

Token QR harus unik, dapat dicabut, dan tidak berisi informasi pribadi secara langsung.

BR-006 — Pencegahan duplikasi

Sistem harus mencegah transaksi ganda.

BR-007 — Koreksi transaksi

Koreksi dan pembatalan transaksi harus mencatat alasan, aktor, waktu, dan perubahan.

BR-008 — Konfigurasi

Parameter operasional yang dapat berubah harus dikelola melalui konfigurasi database.

BR-009 — Konfigurasi tidak tersedia

Sistem tidak boleh mengarang atau menggunakan nilai operasional yang tidak ditetapkan.

BR-010 — Pembayaran transfer

Pembayaran transfer harus melalui verifikasi pengguna yang memiliki permission.

BR-011 — Online-only

Transaksi hanya dinyatakan berhasil setelah backend mengonfirmasi penyimpanan.

BR-012 — Audit

Perubahan penting harus dapat ditelusuri.

BR-013 — Integritas keuangan

Transaksi keuangan yang telah disahkan tidak boleh dihapus secara langsung.

BR-014 — Role dinamis

Role dan permission dapat dikelola melalui dashboard dengan pengamanan agar perubahan tidak menghilangkan akses administratif yang diperlukan.

BR-015 — Konsistensi transaksi

Operasi multi-tabel yang berkaitan harus diproses secara atomik.

14. TESTING DAN ACCEPTANCE CRITERIA

Setiap modul wajib melalui pengujian sebelum dinyatakan selesai.

14.1 Unit Testing

Menguji:

- Business logic.
- Validasi.
- Perhitungan.
- Permission.
- Transformasi data.
- Pengelolaan konfigurasi.

14.2 Integration Testing

Menguji:

- API dan database.
- Authentication dan authorization.
- Transaksi database.
- QR validation.
- Payment verification.
- Audit logging.
- Configuration versioning.

14.3 End-to-End Testing

Menguji alur pengguna dari frontend hingga database.

Contoh:

- Registrasi warga sampai persetujuan.
- Pembuatan pelanggan sampai penerbitan QR.
- Pemindaian QR sampai transaksi pengangkutan tersimpan.
- Pencatatan limbah sampai kontribusi terhitung.
- Pembuatan tagihan sampai pembayaran diverifikasi.
- Koreksi transaksi sampai audit log tercatat.

14.4 Acceptance Criteria Umum

Sebuah modul dinyatakan selesai apabila:

1. Seluruh fungsi yang disepakati tersedia.
2. Backend dapat memproses data secara benar.
3. Database menyimpan data dengan konsisten.
4. Permission berjalan sesuai ketentuan.
5. Validasi frontend dan backend berjalan.
6. Error ditangani dengan benar.
7. Audit log tersedia untuk tindakan penting.
8. Tidak ada nilai operasional wajib yang di-hardcode.
9. Pengujian terkait lulus.
10. Dokumentasi modul tersedia.

15. DEVELOPMENT RULES UNTUK DEVELOPER DAN AI CODING AGENT

Bagian ini bersifat wajib.

15.1 Larangan Asumsi

Developer dan AI coding agent dilarang:

- Menentukan sendiri nama resmi organisasi.
- Menentukan sendiri tarif.
- Menentukan sendiri harga limbah.
- Menentukan sendiri jadwal.
- Menentukan sendiri periode tagihan.
- Menentukan sendiri denda.
- Menentukan sendiri aturan kontribusi.
- Menentukan sendiri struktur organisasi permanen.
- Mengubah kebutuhan yang telah ditetapkan tanpa persetujuan.
- Membuat data operasional contoh seolah-olah merupakan data resmi.

Jika suatu nilai operasional belum ditentukan, implementasikan mekanisme konfigurasinya dan tampilkan status konfigurasi belum tersedia.

15.2 Larangan Hardcoding

Dilarang melakukan hardcoding terhadap:

- Nama KPP.
- Logo.
- Alamat.
- Wilayah.
- Kategori pelanggan.
- Jenis layanan.
- Tarif.
- Harga satuan.
- Jenis limbah.
- Jadwal.
- Periode pembayaran.
- Jatuh tempo.
- Denda.
- Jabatan.
- Role operasional.
- Status yang dapat dikonfigurasi.
- Parameter operasional lainnya.

Pengecualian hanya berlaku untuk konstanta teknis dan batasan internal yang memang harus dijaga demi keamanan atau integritas sistem.

15.3 Standar Implementasi AI Agent

Sebelum membuat atau mengubah modul, AI coding agent wajib:

1. Membaca spesifikasi modul.
2. Memeriksa struktur proyek yang sudah ada.
3. Memeriksa database schema.
4. Memeriksa API contract.
5. Memeriksa permission yang relevan.
6. Memeriksa konfigurasi yang digunakan.
7. Memeriksa dependensi modul lain.
8. Memastikan tidak membuat implementasi duplikat.
9. Membuat atau memperbarui pengujian.
10. Memperbarui dokumentasi jika terjadi perubahan.

AI coding agent dilarang mengklaim fitur selesai apabila implementasi hanya berupa tampilan frontend, data dummy, atau mock response.

15.4 Definition of Done

Setiap fitur baru hanya boleh dinyatakan selesai jika:

- UI tersedia.
- API tersedia.
- Validasi tersedia.
- Database terintegrasi.
- Permission tersedia.
- Error handling tersedia.
- Audit tersedia jika diperlukan.
- Testing lulus.
- Dokumentasi diperbarui.
- Tidak ada ketergantungan pada data operasional hardcoded.

16. DEPLOYMENT DAN INFRASTRUKTUR

16.1 Lingkungan

Sediakan lingkungan:

- Development.
- Testing/Staging.
- Production.

Setiap lingkungan harus memiliki konfigurasi dan kredensial yang terpisah.

16.2 Deployment

Gunakan:

- Docker untuk pengemasan aplikasi.
- Nginx sebagai reverse proxy.
- HTTPS.
- PostgreSQL.
- Backup database terpisah dari server aplikasi.
- Environment variable untuk secret.
- GitHub untuk version control.
- GitHub Actions untuk CI/CD.

16.3 Backup dan Recovery

Sistem harus memiliki:

- Backup database berkala.
- Backup file penting.
- Retensi backup yang dapat dikonfigurasi secara teknis.
- Penyimpanan backup di lokasi terpisah.
- Prosedur restore.
- Pengujian pemulihan backup.

17. TAHAPAN PENGEMBANGAN

Pengembangan dilakukan secara bertahap dan setiap tahap harus menghasilkan implementasi yang dapat diuji.

Tahap 1 — Fondasi Sistem

- Setup repository.
- Setup frontend.
- Setup backend.
- Setup database.
- Authentication.
- RBAC.
- Audit log.
- Configuration engine.

Tahap 2 — Master Data

- Pengguna.
- Warga.
- Rumah.
- Pelanggan.
- Wilayah.
- Petugas.
- Master layanan.
- Master limbah.

Tahap 3 — Operasional

- QR pelanggan.
- Pengangkutan sampah.
- Pengumpulan limbah.
- Kontribusi warga.
- Layanan tambahan.

Tahap 4 — Keuangan

- Tagihan.
- Pembayaran.
- Verifikasi pembayaran.
- Buku kas.
- Laporan keuangan.

Tahap 5 — Manajemen Pendukung

- SDM.
- Aset.
- Kendaraan.
- Pengaduan.
- Dokumen.
- Kemitraan.
- Notifikasi.

Tahap 6 — Laporan dan Penyempurnaan

- Laporan PDF.
- Laporan Excel.
- Analitik.
- Security testing.
- Performance testing.
- End-to-end testing.

Tahap 7 — Deployment

- Staging.
- UAT.
- Production deployment.
- Backup dan recovery validation.
- Monitoring.

Urutan ini merupakan urutan implementasi yang disarankan. Ketergantungan teknis antarfitur harus tetap diperiksa sebelum setiap tahap dimulai.

18. HASIL AKHIR YANG HARUS DIHASILKAN

Deliverables pengembangan SI-KPP:

1. Source code frontend.
2. Source code backend.
3. Database schema.
4. Database migrations.
5. API documentation.
6. Dokumentasi konfigurasi.
7. Dokumentasi RBAC.
8. Dokumentasi business process.
9. Dokumentasi deployment.
10. Automated tests.
11. File konfigurasi deployment.
12. Dokumentasi backup dan recovery.
13. Sistem Dashboard Pengurus.
14. Aplikasi Petugas.
15. Portal Warga.
16. Sistem administrasi dan operasional terintegrasi.

19. KETENTUAN PENUTUP

SI-KPP dikembangkan sebagai platform operasional generik yang dapat digunakan dan disesuaikan dengan kebutuhan masing-masing KPP.

Developer bertanggung jawab membangun mekanisme teknis, proses, database, API, antarmuka, keamanan, dan konfigurasi.

Administrator bertanggung jawab mengisi dan mengelola nilai operasional melalui Dashboard Admin sesuai kewenangannya.

Tidak ada identitas, tarif, jadwal, ketentuan, atau kebijakan organisasi yang boleh dianggap sebagai nilai tetap tanpa dasar konfigurasi yang sah.

Prinsip akhir: sistem menyediakan mekanisme, administrator menentukan konfigurasi, dan backend menegakkan aturan yang telah dikonfigurasi.
