<div align="center">

# 🧺 LaundryOS

### Aplikasi Operasional UMKM Laundry — Catat Cepat, Lacak Rapi, Untung Jelas

Antrian & tracking cucian • QR tag anti-tertukar • Kasir POS • Pratinjau Bot WhatsApp • Laporan keuangan bulanan

![Platform](https://img.shields.io/badge/Platform-Android-10B981?style=for-the-badge&logo=android&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-React_Native-1F4E78?style=for-the-badge&logo=expo&logoColor=white)
![Offline](https://img.shields.io/badge/Data-Tersimpan_di_HP-E67E22?style=for-the-badge)

**[⬇️ Unduh APK Terbaru](../../releases/latest)**

</div>

---

## ✨ Kenapa LaundryOS?

Kebanyakan outlet laundry kecil masih mencatat di buku nota. Cucian tertukar, pelanggan
lupa mengambil, dan omzet bulanan susah dihitung. LaundryOS dibuat khusus untuk **pemilik
dan kasir outlet**: satu aplikasi, tanpa ribet, langsung dipakai.

## 🚀 Fitur Utama

| | Fitur | Keterangan |
|---|---|---|
| 📋 | **Antrian & Tracking** | Pantau setiap cucian per tahap, dari diterima sampai siap diambil |
| 🔍 | **Pencarian Cepat** | Cari berdasarkan nama, kode `#LOS`, atau nomor WhatsApp |
| 🧾 | **Kasir POS** | Input pesanan dalam hitungan detik: berat, layanan, antar-jemput, status bayar |
| 🏷️ | **QR Tag Keranjang** | Setiap pesanan punya tag sendiri supaya cucian tidak tertukar |
| 💬 | **Pratinjau Bot WhatsApp** | Pesan otomatis "cucian siap diambil" siap dikirim ke pelanggan |
| 📊 | **Laporan Keuangan** | Omzet bulanan, biaya operasional, dan laba bersih dalam satu layar |
| 💾 | **Data Permanen** | Pesanan dan paket langganan tetap ada walau aplikasi ditutup |
| 🔄 | **Reset Data Contoh** | Kembalikan ke data demo kapan saja dari tab Laporan |

## 📲 Pasang di Android

1. Buka halaman **[Releases](../../releases)** di repo ini dan unduh file `.apk` terbaru.
2. Buka file yang diunduh.
3. Jika diminta, izinkan **"Pasang dari sumber tidak dikenal"** untuk browser atau aplikasi Files.
4. Ketuk **Install**, lalu buka **LaundryOS**.

> [!NOTE]
> Android bisa menampilkan peringatan Play Protect karena aplikasi tidak berasal dari
> Play Store. Pilih **"Install anyway"** jika kamu percaya sumbernya.

## 🛠️ Jalankan untuk Pengembangan

**Prasyarat:** [Node.js](https://nodejs.org) LTS dan aplikasi **Expo Go** di HP
(Android/iOS).

```bash
# 1. Pasang dependensi
npm install

# 2. Pastikan paket berikut terpasang (jika belum)
npx expo install @expo/vector-icons @react-native-async-storage/async-storage

# 3. Jalankan
npx expo start
```

Scan QR yang muncul di terminal dengan Expo Go. Jika tampilan tidak berubah setelah
mengganti kode, jalankan ulang dengan cache bersih: `npx expo start -c`.

## 📦 Build APK

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

- Profil **`preview`** menghasilkan file **APK** yang bisa langsung dipasang.
- Profil **`production`** menghasilkan **AAB** untuk diunggah ke Play Store.
- Saat ditanya soal emulator di akhir build, jawab **No**. APK sudah jadi dan bisa
  diunduh dari link yang ditampilkan.

## 🧰 Teknologi

- **React Native** + **Expo** (single file `App.js`)
- **AsyncStorage** untuk penyimpanan lokal di perangkat
- **Ionicons** (`@expo/vector-icons`) untuk ikon
- **EAS Build** untuk membuat APK

## 🗂️ Struktur Proyek

```
laundryos/
├── App.js        # Seluruh aplikasi
├── app.json      # Nama, versi, dan ID paket Android
├── eas.json      # Profil build APK (preview) dan AAB (production)
└── README.md
```

## 🤝 Kontribusi

Saran dan temuan bug sangat diterima. Buka **Issue** di repo ini atau kirim **Pull Request**.

---

<div align="center">

Dibuat untuk UMKM laundry Indonesia 🇮🇩

</div>
