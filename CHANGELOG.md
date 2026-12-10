# Changelog

## V2.3.3 Adaptive OMR Preview

- Verifikasi garis fisik dan orientasi sebelum membaca atau menyimpan koreksi.
- Luruskan pengambilan sampel dengan homografi. Fit lima kelompok secara
  independen, lalu geser pusat hanya jika bukti cincin mendukung.
- Pisahkan pembacaan OMR, fitur visual, dan pemeriksaan Auto Capture.
- Syaratkan geometri, orientasi, fokus, cahaya, dan stabilitas sebelum
  countdown. Izinkan foto HD bila browser menawarkan ImageCapture.
- Simpan diagnostik tanpa informasi siswa. Pertahankan data lama dan
  tandai antrean belum tervalidasi agar dibaca ulang sebelum skor baru.
- Bundel PDF.js lokal dan tambah pengujian Node/Chromium di GitHub Actions.

Preview ini berada pada branch pengembangan. Rilis stabil menunggu
pengujian foto fisik dan perangkat.
