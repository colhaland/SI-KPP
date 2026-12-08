SI-KPP

Sistem Informasi Kelompok Pemanfaat dan Pemelihara

Dokumentasi Proyek dan Panduan Sistem

---

1. Tentang SI-KPP

SI-KPP (Sistem Informasi Kelompok Pemanfaat dan Pemelihara) merupakan sistem informasi berbasis website yang dirancang untuk membantu digitalisasi administrasi, pengelolaan operasional, pelayanan masyarakat, pengelolaan keuangan, serta pengawasan kegiatan Kelompok Pemanfaat dan Pemelihara (KPP).

Sistem ini menjadi pusat pengelolaan data dan aktivitas KPP dalam satu ekosistem terintegrasi. Seluruh proses administrasi dan operasional dikelola melalui satu sistem dengan basis data yang saling terhubung.

SI-KPP menyediakan tiga antarmuka utama:

1. Dashboard Pengurus — untuk administrasi, pengelolaan data, keuangan, pengawasan, dan konfigurasi sistem.
2. Aplikasi Petugas — untuk pelaksanaan kegiatan operasional di lapangan.
3. Portal Warga — untuk pendaftaran, melihat informasi, memantau layanan, tagihan, pembayaran, dan kontribusi.

Ketiga antarmuka tersebut menggunakan sistem dan sumber data yang sama, dengan hak akses yang disesuaikan berdasarkan peran masing-masing pengguna.

2. Tujuan Pengembangan

Pengembangan SI-KPP bertujuan untuk:

- Mendigitalisasi administrasi dan pencatatan kegiatan KPP.
- Mempermudah pengelolaan data warga dan pelanggan.
- Mengelola layanan pengangkutan sampah secara terstruktur.
- Mendukung pencatatan pengumpulan dan pengelolaan limbah.
- Mengelola kontribusi, tagihan, pembayaran, dan keuangan.
- Mempermudah pembagian tugas dan pemantauan aktivitas petugas.
- Mengelola aset, inventaris, kendaraan, dan kebutuhan operasional.
- Menyediakan informasi layanan yang dapat diakses warga.
- Meningkatkan transparansi dan akuntabilitas pengelolaan KPP.
- Menyediakan laporan administrasi dan operasional secara terpusat.

3. Ruang Lingkup Sistem

SI-KPP mencakup pengelolaan kegiatan berikut:

- Administrasi organisasi.
- Data warga dan pelanggan.
- Pendaftaran dan persetujuan warga.
- Pengelolaan wilayah pelayanan.
- Pengelolaan layanan pengangkutan sampah.
- Pengelolaan jenis sampah dan limbah.
- Pencatatan aktivitas petugas.
- Pengelolaan tagihan dan pembayaran.
- Pengelolaan kontribusi warga.
- Pengelolaan pemasukan dan pengeluaran.
- Pengelolaan aset dan inventaris.
- Pengelolaan kendaraan dan operasional lapangan.
- Pengaduan dan permintaan layanan.
- Pengelolaan mitra.
- Pelaporan dan analisis kegiatan.
- Pengaturan sistem dan hak akses.
- Audit aktivitas pengguna.

4. Struktur Aplikasi

4.1. Halaman Publik

Halaman publik dapat diakses tanpa harus masuk ke akun.

Halaman ini berfungsi sebagai pusat informasi KPP dan mencakup:

- Beranda.
- Profil atau informasi organisasi.
- Informasi layanan.
- Informasi wilayah pelayanan.
- Pengumuman.
- Panduan penggunaan layanan.
- Informasi kontak.
- Tautan pendaftaran warga.
- Tautan masuk ke sistem.

Identitas organisasi, konten, informasi layanan, dan materi publik yang dapat berubah harus dapat dikelola melalui Dashboard Pengurus.

4.2. Dashboard Pengurus

Dashboard Pengurus digunakan untuk mengelola seluruh kegiatan administrasi dan operasional sesuai hak akses pengguna.

Fitur utamanya mencakup:

