// =====================================================================
// LaundryOS | Aplikasi Operasional UMKM Laundry (khusus outlet)
// React Native (Expo) - single file App.js
// Dependensi: react, react-native, @expo/vector-icons, @react-native-async-storage/async-storage
// Data pesanan tersimpan permanen di perangkat (AsyncStorage).
// =====================================================================

import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Platform,
  StatusBar,
  SafeAreaView,
  KeyboardAvoidingView,
  Switch,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ---------------------------------------------------------------------
// Konstanta & tema
// ---------------------------------------------------------------------
const COLORS = {
  navy: '#1F4E78',
  navyDark: '#163A5A',
  navySoft: '#E8EFF6',
  orange: '#E67E22',
  orangeSoft: '#FDF0E3',
  bg: '#F4F7FA',
  card: '#FFFFFF',
  text: '#1B2733',
  muted: '#6B7A89',
  line: '#DCE3EA',
  green: '#27AE60',
  greenSoft: '#E6F6EC',
  red: '#C0392B',
  redSoft: '#FBEAE8',
};

const OUTLET = 'LaundryOS Panam';

const STAGES = ['Diterima', 'Dicuci', 'Dikeringkan', 'Disetrika', 'Siap Diambil'];
const STAGE_ICONS = [
  'receipt-outline',
  'water-outline',
  'sunny-outline',
  'shirt-outline',
  'checkmark-done-circle-outline',
];
const STAGE_COLORS = ['#7F8C8D', '#2E86C1', '#F1C40F', '#8E44AD', '#27AE60'];

const LAYANAN = {
  reguler: { label: 'Reguler', harga: 6000, estimasi: '2-3 hari', icon: 'time-outline' },
  kilat: { label: 'Kilat', harga: 10000, estimasi: '1 hari', icon: 'flash-outline' },
};
const BIAYA_ANTAR = 1000;

const PLANS = [
  {
    key: 'Basic',
    harga: 35000,
    fitur: [
      'Tag QR anti-tertukar',
      'Tracking status cucian',
      'Nota digital tanpa batas',
      'Laporan bulanan sederhana',
    ],
  },
  {
    key: 'Pro',
    harga: 50000,
    fitur: [
      'Semua fitur Basic',
      'Notifikasi Bot WhatsApp otomatis',
      'Laporan laba bersih & piutang',
      'Dukungan prioritas via WhatsApp',
    ],
  },
];

// Rekap transaksi bulan berjalan yang sudah tercatat sebelum data di layar ini
const REKAP_SEBELUMNYA = { omzet: 3250000, kg: 520, antar: 40 };

// Estimasi biaya operasional bulanan
const BIAYA_TETAP = [
  { label: 'Listrik & air', nilai: 450000, icon: 'flash-outline' },
  { label: 'Gaji karyawan paruh waktu', nilai: 900000, icon: 'people-outline' },
  { label: 'Gas LPG & perawatan mesin', nilai: 250000, icon: 'construct-outline' },
];
const BAHAN_PER_KG = 900; // deterjen, pewangi, plastik
const BENSIN_PER_ANTAR = 1500;

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

// ---------------------------------------------------------------------
// Data contoh (UMKM area Panam / Marpoyan, Pekanbaru)
// bayar: 'Lunas' | 'DP' | 'Belum Bayar'  (DP dihitung 50% dari total)
// tahap: indeks pada STAGES
// ---------------------------------------------------------------------
const INITIAL_ORDERS = [
  {
    id: 1, kode: '#LOS-01', nama: 'Bu Ratna Sari', wa: '081276112233',
    alamat: 'Jl. Garuda Sakti, Panam', berat: 4.5, layanan: 'reguler',
    antar: false, bayar: 'Lunas', tahap: 1, diambil: false, total: 27000,
  },
  {
    id: 2, kode: '#LOS-02', nama: 'Kos Putri Melati', wa: '085265009876',
    alamat: 'Jl. Bukit Raya, Marpoyan', berat: 7, layanan: 'kilat',
    antar: true, bayar: 'DP', tahap: 2, diambil: false, total: 71000,
  },
  {
    id: 3, kode: '#LOS-03', nama: 'Pak Hendra', wa: '082170345511',
    alamat: 'Jl. Tuanku Tambusai, Panam', berat: 3, layanan: 'reguler',
    antar: false, bayar: 'Belum Bayar', tahap: 0, diambil: false, total: 18000,
  },
  {
    id: 4, kode: '#LOS-04', nama: 'Kak Dewi Anggraini', wa: '081365778899',
    alamat: 'Marpoyan Damai', berat: 5.5, layanan: 'reguler',
    antar: true, bayar: 'Lunas', tahap: 3, diambil: false, total: 34000,
  },
  {
    id: 5, kode: '#LOS-05', nama: 'Warung Bu Siti', wa: '081910224466',
    alamat: 'Jl. HR Soebrantas, Panam', berat: 10, layanan: 'kilat',
    antar: false, bayar: 'Lunas', tahap: 4, diambil: false, total: 100000,
  },
  {
    id: 6, kode: '#LOS-06', nama: 'Mas Fajar', wa: '087892113344',
    alamat: 'Jl. Sukakarya, Marpoyan', berat: 2, layanan: 'kilat',
    antar: false, bayar: 'Belum Bayar', tahap: 1, diambil: false, total: 20000,
  },
];

// ---------------------------------------------------------------------
// Fungsi bantu
// ---------------------------------------------------------------------
const rupiah = (n) =>
  'Rp' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const formatBerat = (n) => String(n).replace('.', ',');

const hitungTotal = (berat, layanan, antar) =>
  Math.round(berat * LAYANAN[layanan].harga + (antar ? BIAYA_ANTAR : 0));

