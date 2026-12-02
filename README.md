# PakKom LJK Scanner Pro V1.1 (development)
Buat repository baru pakkom-ljk-pro, upload index.html dan sw.js ke root, aktifkan Pages dari main / root. Jangan timpa repository publik lama. GitHub Pages publik bukan akses pribadi.

Scan Massal menerima foto dan PDF (satu LJK per halaman). PDF.js 4.10.38 dimuat dari CDN jsDelivr; internet diperlukan untuk PDF, tidak dijamin offline. Foto, antrean IndexedDB dan rekap lokal tidak memerlukan server. Format nama file 9F-01.jpg atau PDF satu halaman; PDF multi halaman menggunakan kelas default dan urutan yang dikonfirmasi atau input manual. Pilih file, metode identitas, mulai, periksa hasil, simpan semua valid. Jeda berlaku setelah item berjalan selesai. Antrean terpisah dari versi publik. Backup rekap lama dapat direstore, tetapi mengganti rekap Pro.

Status: prototipe pengembangan, pemeriksaan sintaks saja. Uji perangkat, PDF, deteksi dan penyimpanan sebelum penggunaan nyata. PDF gagal saat CDN tidak tersedia; pilih gambar sebagai alternatif. Jangan gunakan data siswa asli untuk pengujian awal.

Hotfix 1: inisialisasi halaman dipindahkan setelah deklarasi kamera dan binding antrean.

V1.1: Database Siswa, impor XLSX (sheet pertama) / CSV, template dan ekspor, pencocokan kelas/absen, filter belum scan, backup biodata. NIS opsional; gunakan format teks untuk nol awal. Impor XLSX memerlukan browser modern dengan DecompressionStream; CSV alternatif.

## V1.2 Burgundy
Tema burgundy, dashboard ujian aktif dan statistik database siswa. Mesin scanner dan namespace penyimpanan V1.1 dipertahankan. Tombol PDF membuka antrean impor yang sama dengan Scan Massal.

## V1.3 Burgundy Turbo
Mengadopsi searchArea V2.9: pencarian 800/1100 px, sampel lingkaran, Web Worker dengan fallback sinkron. Pembacaan otomatis tetap memakai validasi alignment dan verifikasi Pro. Antrean menunggu Promise deteksi sebelum snapshot. PDF yang sama digunakan kembali selama batch, lalu ditutup. Preview kamera 360 px, interval 550 ms, resolusi ideal kamera 1280x720. Timer mencakup deteksi dan pembacaan, bukan waktu memilih foto. Batalkan/atur manual tersedia selama worker berjalan; fallback sinkron dapat memblokir UI. Namespace data tetap. Uji kamera, PDF, akurasi dan kecepatan pada HP sebelum produksi.