- Ringkasan aktivitas.
- Statistik operasional.
- Manajemen warga dan pelanggan.
- Manajemen petugas.
- Pengelolaan layanan.
- Pengelolaan keuangan.
- Pengelolaan aset.
- Pengelolaan laporan.
- Pengaturan sistem.
- Manajemen pengguna dan hak akses.
- Audit aktivitas.

4.3. Aplikasi Petugas

Aplikasi Petugas dirancang untuk mendukung aktivitas lapangan melalui antarmuka yang responsif dan mudah digunakan pada perangkat seluler.

Fitur utamanya mencakup:

- Melihat tugas dan penugasan.
- Melihat informasi pelanggan sesuai kewenangan.
- Memindai QR Code pelanggan.
- Mencatat pengangkutan sampah.
- Mencatat pengumpulan limbah.
- Mencatat berat atau jumlah barang.
- Melihat riwayat pekerjaan.
- Melihat jadwal tugas.
- Mencatat aktivitas operasional.
- Mengirimkan laporan kegiatan.

4.4. Portal Warga

Portal Warga merupakan antarmuka bagi warga atau pelanggan untuk mengakses layanan KPP.

Fitur utamanya mencakup:

- Pendaftaran akun.
- Melihat status pendaftaran.
- Melihat profil pelanggan.
- Melihat QR Code pelanggan.
- Melihat informasi layanan.
- Melihat jadwal pengangkutan.
- Melihat riwayat pelayanan.
- Melihat tagihan.
- Melihat riwayat pembayaran.
- Melihat informasi kontribusi.
- Mengajukan pengaduan.
- Mengajukan permintaan layanan.
- Melihat pengumuman.

5. Modul dan Fitur Utama

5.1. Dashboard dan Statistik

Menyajikan ringkasan kondisi sistem berdasarkan data aktual.

Informasi yang dapat ditampilkan antara lain:

- Jumlah warga terdaftar.
- Jumlah pelanggan aktif.
- Jumlah petugas aktif.
- Jumlah kegiatan pengangkutan.
- Jumlah pengumpulan limbah.
- Total pemasukan.
- Total pengeluaran.
- Saldo kas.
- Tagihan belum dibayar.
- Pengaduan yang belum diselesaikan.
- Aktivitas terbaru.

Statistik harus berasal dari data sistem, bukan angka simulasi yang ditampilkan seolah-olah merupakan data nyata.

5.2. Manajemen Data Warga dan Pelanggan

Digunakan untuk mengelola identitas dan informasi pelanggan.

Data yang dapat dikelola meliputi:

- Identitas warga.
- Nomor telepon.
- Alamat.
- Wilayah pelayanan.
- Informasi rumah.
- Kategori pelanggan.
- Status pelanggan.
- Informasi layanan.
- Riwayat pelayanan.
- Informasi akun.

Satu rumah memiliki satu ID pelanggan unik.

5.3. Pendaftaran Warga

Warga dapat melakukan pendaftaran secara mandiri melalui halaman pendaftaran.

Alur pendaftaran:

1. Warga mengisi formulir.
2. Sistem memvalidasi data.
3. Pendaftaran masuk ke daftar permohonan.
4. Pengurus memeriksa data.
5. Pengurus menyetujui atau menolak permohonan.
6. Jika disetujui, sistem membuat data pelanggan dan akun yang diperlukan.
7. Sistem menerbitkan ID pelanggan dan QR Code.

Permohonan yang belum disetujui tidak boleh dianggap sebagai pelanggan aktif.

5.4. Manajemen QR Code

Setiap rumah atau pelanggan memiliki QR Code unik.

QR Code digunakan untuk mengidentifikasi pelanggan ketika petugas melakukan pelayanan.

Ketentuan:

- Setiap pelanggan memiliki identitas QR unik.
- QR Code dapat ditampilkan dan dicetak.
- QR Code dapat dinonaktifkan.
- QR Code dapat diterbitkan ulang.
- QR Code menggunakan token acak yang tidak memuat data pribadi secara langsung.
- Pemindaian harus dilakukan oleh petugas yang sudah masuk ke sistem.
- Setiap pemindaian dicatat.
- Sistem harus mencegah pencatatan transaksi ganda yang tidak sah.
- Koreksi data hasil pemindaian harus memiliki riwayat perubahan.

