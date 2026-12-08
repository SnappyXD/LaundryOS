# LaundryOS

Aplikasi operasional UMKM laundry: antrian dan tracking cucian, QR tag anti-tertukar,
kasir POS, pratinjau pesan Bot WhatsApp, dan laporan keuangan bulanan.
Data pesanan tersimpan di perangkat.

## Pasang di Android

1. Buka halaman **Releases** di repo ini dan unduh file `.apk` terbaru.
2. Buka file yang diunduh.
3. Jika diminta, izinkan "Pasang dari sumber tidak dikenal" untuk browser atau aplikasi Files.
4. Ketuk **Install**, lalu buka LaundryOS.

Catatan: Android bisa menampilkan peringatan Play Protect karena aplikasi tidak berasal
dari Play Store. Pilih "Install anyway" jika kamu percaya sumbernya.

## Jalankan untuk pengembangan

```bash
npm install
npx expo start
```

Scan QR dengan Expo Go (Android/iOS).

## Build APK

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