const terbayar = (o) =>
  o.bayar === 'Lunas' ? o.total : o.bayar === 'DP' ? Math.round(o.total * 0.5) : 0;

const warnaBayar = (b) =>
  b === 'Lunas'
    ? { fg: COLORS.green, bg: COLORS.greenSoft }
    : b === 'DP'
    ? { fg: COLORS.orange, bg: COLORS.orangeSoft }
    : { fg: COLORS.red, bg: COLORS.redSoft };

const nomorWA = (wa) => {
  const d = (wa || '').replace(/\D/g, '');
  if (d.startsWith('0')) return '62' + d.slice(1);
  if (d.startsWith('62')) return d;
  return d;
};

const pesanWA = (o) => {
  const sisa = o.total - terbayar(o);
  const lines = [
    `Halo Kak ${o.nama} \uD83D\uDC4B`,
    '',
    `Cucian Kakak dengan kode ${o.kode} (${formatBerat(o.berat)} kg, layanan ${LAYANAN[o.layanan].label}) sudah *SIAP DIAMBIL* \u2705`,
    '',
    `Total tagihan: ${rupiah(o.total)}`,
    sisa > 0
      ? `Status bayar: ${o.bayar}, sisa pembayaran ${rupiah(sisa)}`
      : 'Status bayar: Lunas',
    '',
    o.antar
      ? 'Kurir kami akan segera mengantar cucian ke alamat Kakak.'
      : `Silakan ambil di ${OUTLET} (buka 08.00-20.00 WIB). Tunjukkan kode ${o.kode} ke kasir.`,
    '',
    'Terima kasih sudah mempercayakan cucian Kakak ke LaundryOS \uD83E\uDDFA',
  ];
  return lines.join('\n');
};

// Matriks visual bergaya QR (deterministik dari kode pesanan)
const buatMatriksQR = (seed) => {
  const N = 25;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
  }
  h = h || 1;
  const rnd = () => {
    h = (h ^ (h << 13)) >>> 0;
    h = (h ^ (h >>> 17)) >>> 0;
    h = (h ^ (h << 5)) >>> 0;
    return h / 4294967296;
  };
  const m = [];
  for (let r = 0; r < N; r++) {
    const row = [];
    for (let c = 0; c < N; c++) row.push(rnd() > 0.52);
    m.push(row);
  }
  const finder = (i, j) =>
    i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4);
  const corners = [
    [0, 0],
    [0, N - 7],
    [N - 7, 0],
  ];
  corners.forEach(([r0, c0]) => {
    for (let i = -1; i <= 7; i++) {
      for (let j = -1; j <= 7; j++) {
        const r = r0 + i;
        const c = c0 + j;
        if (r < 0 || c < 0 || r >= N || c >= N) continue;
        m[r][c] = i >= 0 && i <= 6 && j >= 0 && j <= 6 ? finder(i, j) : false;
      }
    }
  });
  return m;
};