5.5. Layanan Pengangkutan Sampah

Digunakan untuk mengelola kegiatan pengangkutan sampah dari rumah pelanggan.

Fitur meliputi:

- Pengaturan kategori pelanggan.
- Pengaturan jenis layanan.
- Pengaturan tarif.
- Pengaturan wilayah pelayanan.
- Pengaturan jadwal.
- Pengaturan penugasan petugas.
- Pencatatan hasil pengangkutan.
- Riwayat pelayanan.
- Rekapitulasi kegiatan.

Status kegiatan pengangkutan dapat mencakup:

- Berhasil diangkut.
- Tidak ada sampah.
- Rumah kosong.
- Tertunda.
- Gagal.

Setiap aktivitas harus memiliki informasi pelanggan, petugas, waktu, status, dan keterangan yang relevan.

5.6. Pengelolaan Sampah dan Limbah

Digunakan untuk mencatat kegiatan pengumpulan atau pengelolaan limbah yang memiliki nilai ekonomi maupun kontribusi bagi warga.

Fitur meliputi:

- Pengaturan jenis limbah.
- Pengaturan satuan.
- Pengaturan harga satuan.
- Pencatatan berat.
- Pencatatan jumlah barang.
- Pencatatan petugas.
- Pencatatan pelanggan.
- Perhitungan nilai kontribusi.
- Riwayat transaksi.
- Rekapitulasi pengumpulan.

Perhitungan kontribusi menggunakan rumus:

Nilai Kontribusi = Kuantitas × Harga Satuan

Kuantitas dapat menggunakan satuan berat seperti kilogram atau satuan jumlah seperti buah, sesuai pengaturan jenis limbah.

Harga dan satuan harus dapat diatur melalui Dashboard Pengurus.

5.7. Pembayaran Kontribusi Warga

Digunakan untuk mengelola pembayaran kontribusi kepada warga berdasarkan hasil pengumpulan limbah.

Fitur meliputi:

- Rekap kontribusi warga.
- Pengelompokan berdasarkan periode.
- Perhitungan total kontribusi.
- Pencatatan pembayaran.
- Status pembayaran.
- Riwayat pembayaran.
- Bukti pembayaran.

Pembayaran kontribusi dilakukan berdasarkan data transaksi yang telah tercatat dan diverifikasi.

5.8. Manajemen Layanan Tambahan

Sistem mendukung penambahan jenis layanan lain sesuai kebutuhan KPP.

Contoh layanan yang dapat dikelola:

- Pengangkutan khusus.
- Kebersihan lingkungan.
- Pengolahan sampah.
- Penjemputan sampah tambahan.
- Layanan lain yang ditetapkan pengurus.

Jenis layanan, tarif, satuan, ketentuan, dan status harus dapat dikonfigurasi.

5.9. Manajemen Tagihan

Digunakan untuk mencatat kewajiban pembayaran pelanggan.

Fitur meliputi:

- Pembuatan tagihan.
- Penentuan periode.
- Penentuan tarif.
- Penentuan tanggal jatuh tempo.
- Pencatatan pembayaran.
- Status tagihan.
- Riwayat tagihan.
- Rekapitulasi tunggakan.

Denda hanya diterapkan jika telah diaktifkan dan dikonfigurasi oleh pengurus yang berwenang.

5.10. Manajemen Pembayaran

Mendukung pencatatan pembayaran tunai dan transfer.

Fitur meliputi:

- Pencatatan pembayaran tunai.
- Pencatatan pembayaran transfer.
- Nomor referensi transaksi.
- Unggah bukti transfer.
- Verifikasi pembayaran.
- Riwayat pembayaran.
- Pembatalan transaksi dengan alasan.
- Rekapitulasi pembayaran.

Pembayaran transfer harus melalui proses verifikasi oleh pengurus yang berwenang.

Sistem tidak boleh menganggap pembayaran transfer telah diterima sebelum diverifikasi.

5.11. Manajemen Keuangan

