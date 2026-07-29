# Kasir POS - Aplikasi Kasir Makanan & Minuman

Aplikasi kasir (Point of Sale) berbasis web yang bisa dijalankan di tablet/Android sebagai PWA (Progressive Web App).

## Fitur

- ✅ **Manajemen Menu** — Tambah, edit, hapus item makanan & minuman
- ✅ **Transaksi Kasir** — Input pesanan, hitung total, proses pembayaran
- ✅ **Cetak Struk** — Print receipt via browser (support thermal printer)
- ✅ **Laporan** — Lihat income harian, mingguan, bulanan
- ✅ **Riwayat Transaksi** — Cek semua transaksi sebelumnya
- ✅ **Offline Mode** — Data tersimpan lokal di device (IndexedDB)
- ✅ **PWA** — Bisa di-install ke home screen

## Cara Menjalankan

### Opsi 1: Langsung dari File (Simple)
Buka `index.html` di browser. Namun service worker & PWA fitur memerlukan server.

### Opsi 2: Local Server (Recommended)
Pakai salah satu:

```bash
# Python
python -m http.server 8000

# Node.js (install dulu: npm i -g serve)
npx serve .

# PHP
php -S localhost:8000
```

Lalu buka `http://localhost:8000` di browser tablet/Android.

### Opsi 3: Install sebagai PWA
1. Buka app di Chrome (Android/tablet)
2. Klik menu ⋮ → "Add to Home Screen" / "Install App"
3. App akan muncul di home screen seperti native app

## Integrasi Printer Struk

Saat ini menggunakan `window.print()` yang compatible dengan semua printer. 
Untuk thermal printer 58mm/80mm:
1. Connect printer via USB/Bluetooth ke tablet
2. Set printer sebagai default printer
3. Saat print struk, pilih printer thermal tersebut

> Kalau nanti sudah tau merk printer-nya, bisa di-upgrade ke ESC/POS direct printing.

## Teknologi

- Pure HTML/CSS/JavaScript (tanpa framework)
- IndexedDB untuk local storage
- Service Worker untuk offline support
- Responsive design (tablet & mobile friendly)

## Struktur File

```
kasir-app/
├── index.html          # Main HTML
├── manifest.json       # PWA manifest
├── sw.js              # Service Worker
├── css/
│   └── style.css      # Styling
├── js/
│   ├── db.js          # Database layer (IndexedDB)
│   ├── app.js         # Main app controller
│   ├── kasir.js       # Kasir page logic
│   ├── menu.js        # Menu management
│   ├── laporan.js     # Reports/laporan
│   ├── riwayat.js     # Transaction history
│   └── print.js       # Receipt printing
└── icons/
    ├── icon-192.svg   # PWA icon
    └── icon-512.svg   # PWA icon large
```