// ---------------------------------------------------------------------
// Komponen kecil
// ---------------------------------------------------------------------
function Badge({ label, fg, bg, icon }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      {icon ? <Ionicons name={icon} size={12} color={fg} style={{ marginRight: 4 }} /> : null}
      <Text style={[styles.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

function Header() {
  const tanggal = new Date();
  return (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View style={styles.logoBox}>
          <Ionicons name="shirt" size={22} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>
            Laundry<Text style={{ color: COLORS.orange }}>OS</Text>
          </Text>
          <Text style={styles.headerSub}>{OUTLET}</Text>
        </View>
        <View style={styles.headerDate}>
          <Text style={styles.headerDateText}>
            {BULAN[tanggal.getMonth()]} {tanggal.getFullYear()}
          </Text>
        </View>
      </View>
    </View>
  );
}

function ProgressBar({ tahap }) {
  const persen = ((tahap + 1) / STAGES.length) * 100;
  return (
    <View style={styles.progressTrack}>
      <View
        style={[
          styles.progressFill,
          { width: `${persen}%`, backgroundColor: STAGE_COLORS[tahap] },
        ]}
      />
    </View>
  );
}

function OrderCard({ o, onNext, onQR, onLunasi, onPickup }) {
  const bayar = warnaBayar(o.bayar);
  const siap = o.tahap === STAGES.length - 1;
  const sisa = o.total - terbayar(o);
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.kodeBox}>
          <Ionicons name="qr-code-outline" size={14} color={COLORS.navy} />
          <Text style={styles.kodeText}>{o.kode}</Text>
        </View>
        <Badge label={o.bayar} fg={bayar.fg} bg={bayar.bg} />
      </View>

      <Text style={styles.cardName}>{o.nama}</Text>
      <Text style={styles.cardAddr}>
        <Ionicons name="location-outline" size={12} color={COLORS.muted} /> {o.alamat}
      </Text>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="scale-outline" size={14} color={COLORS.navy} />
          <Text style={styles.infoText}>{formatBerat(o.berat)} kg</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name={LAYANAN[o.layanan].icon} size={14} color={COLORS.orange} />
          <Text style={styles.infoText}>{LAYANAN[o.layanan].label}</Text>
        </View>
        {o.antar ? (
          <View style={styles.infoItem}>
            <Ionicons name="bicycle-outline" size={14} color={COLORS.navy} />
            <Text style={styles.infoText}>Pesan-antar</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.statusRow}>
        <Badge
          label={o.diambil ? 'Sudah diambil' : STAGES[o.tahap]}
          fg={o.diambil ? COLORS.muted : STAGE_COLORS[o.tahap]}
          bg={o.diambil ? '#EEF1F4' : COLORS.bg}
          icon={o.diambil ? 'checkmark-circle-outline' : STAGE_ICONS[o.tahap]}
        />
        <Text style={styles.totalText}>{rupiah(o.total)}</Text>
      </View>
      <ProgressBar tahap={o.diambil ? STAGES.length - 1 : o.tahap} />
      {sisa > 0 ? (
        <Text style={styles.sisaText}>Sisa pembayaran {rupiah(sisa)}</Text>
      ) : null}

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.btnOutline} onPress={() => onQR(o)} activeOpacity={0.8}>
          <Ionicons name="qr-code-outline" size={16} color={COLORS.navy} />
          <Text style={styles.btnOutlineText}>Lihat QR Tag</Text>
        </TouchableOpacity>

        {!o.diambil && !siap ? (
          <TouchableOpacity style={styles.btnPrimary} onPress={() => onNext(o)} activeOpacity={0.85}>
            <Text style={styles.btnPrimaryText}>Next Stage</Text>
            <Ionicons name="arrow-forward-circle" size={18} color="#fff" />
          </TouchableOpacity>
        ) : null}

        {!o.diambil && siap ? (
          <TouchableOpacity style={styles.btnGreen} onPress={() => onPickup(o)} activeOpacity={0.85}>
            <Ionicons name="bag-check-outline" size={17} color="#fff" />
            <Text style={styles.btnPrimaryText}>Tandai Diambil</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {sisa > 0 ? (
        <TouchableOpacity style={styles.btnLink} onPress={() => onLunasi(o)} activeOpacity={0.7}>
          <Ionicons name="cash-outline" size={15} color={COLORS.orange} />
          <Text style={styles.btnLinkText}>Tandai lunas ({rupiah(sisa)})</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

function QRTagModal({ order, onClose }) {
  const matriks = useMemo(() => (order ? buatMatriksQR(order.kode + order.nama) : []), [order]);
  if (!order) return null;
  const cell = 9;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.tagCard}>
          <View style={styles.tagHeader}>
            <Text style={styles.tagBrand}>
              Laundry<Text style={{ color: COLORS.orange }}>OS</Text>
            </Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={22} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.tagBody}>
            <Text style={styles.tagHint}>Tempel pada keranjang atau kantong cucian</Text>
            <View style={styles.qrFrame}>
              {matriks.map((row, r) => (
                <View key={r} style={{ flexDirection: 'row' }}>
                  {row.map((on, c) => (
                    <View
                      key={c}
                      style={{
                        width: cell,
                        height: cell,
                        backgroundColor: on ? COLORS.navyDark : '#fff',
                      }}
                    />
                  ))}
                </View>
              ))}
            </View>

            <Text style={styles.tagKode}>{order.kode}</Text>
            <Text style={styles.tagNama}>{order.nama}</Text>

            <View style={styles.tagInfoRow}>
              <View style={styles.tagInfoBox}>
                <Text style={styles.tagInfoLabel}>Berat</Text>
                <Text style={styles.tagInfoValue}>{formatBerat(order.berat)} kg</Text>
              </View>
              <View style={styles.tagInfoBox}>
                <Text style={styles.tagInfoLabel}>Layanan</Text>
                <Text style={styles.tagInfoValue}>{LAYANAN[order.layanan].label}</Text>
              </View>
              <View style={styles.tagInfoBox}>
                <Text style={styles.tagInfoLabel}>Bayar</Text>
                <Text style={[styles.tagInfoValue, { color: warnaBayar(order.bayar).fg }]}>
                  {order.bayar}
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity style={styles.tagClose} onPress={onClose} activeOpacity={0.85}>
            <Text style={styles.btnPrimaryText}>Tutup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function WAPreviewModal({ order, onClose }) {
  if (!order) return null;
  const kirim = async () => {
    const url = `https://wa.me/${nomorWA(order.wa)}?text=${encodeURIComponent(pesanWA(order))}`;
    try {
      await Linking.openURL(url);
    } catch (e) {
      Alert.alert('Tidak bisa membuka WhatsApp', 'Pastikan WhatsApp terpasang di perangkat ini.');
    }
  };
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.waCard}>
          <View style={styles.waHeader}>
            <Ionicons name="logo-whatsapp" size={22} color="#fff" />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.waTitle}>Bot WhatsApp LaundryOS</Text>
              <Text style={styles.waSub}>
                Pratinjau pesan untuk {order.nama} ({order.wa})
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={22} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.waChat}>
            <View style={styles.waBubble}>
              <Text style={styles.waBubbleText}>{pesanWA(order)}</Text>
              <Text style={styles.waTime}>Otomatis, baru saja</Text>
            </View>
          </View>

          <View style={styles.waBtnRow}>
            <TouchableOpacity style={styles.btnOutline} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.btnOutlineText}>Nanti saja</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnWA} onPress={kirim} activeOpacity={0.85}>
              <Ionicons name="send" size={15} color="#fff" />
              <Text style={styles.btnPrimaryText}>Kirim via WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ---------------------------------------------------------------------
// Tab 1 - Antrian & Tracking
// ---------------------------------------------------------------------
function AntrianTab({ orders, onNext, onQR, onLunasi, onPickup }) {
  const [filter, setFilter] = useState('Semua');
  const [query, setQuery] = useState('');
  const filters = ['Semua', ...STAGES, 'Selesai'];

  const aktif = orders.filter((o) => !o.diambil);
  const totalKg = aktif.reduce((s, o) => s + o.berat, 0);
  const siap = aktif.filter((o) => o.tahap === STAGES.length - 1).length;

  const q = query.trim().toLowerCase().replace('#', '');
  const cocok = (o) =>
    !q ||
    o.nama.toLowerCase().includes(q) ||
    o.kode.toLowerCase().replace('#', '').includes(q) ||
    o.wa.replace(/\D/g, '').includes(q.replace(/\D/g, '') || '@@');

  const daftar = orders.filter((o) => {
    if (!cocok(o)) return false;
    if (filter === 'Semua') return !o.diambil;
    if (filter === 'Selesai') return o.diambil;
    return !o.diambil && STAGES[o.tahap] === filter;
  });

  return (
    <ScrollView
      contentContainerStyle={styles.scrollPad}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.searchRow, { marginTop: 0, marginBottom: 12, backgroundColor: '#fff' }]}>
        <Ionicons name="search" size={18} color={COLORS.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari nama pelanggan atau kode #LOS"
          placeholderTextColor="#A4B0BC"
          value={query}
          onChangeText={setQuery}
        />
        {query ? (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.muted} />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.statRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{aktif.length}</Text>
          <Text style={styles.statLabel}>Antrian aktif</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: COLORS.orange }]}>{formatBerat(totalKg)}</Text>
          <Text style={styles.statLabel}>Kg di proses</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: COLORS.green }]}>{siap}</Text>
          <Text style={styles.statLabel}>Siap diambil</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, filter === f && styles.chipActive]}
            onPress={() => setFilter(f)}
            activeOpacity={0.8}
          >
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {daftar.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="file-tray-outline" size={42} color={COLORS.muted} />
          <Text style={styles.emptyTitle}>Belum ada pesanan di sini</Text>
          <Text style={styles.emptyDesc}>
            Buat nota baru di tab Kasir atau ganti filter status di atas.
          </Text>
        </View>
      ) : (
        daftar.map((o) => (
          <OrderCard
            key={o.id}
            o={o}
            onNext={onNext}
            onQR={onQR}
            onLunasi={onLunasi}
            onPickup={onPickup}
          />
        ))
      )}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------