Digunakan untuk mencatat dan memantau keuangan KPP.

Fitur meliputi:

- Pencatatan pemasukan.
- Pencatatan pengeluaran.
- Kategori transaksi.
- Buku kas.
- Saldo kas.
- Rekapitulasi pemasukan.
- Rekapitulasi pengeluaran.
- Rekapitulasi berdasarkan layanan.
- Riwayat transaksi.
- Laporan keuangan.

Setiap transaksi keuangan harus memiliki tanggal, kategori, nominal, keterangan, pengguna pencatat, dan informasi pendukung yang relevan.

5.12. Manajemen Petugas dan Sumber Daya Manusia

Digunakan untuk mengelola informasi petugas dan aktivitas kerja.

Fitur meliputi:

- Data petugas.
- ID petugas.
- Jabatan.
- Status kepegawaian atau keanggotaan.
- Penugasan.
- Jadwal kerja.
- Riwayat aktivitas.
- Absensi.
- Evaluasi aktivitas.

Jabatan dan kewenangan harus dapat dikelola sesuai struktur organisasi yang ditetapkan KPP.

5.13. Manajemen Inventaris dan Aset

Digunakan untuk mencatat aset dan perlengkapan operasional.

Contoh data:

- Kendaraan.
- Gerobak.
- Tempat sampah.
- Tong sampah.
- Peralatan kerja.
- Perlengkapan keselamatan.
- Peralatan pengolahan.
- Stok barang.

Fitur meliputi:

- Data inventaris.
- Kode aset.
- Jumlah barang.
- Kondisi barang.
- Lokasi penyimpanan.
- Status penggunaan.
- Riwayat pemeliharaan.
- Riwayat perubahan aset.

5.14. Manajemen Kendaraan dan BBM

Digunakan untuk memantau penggunaan kendaraan operasional.

Fitur meliputi:

- Data kendaraan.
- Nomor identifikasi kendaraan.
- Status kendaraan.
- Riwayat perjalanan.
- Pencatatan kilometer.
- Pencatatan bahan bakar.
- Biaya operasional.
- Jadwal servis.
- Riwayat pemeliharaan.

5.15. Pengaduan dan Permintaan Layanan

Warga dapat menyampaikan pengaduan atau permintaan layanan melalui portal.

Setiap pengajuan memiliki:

- Nomor tiket.
- Identitas pengaju.
- Tanggal pengajuan.
- Kategori.
- Deskripsi.
- Lampiran jika diperlukan.
- Status penanganan.
- Petugas penanggung jawab.
- Riwayat tindak lanjut.

Status pengajuan dapat mencakup:

- Diajukan.
- Menunggu pemeriksaan.
- Diproses.
- Selesai.
- Ditolak.

5.16. Notifikasi Internal

Sistem menyediakan notifikasi di dalam aplikasi untuk menyampaikan informasi seperti:

- Pendaftaran warga.
- Persetujuan akun.
- Penugasan petugas.
- Perubahan jadwal.
- Tagihan baru.
- Pembayaran terverifikasi.
- Pengaduan baru.
- Perubahan status layanan.

Notifikasi mengikuti hak akses masing-masing pengguna.

5.17. Arsip Dokumen

Digunakan untuk menyimpan dan mengelola dokumen administrasi.

Fitur meliputi:

- Unggah dokumen.
- Kategori dokumen.
- Deskripsi.
- Tanggal dokumen.
- Pengelompokan arsip.
- Hak akses dokumen.
- Riwayat perubahan.

5.18. Manajemen Kemitraan

Digunakan untuk mencatat pihak yang bekerja sama dengan KPP.

Contoh mitra:

- Pengepul.
- Pembeli limbah.
- Pemasok.
- Mitra pengolahan.
- Pihak kerja sama lainnya.

Informasi mitra meliputi identitas, kontak, jenis kerja sama, status, dan riwayat transaksi yang relevan.

5.19. Laporan dan Analitik

Sistem menyediakan laporan berdasarkan data aktual.

Jenis laporan meliputi:

