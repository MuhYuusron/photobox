# POTOBOK.KODOL — Industrial Photobooth Studio

Website fotobox bertema industrial berbasis HTML, CSS, dan JavaScript murni (siap hosting langsung di GitHub Pages, Vercel, atau Netlify).

## Fitur Utama
- **Mode Kamera, Upload (Drag & Drop), & Demo**
- **12 Preset Efek Film Industrial:** `RAW`, `RUST 400`, `TUNGSTEN`, `NOIR BW`, `SILVER`, `AMBER CRT`, `CCTV NV`, `BLUEPRINT`, `HAZARD`, `CONCRETE`, `VHS 98`, `CHROME X` + kalibrasi grain, vignette, kontras, kecerahan, scanlines, dan date stamp.
- **AI Face Tracking / AR (MediaPipe Face Landmarker):**
  - Helm proyek (`HELM PROYEK`), kacamata las (`LAS GOGGLES`), visor HUD (`VISOR HUD`), masker gas (`MASKER GAS`), topeng las (`TOPENG LAS`), kupluk (`KUPLUK`), dan headset radio (`HEADSET`) otomatis mengikuti kepala/wajah.
  - Tato wajah auto-track (`BARCODE`, `GEAR`, `TARGET`, `HAZARD`, `IRON X`, `KDL-04`, `VOLT`, `STAR`) dengan pilihan posisi (`PIPI KIRI`, `PIPI KANAN`, `DAHI`, `BWH MATA KIRI`, `BWH MATA KANAN`, `DAGU`, dll.), warna tinta, ukuran, dan opasitas.
- **9 Filter Overlay Industrial (multi-pilih):** pita hazard, goresan plat, karat tepi, light leak, HUD target, plat & baut, label danger, stensil 04, dan garis klem.
- **8 Template Kartu/Frame & 6 Tema Material:** `STRIP-04`, `GRID-2×2`, `STEEL-ID`, `FILM-SHEET`, `WORKER-ID`, `TICKET-LAB`, `DUO-SLATE`, `COVER-IND`.
- **Galeri Lokal (`localStorage`):** simpan hasil cetak kartu, unduh ulang, atau hapus.
- **Export HD PNG, Salin ke Clipboard, & Cetak (`window.print()`).**

## Menjalankan Lokal
Buka `index.html` melalui server lokal (mis. Live Server di VS Code) atau HTTPS agar akses kamera dan AI face tracking berjalan optimal.