// Tab 2 - Kasir POS
// ---------------------------------------------------------------------
function KasirTab({ onCreate, nextKode }) {
  const [nama, setNama] = useState('');
  const [wa, setWa] = useState('');
  const [beratStr, setBeratStr] = useState('');
  const [layanan, setLayanan] = useState('reguler');
  const [antar, setAntar] = useState(false);
  const [alamat, setAlamat] = useState('');
  const [bayarNanti, setBayarNanti] = useState(false);

  const berat = parseFloat(String(beratStr).replace(',', '.')) || 0;
  const subtotal = berat * LAYANAN[layanan].harga;
  const total = hitungTotal(berat, layanan, antar);

  const reset = () => {
    setNama('');
    setWa('');
    setBeratStr('');
    setLayanan('reguler');
    setAntar(false);
    setAlamat('');
    setBayarNanti(false);
  };

  const submit = () => {
    if (!nama.trim()) {
      Alert.alert('Nama pelanggan belum diisi', 'Isi nama pelanggan untuk membuat nota.');
      return;
    }
    if (nomorWA(wa).length < 10) {
      Alert.alert('Nomor WhatsApp belum benar', 'Isi nomor WhatsApp aktif, contoh 081234567890.');
      return;
    }
    if (berat <= 0) {
      Alert.alert('Berat belum diisi', 'Masukkan berat cucian dalam kg, contoh 3,5.');
      return;
    }
    onCreate({
      nama: nama.trim(),
      wa: wa.trim(),
      alamat: alamat.trim() || 'Antar ke outlet',
      berat: Math.round(berat * 10) / 10,
      layanan,
      antar,
      bayar: bayarNanti ? 'Belum Bayar' : 'Lunas',
      total,
    });
    reset();
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollPad}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Nota baru {nextKode}</Text>

          <Text style={styles.label}>Nama pelanggan</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Bu Ratna Sari"
            placeholderTextColor="#A4B0BC"
            value={nama}
            onChangeText={setNama}
          />

          <Text style={styles.label}>No. WhatsApp</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: 081276112233"
            placeholderTextColor="#A4B0BC"
            keyboardType="phone-pad"
            value={wa}
            onChangeText={setWa}
          />

          <Text style={styles.label}>Berat cucian (kg)</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: 3,5"
            placeholderTextColor="#A4B0BC"
            keyboardType="decimal-pad"
            value={beratStr}
            onChangeText={setBeratStr}
          />

          <Text style={styles.label}>Pilihan layanan</Text>
          <View style={styles.segRow}>
            {Object.keys(LAYANAN).map((k) => {
              const aktif = layanan === k;
              return (
                <TouchableOpacity
                  key={k}
                  style={[styles.segBtn, aktif && styles.segBtnActive]}
                  onPress={() => setLayanan(k)}
                  activeOpacity={0.85}
                >
                  <Ionicons
                    name={LAYANAN[k].icon}
                    size={18}
                    color={aktif ? '#fff' : COLORS.navy}
                  />
                  <Text style={[styles.segTitle, aktif && { color: '#fff' }]}>
                    {LAYANAN[k].label}
                  </Text>
                  <Text style={[styles.segSub, aktif && { color: '#FFE3C7' }]}>
                    {rupiah(LAYANAN[k].harga)}/kg - {LAYANAN[k].estimasi}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.switchTitle}>Layanan pesan-antar</Text>
              <Text style={styles.switchSub}>Kurir antar-jemput, tambah {rupiah(BIAYA_ANTAR)}</Text>
            </View>
            <Switch
              value={antar}
              onValueChange={setAntar}
              trackColor={{ false: '#CBD5DF', true: '#F5B97D' }}
              thumbColor={antar ? COLORS.orange : '#F4F4F4'}
            />
          </View>

          {antar ? (
            <>
              <Text style={styles.label}>Alamat antar</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Jl. Garuda Sakti No. 12, Panam"
                placeholderTextColor="#A4B0BC"
                value={alamat}
                onChangeText={setAlamat}
              />
            </>
          ) : null}

          <Text style={styles.label}>Pembayaran</Text>
          <View style={styles.segRow}>
            <TouchableOpacity
              style={[styles.payBtn, !bayarNanti && styles.payBtnActive]}
              onPress={() => setBayarNanti(false)}
              activeOpacity={0.85}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={18}
                color={!bayarNanti ? '#fff' : COLORS.navy}
              />
              <Text style={[styles.payText, !bayarNanti && { color: '#fff' }]}>Lunas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.payBtn, bayarNanti && styles.payBtnActive]}
              onPress={() => setBayarNanti(true)}
              activeOpacity={0.85}
            >
              <Ionicons
                name="time-outline"
                size={18}
                color={bayarNanti ? '#fff' : COLORS.navy}
              />
              <Text style={[styles.payText, bayarNanti && { color: '#fff' }]}>Bayar Nanti</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: COLORS.navySoft }]}>
          <Text style={styles.sectionTitle}>Rincian tagihan</Text>
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>
              Cuci {LAYANAN[layanan].label} ({formatBerat(berat)} kg x {rupiah(LAYANAN[layanan].harga)})
            </Text>
            <Text style={styles.sumValue}>{rupiah(subtotal)}</Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>Pesan-antar</Text>
            <Text style={styles.sumValue}>{antar ? rupiah(BIAYA_ANTAR) : rupiah(0)}</Text>
          </View>
          <View style={styles.sumDivider} />
          <View style={styles.sumRow}>
            <Text style={styles.sumTotalLabel}>Total bayar</Text>
            <Text style={styles.sumTotal}>{rupiah(total)}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.btnBig} onPress={submit} activeOpacity={0.85}>
          <Ionicons name="receipt-outline" size={20} color="#fff" />
          <Text style={styles.btnBigText}>Buat Nota Digital</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ---------------------------------------------------------------------