- Laporan data warga.
- Laporan pelanggan.
- Laporan pengangkutan.
- Laporan pengumpulan limbah.
- Laporan kontribusi warga.
- Laporan tagihan.
- Laporan pembayaran.
- Laporan pemasukan.
- Laporan pengeluaran.
- Laporan saldo kas.
- Laporan petugas.
- Laporan inventaris.
- Laporan kendaraan.
- Laporan pengaduan.
- Laporan aktivitas sistem.

Laporan dapat difilter berdasarkan:

- Rentang tanggal.
- Bulan.
- Tahun.
- Wilayah.
- Kategori pelanggan.
- Jenis layanan.
- Jenis limbah.
- Petugas.
- Status transaksi.

Hasil laporan dapat diekspor ke format PDF dan Excel (.xlsx).

5.20. Pengaturan Sistem

Seluruh parameter operasional harus dapat dikelola melalui Dashboard Pengurus sesuai kewenangan.

Pengaturan mencakup:

- Identitas organisasi.
- Logo dan informasi tampilan.
- Konten halaman publik.
- Wilayah pelayanan.
- Kategori pelanggan.
- Jenis layanan.
- Tarif layanan.
- Jenis sampah dan limbah.
- Satuan.
- Harga satuan.
- Jadwal.
- Periode.
- Jatuh tempo.
- Ketentuan pembayaran.
- Kontribusi.
- Denda.
- Jabatan.
- Role.
- Permission.
- Kategori transaksi.
- Status.
- Parameter laporan.

Nilai resmi organisasi dan kebijakan operasional ditentukan oleh pihak KPP, bukan ditetapkan secara otomatis oleh sistem.

6. Pengguna dan Hak Akses

SI-KPP menggunakan sistem hak akses berdasarkan peran atau Role-Based Access Control (RBAC).

Satu pengguna dapat memiliki lebih dari satu peran apabila diberikan kewenangan yang sesuai.

Peran awal yang disediakan:

Peran| Kewenangan Umum
Super Admin| Pengelolaan sistem dan akses tertinggi
Ketua KPP| Pengawasan dan pengelolaan organisasi
Sekretaris| Administrasi dan dokumen
Bendahara| Keuangan dan pembayaran
Petugas Operasional| Pelaksanaan kegiatan lapangan
Warga/Pelanggan| Akses data dan layanan pribadi
Auditor/Pengawas| Akses pemeriksaan dan laporan baca-saja

Hak akses harus dapat diatur secara terperinci.

Contoh permission:

- "member.view"
- "member.create"
- "member.update"
- "member.approve"
- "collection.view"
- "collection.create"
- "collection.verify"
- "collection.correct"
- "waste.view"
- "waste.create"
- "waste.update"
- "finance.view"
- "finance.create"
- "finance.verify"
- "finance.export"
- "configuration.view"
- "configuration.update"
- "user.manage"
- "role.manage"
- "permission.manage"
- "audit.view"
- "report.export"

Pemeriksaan hak akses harus dilakukan pada proses backend. Menyembunyikan menu pada tampilan tidak cukup untuk menjamin keamanan data.

Warga hanya boleh mengakses data miliknya sendiri.

7. Sistem Login dan Autentikasi

SI-KPP menggunakan satu halaman login universal.

Tidak tersedia pilihan jenis login, tab login, dropdown jenis pengguna, atau halaman login terpisah berdasarkan peran.

Form login terdiri dari:

1. Identitas akun.
2. PIN atau Password.
3. Tombol Masuk.
4. Tautan pendaftaran warga.

Sistem mengenali jenis akun melalui identitas yang dimasukkan.

Ketentuan kredensial:

Pengguna| Identitas| Kredensial
Warga| Nomor HP| PIN 6 digit
Petugas| ID Petugas| PIN
Pengurus| ID Pengguna| Password
Super Admin| ID Pengguna| Password

Setelah autentikasi berhasil, sistem menentukan akses berdasarkan role dan permission yang tersimpan.

Tujuan pengalihan:

- Warga menuju Portal Warga.
- Petugas menuju Aplikasi Petugas.
- Pengurus menuju Dashboard Pengurus.
- Super Admin menuju Dashboard Pengurus.

