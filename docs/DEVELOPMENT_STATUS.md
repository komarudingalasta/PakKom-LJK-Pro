# PakKom LJK Pro V2.3.3 Adaptive OMR Preview

Audit mengambil `main` pada `17972abdf65907be9547103871275dadb9746d4b`
dan `v2.3-adaptive-omr` pada `59e53f21d1fee94dfff80f9b0d50c76a7371b412`.
Branch pengembangan mula-mula memuat index, service worker, dan README.
Physical Boundary Lock yang sudah ada dipertahankan. Tidak ada workflow
pengujian pada HEAD awal branch pengembangan.

| Milestone | Status | Bukti atau batas |
| --- | --- | --- |
| V2.3.0 geometri | INTEGRATED | Pertahankan kandidat guided/direct dan bukti garis dari V2.2.4. Validasi ulang keempat garis dan margin skor 180° sebelum pembacaan. |
| V2.3.1 kalibrasi grup | TESTED | Lima fit lokal independen, batas translasi ±4 piksel kanonik dan skala ±1,5%. 200 kasus sintetis memeriksa posisi pusat pada variasi translasi dan kontras. |
| V2.3.2 OMR | TESTED | Sampel dari foto, normalisasi lokal, penyempurnaan pusat terbatas, review untuk kosong/ganda/meragukan. Validasi terikat gambar, sudut, dan jumlah soal aktif. |
| V2.3.3 kamera | TESTED | Countdown direset saat geometri, orientasi, ketajaman, pencahayaan, atau stabilitas gagal. Chromium menolak Auto Capture gambar simulasi non-LJK dan menguji foto manual serta cleanup stream. Keberhasilan Auto Capture pada perangkat fisik belum diukur. |
| V2.3.4 kinerja/UI | IN PROGRESS | Analisis kamera dibatasi 640 px dan satu sesi sinkron per timer. Empat viewport Chromium diuji. Belum ada benchmark perangkat referensi. |
| V2.3.5 master | BLOCKED | Menunggu foto atau scan master fisik kosong sebagai berkas. Template bawaan pada checkpoint ini adalah koordinat lama dari source Pro. |
| V2.3.6 diagnostik | TESTED | JSON memuat ukuran, koordinat sudut, kegagalan, bukti orientasi, kelompok, jumlah cincin, dan waktu kalibrasi/OMR. Ekspor tidak memuat siswa, jawaban per soal, atau piksel. |
| V2.3.7 kompatibilitas | IN PROGRESS | Nama Local Storage dan IndexedDB lama dipertahankan. Chromium membaca ulang konfigurasi dan blob foto fixture secara offline. Safari iOS, perangkat fisik, dan keseluruhan data produksi belum diuji. |
| V2.3.8–Final Stable | BLOCKED | Dataset fisik, ground truth, perangkat, benchmark, dan bukti seluruh release gate belum tersedia. |

## Arsitektur dan kompatibilitas

`index.html` memanggil `scanner/adaptive.mjs`, `scanner/omr.mjs`,
dan `scanner/camera-validation.mjs` melalui ES Modules. Homografi
memetakan sampel dari grid kanonik langsung ke foto. Kandidat dipilih
dengan bukti garis fisik, pola cincin, dan nomor soal. Grup yang gagal
menahan pembacaan. Pusat lingkaran dengan bukti lemah memakai fit grup.

Antrean lama tetap tersedia untuk review. Simpan skor baru dari antrean
memerlukan pembacaan ulang dengan validasi saat ini. Field koordinat pusat
baru bersifat opsional dan pembaca rekap lama tetap memakai default
bila field tersebut tidak ada. Tidak ada migrasi destruktif.

Cache memuat modul scanner dan PDF.js 4.10.38 lokal. Kode, lisensi, dan
hash PDF diambil dari branch Pro sebelumnya. Preview harus disajikan
pada origin terpisah dari produksi. Rollback adalah memuat kembali commit
produksi `17972ab`. Restore tidak memerlukan penghapusan database.

## Protokol penerimaan

- Foto layak memuat keempat tepi PG dan seluruh kelompok di resolusi yang
  memungkinkan label dan pilihan dikonfirmasi oleh pembaca independen.
  Definisikan batas blur dan ukuran PG setelah dataset pilot diukur.
- Catat penolakan secara terpisah untuk foto terpotong, non-LJK, dan
  kasus ambigu. Kasus layak yang gagal tetap masuk penyebut deteksi.
- Gunakan dua anotator untuk sudut, orientasi, dan status jawaban. Adjudikasi
  perbedaan sebelum skoring. Laporkan pembilang dan penyebut.
- Catat model perangkat, versi OS/browser, kondisi cahaya, serta dimensi
  sumber tiap sesi. Uji kamera langsung, native, galeri dan antrean.
- Jalankan minimal 20 percobaan Auto Capture per platform, termasuk
  pergeseran di tengah countdown. Catat salah tangkap dan gagal tangkap.
- Ukur waktu deteksi end-to-end pada perangkat referensi sebelum
  membandingkan dengan target kasus normal dan kompleks.

Kasus sintetis checkpoint berfokus pada perpindahan dan kontras untuk
fit grup. Jumlah tersebut tidak dihitung sebagai foto fisik atau
pengujian Auto Capture perangkat. Changelog mencatat perubahan preview.