// Tab 3 - Monthly Report
// ---------------------------------------------------------------------
function LaporanTab({ orders, plan, setPlan, onReset }) {
  const tanggal = new Date();
  const planAktif = PLANS.find((p) => p.key === plan);

  const data = useMemo(() => {
    const omzetBaru = orders.reduce((s, o) => s + o.total, 0);
    const kgBaru = orders.reduce((s, o) => s + o.berat, 0);
    const antarBaru = orders.filter((o) => o.antar).length;
    const piutang = orders.reduce((s, o) => s + (o.total - terbayar(o)), 0);

    const omzet = REKAP_SEBELUMNYA.omzet + omzetBaru;
    const kg = REKAP_SEBELUMNYA.kg + kgBaru;
    const antar = REKAP_SEBELUMNYA.antar + antarBaru;

    const biaya = [
      ...BIAYA_TETAP,
      { label: `Deterjen, pewangi & plastik (${formatBerat(Math.round(kg * 10) / 10)} kg)`, nilai: Math.round(kg * BAHAN_PER_KG), icon: 'water-outline' },
      { label: `Bensin kurir (${antar} antaran)`, nilai: antar * BENSIN_PER_ANTAR, icon: 'bicycle-outline' },
      { label: `Langganan LaundryOS ${planAktif.key}`, nilai: planAktif.harga, icon: 'phone-portrait-outline' },
    ];
    const totalBiaya = biaya.reduce((s, b) => s + b.nilai, 0);
    const laba = omzet - totalBiaya;
    const margin = omzet > 0 ? (laba / omzet) * 100 : 0;
    return { omzet, omzetBaru, kg, antar, piutang, biaya, totalBiaya, laba, margin, jumlah: orders.length };
  }, [orders, planAktif]);

  const untung = data.laba >= 0;

  return (
    <ScrollView contentContainerStyle={styles.scrollPad} showsVerticalScrollIndicator={false}>
      <View style={styles.reportHero}>
        <Text style={styles.reportPeriod}>
          Laporan {BULAN[tanggal.getMonth()]} {tanggal.getFullYear()}
        </Text>
        <Text style={styles.reportLabel}>Laba bersih bulan ini</Text>
        <Text style={[styles.reportBig, !untung && { color: '#FFB4AB' }]}>{rupiah(data.laba)}</Text>
        <View style={styles.reportPill}>
          <Ionicons
            name={untung ? 'trending-up' : 'trending-down'}
            size={14}
            color="#fff"
          />
          <Text style={styles.reportPillText}>Margin {data.margin.toFixed(1).replace('.', ',')}%</Text>
        </View>
      </View>

      <View style={styles.statRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumSm}>{rupiah(data.omzet)}</Text>
          <Text style={styles.statLabel}>Total omzet</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumSm, { color: COLORS.red }]}>{rupiah(data.totalBiaya)}</Text>
          <Text style={styles.statLabel}>Pengeluaran</Text>
        </View>
      </View>

      <View style={styles.statRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumSm}>{formatBerat(Math.round(data.kg * 10) / 10)} kg</Text>
          <Text style={styles.statLabel}>Total cucian</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumSm, { color: COLORS.orange }]}>{rupiah(data.piutang)}</Text>
          <Text style={styles.statLabel}>Piutang belum masuk</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Omzet otomatis dari pesanan</Text>
        <View style={styles.sumRow}>
          <Text style={styles.sumLabel}>Rekap transaksi sebelumnya</Text>
          <Text style={styles.sumValue}>{rupiah(REKAP_SEBELUMNYA.omzet)}</Text>
        </View>
        <View style={styles.sumRow}>
          <Text style={styles.sumLabel}>Pesanan di aplikasi ({data.jumlah} nota)</Text>
          <Text style={styles.sumValue}>{rupiah(data.omzetBaru)}</Text>
        </View>
        <View style={styles.sumDivider} />
        <View style={styles.sumRow}>
          <Text style={styles.sumTotalLabel}>Total omzet</Text>
          <Text style={[styles.sumTotal, { color: COLORS.navy }]}>{rupiah(data.omzet)}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Estimasi pengeluaran operasional</Text>
        {data.biaya.map((b) => (
          <View key={b.label} style={styles.expRow}>
            <View style={styles.expIcon}>
              <Ionicons name={b.icon} size={16} color={COLORS.navy} />
            </View>
            <Text style={styles.expLabel}>{b.label}</Text>
            <Text style={styles.expValue}>{rupiah(b.nilai)}</Text>
          </View>
        ))}
        <View style={styles.sumDivider} />
        <View style={styles.sumRow}>
          <Text style={styles.sumTotalLabel}>Total pengeluaran</Text>
          <Text style={[styles.sumTotal, { color: COLORS.red }]}>{rupiah(data.totalBiaya)}</Text>
        </View>
        <View style={styles.sumRow}>
          <Text style={styles.sumTotalLabel}>Laba bersih</Text>
          <Text style={[styles.sumTotal, { color: untung ? COLORS.green : COLORS.red }]}>
            {rupiah(data.laba)}
          </Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 6, marginBottom: 8 }]}>Paket langganan mitra</Text>
      {PLANS.map((p) => {
        const aktif = p.key === plan;
        return (
          <View key={p.key} style={[styles.planCard, aktif && styles.planCardActive]}>
            <View style={styles.planTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.planName}>Paket {p.key}</Text>
                <Text style={styles.planPrice}>
                  {rupiah(p.harga)}
                  <Text style={styles.planPer}> /bulan</Text>
                </Text>
              </View>
              {aktif ? (
                <Badge label="Paket aktif" fg="#fff" bg={COLORS.orange} icon="checkmark-circle" />
              ) : null}
            </View>
            {p.fitur.map((f) => (
              <View key={f} style={styles.planFeat}>
                <Ionicons name="checkmark" size={15} color={COLORS.green} />
                <Text style={styles.planFeatText}>{f}</Text>
              </View>
            ))}
            {!aktif ? (
              <TouchableOpacity
                style={styles.btnPlan}
                activeOpacity={0.85}
                onPress={() =>
                  Alert.alert(
                    `Ganti ke paket ${p.key}?`,
                    `Biaya ${rupiah(p.harga)} per bulan akan masuk ke pengeluaran operasional.`,
                    [
                      { text: 'Batal', style: 'cancel' },
                      { text: 'Ya, ganti paket', onPress: () => setPlan(p.key) },
                    ]
                  )
                }
              >
                <Text style={styles.btnPlanText}>Pilih Paket {p.key}</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        );
      })}

      <TouchableOpacity style={styles.resetBtn} onPress={onReset} activeOpacity={0.8}>
        <Ionicons name="refresh-outline" size={16} color={COLORS.muted} />
        <Text style={styles.resetText}>Reset ke data contoh</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ---------------------------------------------------------------------
// Bottom tab bar
// ---------------------------------------------------------------------
function BottomTabs({ tab, setTab, badgeAntrian }) {
  const items = [
    { key: 'antrian', label: 'Antrian', icon: 'list-outline', iconOn: 'list' },
    { key: 'kasir', label: 'Kasir POS', icon: 'calculator-outline', iconOn: 'calculator' },
    { key: 'laporan', label: 'Laporan', icon: 'bar-chart-outline', iconOn: 'bar-chart' },
  ];
  return (
    <View style={styles.tabBar}>
      {items.map((it) => {
        const aktif = tab === it.key;
        return (
          <TouchableOpacity
            key={it.key}
            style={styles.tabItem}
            onPress={() => setTab(it.key)}
            activeOpacity={0.8}
          >
            <View>
              <Ionicons
                name={aktif ? it.iconOn : it.icon}
                size={23}
                color={aktif ? COLORS.orange : COLORS.muted}
              />
              {it.key === 'antrian' && badgeAntrian > 0 ? (
                <View style={styles.tabBadge}>
                  <Text style={styles.tabBadgeText}>{badgeAntrian}</Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.tabLabel, aktif && { color: COLORS.orange, fontWeight: '700' }]}>
              {it.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ---------------------------------------------------------------------
// Root App
// ---------------------------------------------------------------------
const STORAGE_KEY = 'laundryos:v1';

export default function App() {
  const [tab, setTab] = useState('antrian'); // 'antrian' | 'kasir' | 'laporan'
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [plan, setPlan] = useState('Basic');
  const [ready, setReady] = useState(false);
  const [qrOrder, setQrOrder] = useState(null);
  const [waOrder, setWaOrder] = useState(null);

  // Muat data tersimpan saat aplikasi dibuka
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const d = JSON.parse(raw);
          if (Array.isArray(d.orders) && d.orders.length > 0) setOrders(d.orders);
          if (d.plan === 'Basic' || d.plan === 'Pro') setPlan(d.plan);
        }
      } catch (e) {
        // abaikan: pakai data contoh
      }
      setReady(true);
    })();
  }, []);

  // Simpan setiap ada perubahan
  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ orders, plan })).catch(() => {});
  }, [orders, plan, ready]);

  const nextNo = orders.reduce((m, o) => Math.max(m, o.id), 0) + 1;
  const nextKode = '#LOS-' + String(nextNo).padStart(2, '0');

  const handleNext = (o) => {
    if (o.tahap >= STAGES.length - 1) return;
    const tahapBaru = o.tahap + 1;
    setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, tahap: tahapBaru } : x)));
    if (tahapBaru === STAGES.length - 1) {
      setWaOrder({ ...o, tahap: tahapBaru });
    }
  };

  const handleLunasi = (o) => {
    Alert.alert(
      'Tandai lunas?',
      `${o.nama} (${o.kode}) membayar sisa ${rupiah(o.total - terbayar(o))}.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Ya, lunas',
          onPress: () =>
            setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, bayar: 'Lunas' } : x))),
        },
      ]
    );
  };

  const handlePickup = (o) => {
    const sisa = o.total - terbayar(o);
    const selesai = () =>
      setOrders((prev) =>
        prev.map((x) => (x.id === o.id ? { ...x, bayar: 'Lunas', diambil: true } : x))
      );
    if (sisa > 0) {
      Alert.alert(
        'Pembayaran belum lunas',
        `Sisa ${rupiah(sisa)} dari ${o.nama}. Terima pembayaran dan tandai diambil?`,
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Terima & selesai', onPress: selesai },
        ]
      );
    } else {
      selesai();
    }
  };

  const handleCreate = (data) => {
    const baru = {
      id: nextNo,
      kode: nextKode,
      ...data,
      tahap: 0,
      diambil: false,
    };
    setOrders((prev) => [baru, ...prev]);
    setTab('antrian');
    Alert.alert(
      'Nota digital dibuat',
      `${baru.kode} - ${baru.nama}\n${formatBerat(baru.berat)} kg, ${LAYANAN[baru.layanan].label}${
        baru.antar ? ' + pesan-antar' : ''
      }\nTotal ${rupiah(baru.total)} (${baru.bayar})\n\nPesanan masuk ke antrian aktif. Tempel tag QR di keranjang cucian.`,
      [
        { text: 'Nanti', style: 'cancel' },
        { text: 'Lihat QR Tag', onPress: () => setQrOrder(baru) },
      ]
    );
  };

  const handleReset = () => {
    Alert.alert('Reset data?', 'Semua pesanan akan diganti dengan data contoh.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          setOrders(INITIAL_ORDERS);
          setPlan('Basic');
        },
      },
    ]);
  };

  const aktifCount = orders.filter((o) => !o.diambil).length;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.navy} />
      <Header />

      <View style={styles.content}>
        {tab === 'antrian' ? (
          <AntrianTab
            orders={orders}
            onNext={handleNext}
            onQR={setQrOrder}
            onLunasi={handleLunasi}
            onPickup={handlePickup}
          />
        ) : tab === 'kasir' ? (
          <KasirTab onCreate={handleCreate} nextKode={nextKode} />
        ) : (
          <LaporanTab orders={orders} plan={plan} setPlan={setPlan} onReset={handleReset} />
        )}
      </View>

      <BottomTabs tab={tab} setTab={setTab} badgeAntrian={aktifCount} />

      <QRTagModal order={qrOrder} onClose={() => setQrOrder(null)} />
      <WAPreviewModal order={waOrder} onClose={() => setWaOrder(null)} />
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.navy,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0,
  },
  content: { flex: 1, backgroundColor: COLORS.bg },
  scrollPad: { padding: 14, paddingBottom: 28 },

  // Header
  header: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 14,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center' },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  headerTitle: { color: '#fff', fontSize: 21, fontWeight: '800', letterSpacing: 0.3 },
  headerSub: { color: '#BFD3E6', fontSize: 12, marginTop: 1 },
  headerDate: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  headerDateText: { color: '#fff', fontSize: 11, fontWeight: '600' },

  // Kartu umum
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  kodeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.navySoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  kodeText: { color: COLORS.navy, fontWeight: '800', fontSize: 13, marginLeft: 5 },
  cardName: { fontSize: 16.5, fontWeight: '700', color: COLORS.text },
  cardAddr: { fontSize: 12, color: COLORS.muted, marginTop: 3 },
  infoRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 14,
    marginBottom: 4,
  },
  infoText: { fontSize: 12.5, color: COLORS.text, marginLeft: 5, fontWeight: '500' },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 8,
  },
  totalText: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  sisaText: { fontSize: 12, color: COLORS.red, marginTop: 6, fontWeight: '600' },
  progressTrack: {
    height: 6,
    backgroundColor: COLORS.line,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: { height: 6, borderRadius: 3 },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: { fontSize: 11.5, fontWeight: '700' },

  // Tombol
  btnRow: { flexDirection: 'row', marginTop: 12 },
  btnOutline: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    marginRight: 8,
  },
  btnOutlineText: { color: COLORS.navy, fontWeight: '700', fontSize: 13, marginLeft: 6 },
  btnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: COLORS.orange,
  },
  btnGreen: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: COLORS.green,
  },
  btnWA: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: '#25A244',
  },
  btnPrimaryText: { color: '#fff', fontWeight: '700', fontSize: 13, marginHorizontal: 6 },
  btnLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    paddingVertical: 4,
  },
  btnLinkText: { color: COLORS.orange, fontWeight: '700', fontSize: 12.5, marginLeft: 5 },
  btnBig: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.orange,
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 2,
  },
  btnBigText: { color: '#fff', fontWeight: '800', fontSize: 15.5, marginLeft: 8 },

  // Statistik
  statRow: { flexDirection: 'row', marginBottom: 10 },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 10,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: 'center',
  },
  statNum: { fontSize: 22, fontWeight: '800', color: COLORS.navy },
  statNumSm: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  statLabel: { fontSize: 11, color: COLORS.muted, marginTop: 3, textAlign: 'center' },

  // Chip filter
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COLORS.line,
    marginRight: 8,
  },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 12.5, color: COLORS.text, fontWeight: '600' },
  chipTextActive: { color: '#fff' },

  empty: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 20 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 10 },
  emptyDesc: { fontSize: 12.5, color: COLORS.muted, textAlign: 'center', marginTop: 4 },

  // Form POS
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginBottom: 6 },
  label: { fontSize: 12.5, fontWeight: '700', color: COLORS.text, marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 9,
    fontSize: 14.5,
    color: COLORS.text,
    backgroundColor: '#FAFCFD',
  },
  segRow: { flexDirection: 'row' },
  segBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.line,
    marginHorizontal: 4,
    backgroundColor: '#FAFCFD',
  },
  segBtnActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  segTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  segSub: { fontSize: 10.5, color: COLORS.muted, marginTop: 2, textAlign: 'center' },
  payBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.line,
    marginHorizontal: 4,
    backgroundColor: '#FAFCFD',
  },
  payBtnActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  payText: { fontSize: 14, fontWeight: '700', color: COLORS.navy, marginLeft: 6 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.orangeSoft,
  },
  switchTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  switchSub: { fontSize: 11.5, color: COLORS.muted, marginTop: 2 },

  sumRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  sumLabel: { flex: 1, fontSize: 12.5, color: COLORS.muted, paddingRight: 8 },
  sumValue: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  sumDivider: { height: 1, backgroundColor: COLORS.line, marginVertical: 6 },
  sumTotalLabel: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  sumTotal: { fontSize: 18, fontWeight: '800', color: COLORS.orange },

  // Laporan
  reportHero: {
    backgroundColor: COLORS.navy,
    borderRadius: 18,
    padding: 18,
    marginBottom: 12,
  },
  reportPeriod: { color: '#BFD3E6', fontSize: 12, fontWeight: '600' },
  reportLabel: { color: '#fff', fontSize: 13, marginTop: 10 },
  reportBig: { color: '#fff', fontSize: 32, fontWeight: '800', marginTop: 2 },
  reportPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.orange,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 10,
  },
  reportPillText: { color: '#fff', fontSize: 12, fontWeight: '700', marginLeft: 5 },
  expRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  expIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: COLORS.navySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  expLabel: { flex: 1, fontSize: 12.5, color: COLORS.text, paddingRight: 8 },
  expValue: { fontSize: 13, fontWeight: '700', color: COLORS.text },

  planCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: COLORS.line,
  },
  planCardActive: { borderColor: COLORS.orange, backgroundColor: '#FFFAF5' },
  planTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  planName: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  planPrice: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginTop: 2 },
  planPer: { fontSize: 12, fontWeight: '500', color: COLORS.muted },
  planFeat: { flexDirection: 'row', alignItems: 'center', paddingVertical: 3 },
  planFeatText: { fontSize: 12.5, color: COLORS.text, marginLeft: 8 },
  btnPlan: {
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    alignItems: 'center',
  },
  btnPlanText: { color: COLORS.navy, fontWeight: '700', fontSize: 13 },

  // Pelanggan
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginTop: 10,
    backgroundColor: '#FAFCFD',
  },
  searchInput: {
    flex: 1,
    paddingVertical: Platform.OS === 'ios' ? 12 : 9,
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.text,
  },
  readyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.green,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  readyTitle: { color: '#fff', fontWeight: '800', fontSize: 14.5 },
  readyDesc: { color: '#E6F6EC', fontSize: 12, marginTop: 2 },

  // Timeline
  tlRow: { flexDirection: 'row' },
  tlLeft: { alignItems: 'center', width: 40 },
  tlDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tlDotActive: { transform: [{ scale: 1.12 }] },
  tlLine: { width: 3, flex: 1, minHeight: 22 },
  tlBody: { flex: 1, paddingLeft: 10, paddingBottom: 18 },
  tlTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.text, marginTop: 5 },
  tlDesc: { fontSize: 12, color: COLORS.muted, marginTop: 2 },

  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 4,
  },
  resetText: { color: COLORS.muted, fontSize: 12.5, fontWeight: '600', marginLeft: 6 },

  // Bottom tab
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 22 : 10,
  },
  tabItem: { flex: 1, alignItems: 'center' },
  tabLabel: { fontSize: 11, color: COLORS.muted, marginTop: 3, fontWeight: '500' },
  tabBadge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tabBadgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },

  // Modal umum
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 25, 41, 0.62)',
    justifyContent: 'center',
    padding: 18,
  },

  // Modal QR
  tagCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
  },
  tagHeader: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagBrand: { color: '#fff', fontSize: 18, fontWeight: '800' },
  tagBody: { alignItems: 'center', padding: 16 },
  tagHint: { fontSize: 12, color: COLORS.muted, marginBottom: 12 },
  qrFrame: {
    padding: 10,
    borderWidth: 2,
    borderColor: COLORS.navy,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  tagKode: { fontSize: 28, fontWeight: '800', color: COLORS.orange, marginTop: 14 },
  tagNama: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 2 },
  tagInfoRow: { flexDirection: 'row', marginTop: 14, width: '100%' },
  tagInfoBox: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    borderRadius: 10,
    paddingVertical: 8,
    marginHorizontal: 3,
  },
  tagInfoLabel: { fontSize: 11, color: COLORS.muted },
  tagInfoValue: { fontSize: 13.5, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  tagClose: {
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    paddingVertical: 13,
  },

  // Modal WhatsApp
  waCard: { backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden' },
  waHeader: {
    backgroundColor: '#128C7E',
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  waTitle: { color: '#fff', fontWeight: '800', fontSize: 14.5 },
  waSub: { color: '#D6F1EC', fontSize: 11.5, marginTop: 1 },
  waChat: { backgroundColor: '#ECE5DD', padding: 14 },
  waBubble: {
    backgroundColor: '#DCF8C6',
    borderRadius: 12,
    borderTopRightRadius: 3,
    padding: 12,
    alignSelf: 'flex-end',
    maxWidth: '100%',
  },
  waBubbleText: { fontSize: 13.5, color: '#1B2733', lineHeight: 19 },
  waTime: { fontSize: 10.5, color: '#6B7A89', marginTop: 6, textAlign: 'right' },
  waBtnRow: { flexDirection: 'row', padding: 14 },
});