Role tidak boleh ditentukan atau dipercaya berdasarkan input dari frontend.

Sistem wajib menerapkan pembatasan percobaan login, penguncian sementara, pengelolaan sesi, pencatatan aktivitas login, dan perlindungan kredensial.

Pemulihan Akun

Pemulihan PIN atau password dilakukan melalui verifikasi identitas secara langsung oleh admin yang berwenang.

Admin dapat melakukan reset kredensial, tetapi tidak dapat melihat PIN atau password pengguna.

Setelah reset, pengguna wajib membuat kredensial baru.

Sistem tidak menggunakan email, OTP SMS, OTP WhatsApp, maupun notifikasi eksternal sebagai mekanisme autentikasi pada tahap awal.

8. Alur Operasional Utama

8.1. Alur Pendaftaran Pelanggan

1. Warga membuka halaman publik.
2. Warga memilih pendaftaran.
3. Warga mengisi data.
4. Sistem memvalidasi formulir.
5. Pengurus memeriksa permohonan.
6. Pengurus memberikan persetujuan atau penolakan.
7. Jika disetujui, sistem membuat data pelanggan.
8. Sistem menerbitkan ID pelanggan dan QR Code.

8.2. Alur Pengangkutan Sampah

1. Pengurus mengatur jadwal dan wilayah.
2. Pengurus memberikan penugasan.
3. Petugas membuka aplikasi.
4. Petugas memilih pekerjaan.
5. Petugas memindai QR Code pelanggan.
6. Sistem memvalidasi pelanggan dan penugasan.
7. Petugas mencatat hasil pelayanan.
8. Sistem menyimpan transaksi setelah backend mengonfirmasi keberhasilan.
9. Data masuk ke riwayat pelayanan dan laporan.

8.3. Alur Pengumpulan Limbah

1. Petugas memindai QR Code pelanggan.
2. Petugas memilih jenis limbah.
3. Petugas memasukkan berat atau jumlah barang.
4. Sistem mengambil satuan dan harga yang berlaku.
5. Sistem menghitung nilai kontribusi.
6. Petugas mengirim pencatatan.
7. Sistem menyimpan transaksi.
8. Data masuk ke rekap kontribusi warga.

8.4. Alur Pembayaran

1. Tagihan atau kewajiban pembayaran tersedia.
2. Warga melakukan pembayaran.
3. Petugas atau pengurus mencatat pembayaran sesuai kewenangan.
4. Jika menggunakan transfer, bukti dan referensi dicatat.
5. Pengurus melakukan verifikasi.
6. Sistem memperbarui status pembayaran setelah proses yang sah.
7. Riwayat pembayaran tersimpan.

8.5. Alur Pembayaran Kontribusi Warga

1. Sistem mengumpulkan transaksi limbah.
2. Data kontribusi dihitung berdasarkan kuantitas dan harga satuan yang berlaku.
3. Pengurus memeriksa rekap periode.
4. Pengurus memproses pembayaran.
5. Sistem mencatat pembayaran kontribusi.
6. Warga dapat melihat riwayat kontribusinya.

9. Prinsip Konfigurasi dan Aturan Operasional

Semua parameter yang dapat berubah harus dikelola melalui Dashboard Pengurus.

Sistem tidak boleh mengunci nilai operasional yang seharusnya dapat dikonfigurasi.

Ketentuan:

- Perubahan konfigurasi harus divalidasi.
- Perubahan penting harus memiliki riwayat.
- Perubahan harus mencatat pengguna dan waktu.
- Konfigurasi yang memiliki masa berlaku harus mendukung tanggal efektif.
- Transaksi lama harus mempertahankan snapshot tarif dan konfigurasi saat transaksi dibuat.
- Perubahan tarif tidak boleh mengubah nilai transaksi historis.
- Nilai wajib yang belum dikonfigurasi tidak boleh digunakan untuk membuat transaksi.
- Pengguna yang tidak memiliki permission tidak boleh mengubah konfigurasi.

10. Keamanan dan Integritas Data

Keamanan merupakan bagian wajib dari seluruh modul SI-KPP.

Ketentuan keamanan:

- Autentikasi seluruh pengguna.
- Hak akses berdasarkan role dan permission.
- Pembatasan akses data berdasarkan kepemilikan.
- Perlindungan kredensial.
- Pembatasan percobaan login.
- Pengelolaan sesi pengguna.
- Validasi data pada sisi server.
- Pencegahan transaksi ganda.
- Pencatatan aktivitas penting.
- Audit perubahan data.
- Pengamanan dokumen dan lampiran.
- Pembatasan akses terhadap informasi sensitif.

Transaksi tidak boleh dinyatakan berhasil sebelum backend mengonfirmasi bahwa data telah tersimpan.

Jika koneksi internet terputus atau server tidak memberikan konfirmasi, sistem harus menampilkan status yang sesuai dan tidak mengklaim transaksi berhasil.

SI-KPP beroperasi secara online. Fitur transaksi offline tidak menjadi bagian dari ketentuan sistem.

11. Audit Trail

Aktivitas penting harus dicatat agar perubahan data dapat ditelusuri.

Informasi audit meliputi:

- Pengguna yang melakukan aktivitas.
- Jenis aktivitas.
- Data yang terpengaruh.
- Waktu aktivitas.
- Nilai sebelum perubahan jika relevan.
- Nilai setelah perubahan jika relevan.
- Alasan perubahan jika diwajibkan.

Audit trail berlaku untuk aktivitas penting seperti perubahan konfigurasi, perubahan transaksi, verifikasi pembayaran, perubahan hak akses, persetujuan pelanggan, dan aktivitas administratif lainnya.

Riwayat audit tidak boleh dapat diubah secara bebas oleh pengguna biasa.

12. Tampilan dan Pengalaman Pengguna

SI-KPP harus memiliki antarmuka yang modern, minimalis, profesional, dan konsisten.

Arah desain:

- Tampilan bersih dan terstruktur.
- Hierarki informasi yang jelas.
- Tipografi modern.
- Ruang kosong yang proporsional.
- Navigasi sederhana.
- Komponen antarmuka konsisten.
- Responsif pada desktop, tablet, dan perangkat seluler.
- Mendukung mode terang dan gelap.
- Animasi halus dan tidak berlebihan.
- Memperhatikan aksesibilitas.
- Mendukung pengaturan reduced motion.

Aplikasi Petugas harus mengutamakan penggunaan melalui perangkat seluler.

Portal Warga harus mudah dipahami oleh pengguna umum.

Dashboard Pengurus harus mengutamakan efisiensi administrasi dan kemudahan pemantauan.

13. Prinsip Pengembangan

Pengembangan SI-KPP harus mengikuti prinsip berikut:

1. Sistem dibangun sebagai aplikasi operasional yang benar-benar berfungsi, bukan sekadar tampilan demonstrasi.
2. Seluruh antarmuka terhubung dengan backend dan basis data yang sama.
3. Setiap fitur harus memiliki proses bisnis yang jelas.
4. Setiap tombol dan formulir harus memiliki fungsi nyata.
5. Data yang ditampilkan harus berasal dari sumber data yang benar.
6. Validasi penting dilakukan pada sisi server.
7. Semua konfigurasi operasional harus dapat dikelola.
8. Hak akses harus diperiksa pada setiap tindakan yang dilindungi.
9. Perubahan data penting harus tercatat.
10. Transaksi harus mempertahankan integritas data.
11. Tampilan harus responsif dan konsisten.
12. Fitur yang belum terintegrasi tidak boleh diklaim sudah berfungsi.
13. Pengembangan harus memperhatikan keamanan, pemeliharaan, dan pengembangan lanjutan.

14. Batasan Sistem

Ketentuan awal SI-KPP:

- Sistem berbasis website.
- Sistem menyediakan tiga antarmuka utama.
- Sistem menggunakan satu ekosistem data terintegrasi.
- Sistem beroperasi secara online.
- Sistem memiliki satu form login universal.
- Sistem mendukung pembayaran tunai dan transfer.
- Verifikasi transfer dilakukan secara manual oleh pengurus berwenang.
- Sistem menyediakan laporan PDF dan Excel.
- Sistem tidak menggunakan payment gateway pada tahap awal.
- Sistem tidak menggunakan OTP eksternal.
- Sistem tidak menyediakan transaksi offline.
- Kebijakan resmi dan nilai operasional ditentukan oleh pihak KPP.

15. Pengembangan Bertahap

Pengembangan dilakukan secara bertahap agar setiap bagian dapat diuji sebelum digunakan.

Tahap 1 — Fondasi Sistem

- Struktur aplikasi.
- Halaman publik.
- Login universal.
- Manajemen pengguna.
- Role dan permission.
- Pengaturan sistem.
- Audit dasar.

Tahap 2 — Administrasi dan Pelanggan

- Pendaftaran warga.
- Persetujuan pendaftaran.
- Data warga.
- Data pelanggan.
- Data rumah.
- ID pelanggan.
- QR Code.

Tahap 3 — Operasional Lapangan

- Manajemen petugas.
- Wilayah pelayanan.
- Jadwal.
- Penugasan.
- Pengangkutan sampah.
- Pengumpulan limbah.
- Riwayat aktivitas.

Tahap 4 — Keuangan

- Tagihan.
- Pembayaran.
- Verifikasi transfer.
- Kontribusi warga.
- Buku kas.
- Pemasukan dan pengeluaran.

Tahap 5 — Manajemen Pendukung

- Inventaris.
- Kendaraan.
- BBM.
- Pengaduan.
- Arsip dokumen.
- Kemitraan.
- Notifikasi internal.

Tahap 6 — Laporan dan Penyempurnaan

- Dashboard analitik.
- Laporan operasional.
- Laporan keuangan.
- Ekspor PDF.
- Ekspor Excel.
- Pengujian menyeluruh.
- Penyempurnaan keamanan.
- Optimasi pengalaman pengguna.

Urutan tahap dapat disesuaikan berdasarkan ketergantungan modul, tetapi integritas sistem dan persyaratan keamanan tetap wajib dipenuhi.

16. Kriteria Penyelesaian Fitur

Suatu fitur hanya dapat dinyatakan selesai apabila:

- Antarmuka tersedia dan berfungsi.
- Proses backend telah berjalan.
- Data tersimpan dengan benar.
- Validasi telah diterapkan.
- Hak akses telah diuji.
- Kondisi gagal telah ditangani.
- Riwayat aktivitas tersedia jika diperlukan.
- Data dapat ditampilkan kembali.
- Tidak menggunakan data simulasi sebagai pengganti integrasi.
- Tidak terdapat tombol atau fungsi yang hanya bersifat dekoratif.
- Fitur telah diuji pada perangkat yang relevan.

17. Pengembangan Selanjutnya

SI-KPP dapat dikembangkan lebih lanjut sesuai kebutuhan organisasi, antara lain:

- Optimasi rute pengangkutan.
- Pengelolaan proses pengolahan sampah.
- Pengadaan barang dan kebutuhan operasional.
- Pengelolaan anggaran.
- Pengelolaan insentif petugas.
- Pengembangan kemitraan.
- Transparansi informasi publik.
- Analisis kinerja layanan.
- Pengembangan sistem pemantauan operasional.

Penambahan fitur dilakukan tanpa mengganggu integritas data dan proses utama yang sudah berjalan.

18. Penutup

SI-KPP dirancang sebagai pusat pengelolaan administrasi dan operasional KPP yang terintegrasi, transparan, dan dapat dikembangkan sesuai kebutuhan organisasi.

Sistem ini menghubungkan pengurus, petugas, dan warga dalam satu lingkungan layanan digital.

Seluruh fitur, aturan operasional, konfigurasi, dan kewenangan harus dapat dikelola secara terstruktur. Implementasi harus mengutamakan fungsi nyata, keamanan, integritas data, kemudahan penggunaan, serta kemudahan pemeliharaan.

SI-KPP — Satu Sistem untuk Administrasi, Operasional, Pelayanan, dan Pengawasan KPP.
