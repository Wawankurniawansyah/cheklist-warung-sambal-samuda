import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, initializeFirestore, memoryLocalCache,
  collection, doc, setDoc, deleteDoc, onSnapshot, query, orderBy, limit 
} from 'firebase/firestore';
import { 
  getStorage, ref as storageRef, uploadString, getDownloadURL 
} from 'firebase/storage';
import { 
  ClipboardCheck, Calendar, Users, FolderArchive, Lock, Unlock, 
  Settings, Key, Plus, Trash2, ArrowUp, ArrowDown, Camera, Check, 
  X, AlertTriangle, Building2, UtensilsCrossed, ChevronRight, ChevronLeft, RefreshCw, Cloud, Database,
  LayoutDashboard, ShieldCheck, CheckCircle2, FileText, PieChart, Sparkles, LogOut, Edit3, Layers, Wifi, WifiOff, Image as ImageIcon
} from 'lucide-react';

// =========================================================================
// KONFIGURASI FIREBASE CLOUD DATABASE (Warung Sambal Samuda)
// =========================================================================
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCeAfwtro-qbH_ZcnMraFOXeu1kysm-Rm8",
  authDomain: "cheklist-warung-samuda.firebaseapp.com",
  projectId: "cheklist-warung-sambal-samuda",
  storageBucket: "cheklist-warung-sambal-samuda.firebasestorage.app",
  messagingSenderId: "190654796294",
  appId: "1:190654796294:web:c6e7c2999b8a2eb668e987",
  measurementId: "G-ECHVHC57L4"
};

let db = null;
let storage = null;
try {
  const app = initializeApp(FIREBASE_CONFIG);
  // Gunakan memoryLocalCache + experimentalAutoDetectLongPolling agar koneksi langsung tembus ke server Firestore tanpa terhambat IndexedDB/WebChannel
  db = initializeFirestore(app, {
    localCache: memoryLocalCache(),
    experimentalAutoDetectLongPolling: true
  });
  storage = getStorage(app);
} catch (e) {
  try {
    db = getFirestore();
    storage = getStorage();
  } catch (err) {
    console.error("Firebase Init Error:", err);
  }
}

const DEFAULT_FORM_CATEGORIES = {
  opening_lobi: ['Lobi', 'Bar', 'Parkir', 'Taman', 'Toilet', 'Musholah'],
  closing_lobi: ['Lobi', 'Bar', 'Parkir', 'Taman', 'Toilet', 'Musholah'],
  opening_kitchen: ['General', 'Kebersihan', 'Peralatan', 'Suhu', 'Bahan Baku', 'Preparation', 'Operasional'],
  closing_kitchen: ['Operasional', 'Bahan Baku', 'Preparation', 'Waste', 'Kebersihan', 'Peralatan', 'Stok', 'Keamanan']
};

const DEFAULT_SOP_QUESTIONS = {
  opening_lobi: [
    { id: 'ol_1', text: 'Lantai bersih, kering, dan tidak licin', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_2', text: 'Meja & kursi bersih, tertata rapi', category: 'Lobi', requirePhoto: true, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_3', text: 'Kaca dan pintu masuk bersih, bebas noda/sidik jari', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_4', text: 'Pencahayaan/lampu berfungsi normal', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_5', text: 'AC/kipas angin berfungsi normal', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_6', text: 'Sound system/musik berfungsi (jika digunakan)', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_7', text: 'Meja reception/kasir bersih dan siap operasional', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_8', text: 'Tidak ada sampah atau barang tertinggal', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_9', text: 'Dekorasi & signage rapi, tidak rusak', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_10', text: 'Meja bar & counter bersih dan sudah disanitasi', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_11', text: 'Peralatan bar (shaker, gelas, alat seduh, dll) bersih & siap pakai', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_12', text: 'Stok minuman & bahan dicek, FIFO/FEFO diterapkan', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_13', text: 'Es batu tersedia dan dalam kondisi bersih', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_14', text: 'Sink bar bersih, air mengalir lancar', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_15', text: 'Chiller/kulkas bar berfungsi normal, suhu sesuai standar', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_16', text: 'Label bahan (tanggal buka/EXP) lengkap dan terbaca', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_17', text: 'Alat pembayaran/POS berfungsi normal', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_18', text: 'Area parkir bersih dari sampah dan kotoran', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_19', text: 'Marka/rambu parkir terlihat jelas', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_20', text: 'Penerangan area parkir berfungsi normal', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_21', text: 'Akses jalan masuk/keluar tidak terhalang', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_22', text: 'CCTV area parkir berfungsi (jika tersedia)', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_23', text: 'Petugas/security parkir siap bertugas', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_24', text: 'Taman bersih dari sampah, putung rokok dan daun kering berlebih', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_25', text: 'Tanaman terawat, tidak layu atau rusak', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_26', text: 'Jalur pejalan kaki bersih dan tidak licin', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_27', text: 'Lampu taman sudah dimatikan', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_28', text: 'Area kolam bersih dari sampah dan kotoran', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_29', text: 'Taman disiram', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_30', text: 'Lantai toilet bersih, kering, dan tidak licin', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_31', text: 'Kloset & wastafel bersih dan sudah disanitasi', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_32', text: 'Sabun cuci tangan dan tisu tersedia', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_33', text: 'Tempat sampah tersedia dan tidak penuh', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_34', text: 'Cermin bersih, bebas noda', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_35', text: 'Air mengalir lancar, tidak ada kebocoran', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_36', text: 'Pengharum ruangan/exhaust fan berfungsi normal', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_37', text: 'Pintu & kunci toilet berfungsi normal', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_38', text: 'Lantai musholah bersih, kering, dan tidak licin', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_39', text: 'Karpet/sajadah bersih dan tertata rapi', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_40', text: 'Mukena & sarung bersih dan tersedia', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_41', text: "Al-Qur'an dan perlengkapan ibadah tertata rapi", category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_42', text: 'Tempat wudhu bersih, air mengalir lancar', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_43', text: 'Sandal/rak sandal tertata rapi', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ol_44', text: 'Pencahayaan musholah berfungsi normal', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true }
  ],
  closing_lobi: [
    { id: 'cl_1', text: 'Lantai disapu dan dipel', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_2', text: 'Meja & kursi dirapikan dan dibersihkan', category: 'Lobi', requirePhoto: true, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_3', text: 'Sampah dibuang, tempat sampah dikosongkan', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_4', text: 'Kaca dan pintu masuk dibersihkan dari noda', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_5', text: 'Lampu dimatikan sesuai jadwal (kecuali lampu keamanan)', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_6', text: 'AC/kipas angin dimatikan', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_7', text: 'Meja kasir/reception ditutup rapi, uang/kas diamankan', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_8', text: 'Laci kasir dipastikan terkunci', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_9', text: 'Tidak ada barang berharga tertinggal di area lobi', category: 'Lobi', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_10', text: 'Peralatan bar dicuci bersih dan disimpan pada tempatnya', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_11', text: 'Sisa bahan/minuman disimpan sesuai standar & diberi label', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_12', text: 'Counter & meja bar dibersihkan dan disanitasi', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_13', text: 'Sampah dibuang, tempat sampah dikosongkan', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_14', text: 'Chiller bar berfungsi dan tetap menyala', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_15', text: 'Kran air bar dipastikan tertutup', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_16', text: 'Kasir/POS bar di-closing, uang/kas diamankan', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_17', text: 'Peralatan listrik bar yang tidak diperlukan dimatikan', category: 'Bar', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_18', text: 'Area parkir dipastikan kosong dari kendaraan tertinggal', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_19', text: 'Sampah di area parkir dibersihkan', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_20', text: 'Palang/portal parkir dirantai dan dikunci', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_21', text: 'Lampu parkir diatur sesuai kebutuhan keamanan malam', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_22', text: 'Tidak ada barang mencurigakan/tertinggal di area parkir', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_23', text: 'CCTV dipastikan tetap menyala & merekam', category: 'Parkir', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_24', text: 'Taman dibersihkan dari sampah pengunjung', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_25', text: 'Lampu taman diatur sesuai kebutuhan keamanan malam', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_26', text: 'Gazebo / Tempat istirahat karyawan dirapikan kembali', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_27', text: 'Tidak ada barang tertinggal milik pengunjung', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_28', text: 'Keran/selang air taman dipastikan tertutup rapat', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_29', text: 'Pastikan tidak ada api/rokok menyala tertinggal di taman', category: 'Taman', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_30', text: 'Toilet dibersihkan dan disanitasi ulang', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_31', text: 'Sampah dibuang, tempat sampah dikosongkan', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_32', text: 'Persediaan sabun & tisu dicek untuk kebutuhan besok', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_33', text: 'Lampu toilet dimatikan (kecuali diperlukan untuk keamanan)', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_34', text: 'Kran air dipastikan tertutup rapat, tidak ada kebocoran', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_35', text: 'Kaca dan wastafel toilet bersih dan bebas dari noda', category: 'Toilet', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_36', text: 'Lantai musholah disapu dan dipel', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_37', text: 'Karpet/sajadah dirapikan kembali', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_38', text: 'Mukena & sarung dirapikan dan disimpan', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_39', text: 'Sampah dibuang, tempat sampah dikosongkan', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_40', text: 'Tempat wudhu dibersihkan, kran air dipastikan tertutup', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_41', text: 'Sandal/rak sandal dirapikan', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'cl_42', text: 'Lampu musholah dimatikan (kecuali diperlukan untuk keamanan)', category: 'Musholah', requirePhoto: false, requireNoteOnNotOk: true, isActive: true }
  ],
  opening_kitchen: [
    { id: 'ok_1', text: 'Team lengkap, briefing selesai, uniform & hygiene sesuai standar', category: 'General', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_2', text: 'Area kitchen (lantai, meja kerja, sink, tempat sampah, saluran air) bersih', category: 'Kebersihan', requirePhoto: true, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_3', text: 'Tidak ada tanda-tanda hama', category: 'Kebersihan', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_4', text: 'Kompor, gas, rice cooker/warmer berfungsi normal & tidak bocor', category: 'Peralatan', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_5', text: 'Chiller & freezer berfungsi normal', category: 'Peralatan', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_6', text: 'Pisau, cutting board, container, alat preparation siap pakai', category: 'Peralatan', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_7', text: 'Suhu chiller sesuai standar (lihat Form Suhu Chiller & Freezer)', category: 'Suhu', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_8', text: 'Suhu freezer sesuai standar (lihat Form Suhu Chiller & Freezer)', category: 'Suhu', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_9', text: 'Bahan baku tersedia, kondisi fisik/aroma/warna baik, EXP terkontrol', category: 'Bahan Baku', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_10', text: 'FIFO/FEFO diterapkan; bahan tidak layak dipisahkan & dicatat sebagai waste', category: 'Bahan Baku', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_11', text: 'Preparation sesuai marketlist, forecast, resep & gramasi', category: 'Preparation', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_12', text: 'Label preparation lengkap (nama, tanggal/jam, EXP/holding time)', category: 'Preparation', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_13', text: 'Jumlah nasi sesuai buffer (weekday/weekend), batch tercatat', category: 'Preparation', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ok_14', text: 'Station siap untuk operasional', category: 'Operasional', requirePhoto: false, requireNoteOnNotOk: true, isActive: true }
  ],
  closing_kitchen: [
    { id: 'ck_1', text: 'Seluruh pesanan berjalan sudah selesai, tidak ada pekerjaan tertinggal', category: 'Operasional', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_2', text: 'Bahan sisa dicek, dipisahkan (layak/tidak layak), FIFO/FEFO diterapkan', category: 'Bahan Baku', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_3', text: 'Bahan yang dibuka diberi label & disimpan sesuai Dry Storage/Chiller/Freezer', category: 'Bahan Baku', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_4', text: 'Container tertutup rapat; tidak ada bahan rusak/basi/expired disimpan', category: 'Bahan Baku', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_5', text: 'Sisa nasi putih & nasi uduk dihitung dan dicatat', category: 'Preparation', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_6', text: 'Waste (bahan & nasi) dicatat lengkap di Form Pencatatan Waste', category: 'Waste', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_7', text: 'Area kerja, kompor, rice cooker/warmer, sink, alat, lantai dibersihkan', category: 'Kebersihan', requirePhoto: true, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_8', text: 'Tempat sampah dikosongkan; peralatan kering & tersimpan pada tempatnya', category: 'Kebersihan', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_9', text: 'Pintu chiller/freezer tertutup rapat; suhu closing dicatat', category: 'Peralatan', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_10', text: 'Bahan tersusun rapi, tidak diletakkan langsung di lantai', category: 'Bahan Baku', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_11', text: 'Stok kritis / hampir habis / slow moving dicek & dilaporkan ke Store Manager (PIC)', category: 'Stok', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_12', text: 'Kompor & gas mati/tertutup; listrik tidak perlu dimatikan; air ditutup', category: 'Keamanan', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_13', text: 'Chiller & freezer tetap menyala; pintu storage tertutup', category: 'Keamanan', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_14', text: 'Tidak ada sumber panas/api tertinggal, tidak ada kebocoran air/gas', category: 'Keamanan', requirePhoto: false, requireNoteOnNotOk: true, isActive: true },
    { id: 'ck_15', text: 'Kitchen siap ditinggalkan', category: 'Operasional', requirePhoto: false, requireNoteOnNotOk: true, isActive: true }
  ]
};

// Helper: Mendapatkan tanggal lokal (WIB / sesuai zona waktu perangkat) dalam format YYYY-MM-DD
const getLocalYYYYMMDD = (dateObj = new Date()) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const [currentMasterPin, setCurrentMasterPin] = useState('1234');
  const [showPinModal, setShowPinModal] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(null); // Pengganti window.confirm
  
  const [selectedEditorTab, setSelectedEditorTab] = useState('opening_lobi');
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [newQText, setNewQText] = useState('');
  const [newQCategory, setNewQCategory] = useState('Lobi');
  const [newQRequirePhoto, setNewQRequirePhoto] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);
  const [selectedReportIds, setSelectedReportIds] = useState([]);
  const [companyLogo, setCompanyLogo] = useState('');
  const [companyBackground, setCompanyBackground] = useState('');

  const [questions, setQuestions] = useState(DEFAULT_SOP_QUESTIONS);
  const [formCategories, setFormCategories] = useState(DEFAULT_FORM_CATEGORIES);
  
  const [headers, setHeaders] = useState({
    tanggal: getLocalYYYYMMDD(),
    diisiOleh: '',
    diperiksaOleh: ''
  });

  const [attendance, setAttendance] = useState({
    hadirCount: '',
    sakitList: [''],
    izinList: [''],
    alphaList: [''],
    isSubmitted: false
  });

  const [checklistData, setChecklistData] = useState({});
  const [historyReports, setHistoryReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success'); // 'success' | 'error'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [historyTab, setHistoryTab] = useState('foh');
  const [isMasterLoaded, setIsMasterLoaded] = useState(false);
  const [selectedRestoreDate, setSelectedRestoreDate] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [currentDateKey, setCurrentDateKey] = useState(getLocalYYYYMMDD());
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  // State Filter Arsip & Hapus berdasarkan Periode (Dropdown rapi)
  const [historyFilterMode, setHistoryFilterMode] = useState('all'); // 'all' | 'yesterday' | 'today' | 'weekly' | 'monthly' | 'yearly' | 'custom'
  const [historyFilterDate, setHistoryFilterDate] = useState(getLocalYYYYMMDD());
  const [historyFilterStartDate, setHistoryFilterStartDate] = useState(getLocalYYYYMMDD());
  const [historyFilterEndDate, setHistoryFilterEndDate] = useState(getLocalYYYYMMDD());
  const [historyFilterMonth, setHistoryFilterMonth] = useState(getLocalYYYYMMDD().slice(0, 7));
  const [historyFilterYear, setHistoryFilterYear] = useState(String(new Date().getFullYear()));
  const [showPeriodDropdown, setShowPeriodDropdown] = useState(false);
  const [tempFilterMode, setTempFilterMode] = useState('all');
  const [tempStartDate, setTempStartDate] = useState(getLocalYYYYMMDD());
  const [tempEndDate, setTempEndDate] = useState(getLocalYYYYMMDD());
  const [tempFilterMonth, setTempFilterMonth] = useState(getLocalYYYYMMDD().slice(0, 7));
  const [tempFilterYear, setTempFilterYear] = useState(String(new Date().getFullYear()));
  const submitLockRef = useRef(false);

  // Ref agar updateCloudMasterConfig tidak pernah mengalami stale closure
  const masterStateRef = useRef({
    questions,
    formCategories,
    currentMasterPin,
    companyLogo,
    companyBackground
  });
  useEffect(() => {
    masterStateRef.current = {
      questions,
      formCategories,
      currentMasterPin,
      companyLogo,
      companyBackground
    };
  }, [questions, formCategories, currentMasterPin, companyLogo, companyBackground]);

  // State Kalender Hasil Checklist Keseluruhan
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(getLocalYYYYMMDD());

  const showToast = (msg, type = 'success') => {
    setToastType(type);
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Bersihkan pilihan checkbox saat filter atau tab arsip berubah agar tidak salah hapus
  useEffect(() => {
    setSelectedReportIds([]);
  }, [historyTab, historyFilterMode, historyFilterDate, historyFilterStartDate, historyFilterEndDate, historyFilterMonth, historyFilterYear]);

  const handleOpenChecklistForm = (formKey) => {
    setChecklistData({});
    setHeaders(prev => ({ ...prev, tanggal: currentDateKey }));
    setActiveTab(formKey);
  };

  const handleSaveAttendance = async () => {
    if (!attendance.hadirCount || Number(attendance.hadirCount) <= 0) {
      showToast("Jumlah karyawan hadir wajib diisi (minimal 1)!", "error");
      return;
    }
    const cleanedData = {
      hadirCount: attendance.hadirCount,
      sakitList: (attendance.sakitList || []).map(s => s.trim()).filter(Boolean),
      izinList: (attendance.izinList || []).map(s => s.trim()).filter(Boolean),
      alphaList: (attendance.alphaList || []).map(s => s.trim()).filter(Boolean),
      isSubmitted: true,
      updatedAt: Date.now()
    };
    setAttendance({
      ...cleanedData,
      sakitList: cleanedData.sakitList.length > 0 ? cleanedData.sakitList : [''],
      izinList: cleanedData.izinList.length > 0 ? cleanedData.izinList : [''],
      alphaList: cleanedData.alphaList.length > 0 ? cleanedData.alphaList : ['']
    });
    try {
      if (db) {
        await setDoc(doc(db, "wss_system_master", `attendance_${currentDateKey}`), cleanedData, { merge: true });
      }
      showToast("Kehadiran karyawan tersimpan & tersinkron ke semua perangkat!");
    } catch (e) {
      console.error("Gagal simpan absensi:", e);
      showToast("Tersimpan lokal, gagal sinkron ke Cloud.", "error");
    }
  };

  const handleMoveQuestion = (index, direction) => {
    const currentList = [...(questions[selectedEditorTab] || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentList.length) return;
    const temp = currentList[index];
    currentList[index] = currentList[targetIndex];
    currentList[targetIndex] = temp;
    const updatedQuestions = { ...questions, [selectedEditorTab]: currentList };
    setQuestions(updatedQuestions);
    updateCloudMasterConfig(updatedQuestions, null);
  };

  const handleRestoreQuestionsFromHistory = () => {
    const filteredReports = selectedRestoreDate
      ? historyReports.filter(r => r.headers?.tanggal === selectedRestoreDate)
      : historyReports;

    if (filteredReports.length === 0) {
      showToast("Tidak ada data arsip laporan pada tanggal tersebut.", "error");
      return;
    }

    const restoredQuestions = { ...questions };
    const restoredCategories = { ...formCategories };
    const formKeys = ['opening_lobi', 'closing_lobi', 'opening_kitchen', 'closing_kitchen'];
    let restoredCount = 0;

    formKeys.forEach(fKey => {
      const latestReportForForm = filteredReports.find(r => r.formType === fKey && r.checklistData && Object.keys(r.checklistData).length > 0);
      if (latestReportForForm) {
        const entries = Object.entries(latestReportForForm.checklistData);
        const extractedList = entries.map(([qId, item], idx) => ({
          id: qId || `restored_${fKey}_${idx}`,
          text: item.questionText || `Pertanyaan #${idx + 1}`,
          category: item.category || (restoredCategories[fKey]?.[0] || 'General'),
          requirePhoto: Boolean(item.photo),
          requireNoteOnNotOk: true,
          isActive: true
        }));
        restoredQuestions[fKey] = extractedList;
        const extractedCats = [...new Set(extractedList.map(q => q.category).filter(Boolean))];
        restoredCategories[fKey] = [...new Set([...(restoredCategories[fKey] || []), ...extractedCats])];
        restoredCount++;
      }
    });

    if (restoredCount === 0) {
      showToast("Tidak ditemukan rincian pertanyaan pada arsip tersebut.", "error");
      return;
    }

    setQuestions(restoredQuestions);
    setFormCategories(restoredCategories);
    updateCloudMasterConfig(restoredQuestions, restoredCategories);
    showToast(`Berhasil memulihkan pertanyaan untuk ${restoredCount} form SOP & menguncinya ke Cloud!`);
  };

  // Pantau status koneksi internet perangkat & pergantian hari otomatis (pukul 00:00 WIB)
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast("Koneksi pulih! Data otomatis tersinkron ke Cloud.");
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast("Mode Offline aktif. Data disimpan sementara & akan otomatis terkirim saat online.", "error");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const dayCheckInterval = setInterval(() => {
      const latestDay = getLocalYYYYMMDD();
      setCurrentDateKey(prev => {
        if (prev !== latestDay) {
          setHeaders(h => ({ ...h, tanggal: latestDay }));
          return latestDay;
        }
        return prev;
      });
    }, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(dayCheckInterval);
    };
  }, []);

  // Listener Real-Time Laporan Cloud & Konfigurasi Master SOP (Multi-Device)
  useEffect(() => {
    if (!db) return;
    setIsSyncingCloud(true);

    // Ambil 300 laporan terbaru agar filter per bulan & kalender tetap lengkap
    const reportsQuery = query(
      collection(db, "wss_sop_reports"),
      orderBy("timestamp_raw", "desc"),
      limit(300)
    );

    const unsubReports = onSnapshot(reportsQuery, (snapshot) => {
      const cloudData = [];
      snapshot.forEach((docSnap) => {
        cloudData.push({ 
          ...docSnap.data(), 
          firestore_id: docSnap.id,
          isPendingSync: snapshot.metadata.hasPendingWrites 
        });
      });
      setHistoryReports(cloudData);
      setIsSyncingCloud(false);
    }, (error) => {
      console.error("Error listening reports:", error);
      setIsSyncingCloud(false);
      showToast("Gagal membaca laporan dari Cloud. Periksa koneksi / Firestore Rules!", "error");
    });

    const unsubMaster = onSnapshot(doc(db, "wss_system_master", "config"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.questions) {
          setQuestions(data.questions);
          localStorage.setItem('wss_backup_questions', JSON.stringify(data.questions));
        }
        if (data.formCategories) {
          setFormCategories(data.formCategories);
          localStorage.setItem('wss_backup_categories', JSON.stringify(data.formCategories));
        }
        if (data.adminPin) setCurrentMasterPin(data.adminPin);
        if (data.companyLogo !== undefined) setCompanyLogo(data.companyLogo);
        if (data.companyBackground !== undefined) setCompanyBackground(data.companyBackground);
      } else {
        const localQ = localStorage.getItem('wss_backup_questions');
        const localC = localStorage.getItem('wss_backup_categories');
        const initialQ = localQ ? JSON.parse(localQ) : DEFAULT_SOP_QUESTIONS;
        const initialC = localC ? JSON.parse(localC) : DEFAULT_FORM_CATEGORIES;

        setQuestions(initialQ);
        setFormCategories(initialC);

        setDoc(doc(db, "wss_system_master", "config"), {
          questions: initialQ,
          formCategories: initialC,
          adminPin: '1234',
          companyLogo: '',
          companyBackground: '',
          updatedAt: Date.now()
        }, { merge: true }).catch(err => console.error("Init master error:", err));
      }
      setIsMasterLoaded(true);
    }, (error) => {
      console.error("Error listening master config:", error);
      setIsMasterLoaded(true);
    });

    return () => {
      unsubReports();
      unsubMaster();
    };
  }, []);

  // Listener Real-Time Absensi Harian (Otomatis mengikuti tanggal aktif & sinkron semua HP)
  useEffect(() => {
    if (!db) return;
    const unsubAttendance = onSnapshot(doc(db, "wss_system_master", `attendance_${currentDateKey}`), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setAttendance({
          hadirCount: data.hadirCount || '',
          sakitList: Array.isArray(data.sakitList) && data.sakitList.length > 0 ? data.sakitList : [''],
          izinList: Array.isArray(data.izinList) && data.izinList.length > 0 ? data.izinList : [''],
          alphaList: Array.isArray(data.alphaList) && data.alphaList.length > 0 ? data.alphaList : [''],
          isSubmitted: Boolean(data.isSubmitted)
        });
      } else {
        setAttendance({
          hadirCount: '',
          sakitList: [''],
          izinList: [''],
          alphaList: [''],
          isSubmitted: false
        });
      }
    }, (error) => {
      console.error("Error listening attendance:", error);
    });

    return () => {
      unsubAttendance();
    };
  }, [currentDateKey]);

  const updateCloudMasterConfig = async (updatedQuestions, updatedCategories, updatedPin, updatedBranding = null) => {
    const latest = masterStateRef.current;
    const qToSave = updatedQuestions || latest.questions;
    const cToSave = updatedCategories || latest.formCategories;
    const pinToSave = updatedPin || latest.currentMasterPin;
    const logoToSave = updatedBranding && updatedBranding.logo !== undefined ? updatedBranding.logo : latest.companyLogo;
    const bgToSave = updatedBranding && updatedBranding.bg !== undefined ? updatedBranding.bg : latest.companyBackground;

    // Sinkronkan ref seketika untuk mencegah overwrite saat ada aksi beruntun
    masterStateRef.current = {
      questions: qToSave,
      formCategories: cToSave,
      currentMasterPin: pinToSave,
      companyLogo: logoToSave,
      companyBackground: bgToSave
    };

    localStorage.setItem('wss_backup_questions', JSON.stringify(qToSave));
    localStorage.setItem('wss_backup_categories', JSON.stringify(cToSave));

    if (!db) {
      showToast("Tersimpan di penyimpanan lokal browser!");
      return;
    }
    try {
      setIsSyncingCloud(true);
      await setDoc(doc(db, "wss_system_master", "config"), {
        questions: qToSave,
        formCategories: cToSave,
        adminPin: pinToSave,
        companyLogo: logoToSave,
        companyBackground: bgToSave,
        updatedAt: Date.now()
      }, { merge: true });
      setIsSyncingCloud(false);
    } catch (e) {
      setIsSyncingCloud(false);
      console.error("Gagal update cloud master:", e);
      showToast("Gagal sinkron ke Cloud (Periksa Rules Firebase), tersimpan lokal!", "error");
    }
  };

  // Handler Upload Logo & Background Perusahaan (Kompresi otomatis agar ringan & cepat sinkron)
  const handleBrandingUpload = (type, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_DIM = type === 'logo' ? 240 : 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_DIM) { height *= MAX_DIM / width; width = MAX_DIM; }
        } else {
          if (height > MAX_DIM) { width *= MAX_DIM / height; height = MAX_DIM; }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = type === 'logo' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.65);

        if (type === 'logo') {
          setCompanyLogo(dataUrl);
          updateCloudMasterConfig(null, null, null, { logo: dataUrl });
          showToast("Logo perusahaan berhasil diperbarui & tersinkron ke semua perangkat!");
        } else {
          setCompanyBackground(dataUrl);
          updateCloudMasterConfig(null, null, null, { bg: dataUrl });
          showToast("Background logo perusahaan berhasil diperbarui & tersinkron!");
        }
      };
      img.onerror = () => {
        showToast("Gagal memproses gambar. Pastikan format gambar valid.", "error");
      };
    };
    reader.readAsDataURL(file);
  };

  const handleResetBranding = (type) => {
    if (type === 'logo') {
      setCompanyLogo('');
      updateCloudMasterConfig(null, null, null, { logo: '' });
      showToast("Logo dikembalikan ke ikon default.");
    } else {
      setCompanyBackground('');
      updateCloudMasterConfig(null, null, null, { bg: '' });
      showToast("Background logo dihapus.");
    }
  };

  const handleUpdateAdminPin = (e) => {
    e.preventDefault();
    if (!newPinInput.trim() || newPinInput.trim().length < 4) {
      showToast("PIN baru minimal 4 digit/karakter!", "error");
      return;
    }
    const cleanPin = newPinInput.trim();
    setCurrentMasterPin(cleanPin);
    updateCloudMasterConfig(null, null, cleanPin);
    setNewPinInput('');
    showToast("PIN Admin berhasil diperbarui & dikunci ke Cloud!");
  };

  const handleVerifyAdminPin = (e) => {
    if (e) e.preventDefault();
    if (adminPinInput === currentMasterPin) {
      setIsAdminLoggedIn(true);
      setShowPinModal(false);
      setAdminPinInput('');
      showToast("Mode Admin berhasil diaktifkan!");
    } else {
      showToast("PIN Admin Salah!", "error");
    }
  };

  const handleSaveQuestion = (e) => {
    e.preventDefault();
    if (!newQText.trim()) {
      showToast("Teks pertanyaan SOP tidak boleh kosong!", "error");
      return;
    }

    const currentList = [...(questions[selectedEditorTab] || [])];
    if (editingQuestionId) {
      const idx = currentList.findIndex(q => q.id === editingQuestionId);
      if (idx !== -1) {
        currentList[idx] = {
          ...currentList[idx],
          text: newQText.trim(),
          category: newQCategory,
          requirePhoto: newQRequirePhoto
        };
      }
    } else {
      const newId = `q_${Date.now()}`;
      currentList.push({
        id: newId,
        text: newQText.trim(),
        category: newQCategory,
        requirePhoto: newQRequirePhoto,
        requireNoteOnNotOk: true,
        isActive: true
      });
    }

    const updatedQuestions = { ...questions, [selectedEditorTab]: currentList };
    setQuestions(updatedQuestions);
    updateCloudMasterConfig(updatedQuestions, null);

    setEditingQuestionId(null);
    setNewQText('');
    setNewQRequirePhoto(false);
    showToast("Pertanyaan SOP berhasil disimpan & disinkronkan!");
  };

  const handleAddCategory = () => {
    const cleanCat = newCategoryInput.trim();
    if (!cleanCat) {
      showToast("Nama kategori area tidak boleh kosong!", "error");
      return;
    }
    const existingCats = formCategories[selectedEditorTab] || [];
    if (existingCats.some(c => c.toLowerCase() === cleanCat.toLowerCase())) {
      showToast("Kategori tersebut sudah ada!", "error");
      return;
    }
    const updatedCats = {
      ...formCategories,
      [selectedEditorTab]: [...existingCats, cleanCat]
    };
    setFormCategories(updatedCats);
    setNewQCategory(cleanCat);
    setNewCategoryInput('');
    updateCloudMasterConfig(null, updatedCats);
    showToast(`Kategori "${cleanCat}" berhasil ditambahkan!`);
  };

  const handleDeleteQuestion = (qId) => {
    setConfirmDialog({
      message: "Yakin ingin menghapus pertanyaan SOP ini?",
      onConfirm: () => {
        const currentList = (questions[selectedEditorTab] || []).filter(q => q.id !== qId);
        const updatedQuestions = { ...questions, [selectedEditorTab]: currentList };
        setQuestions(updatedQuestions);
        setSelectedQuestionIds(prev => prev.filter(id => id !== qId));
        updateCloudMasterConfig(updatedQuestions, null);
        showToast("Pertanyaan berhasil dihapus.");
        setConfirmDialog(null);
      }
    });
  };

  const handleBulkDeleteQuestions = () => {
    if (selectedQuestionIds.length === 0) return;
    setConfirmDialog({
      message: `Yakin ingin menghapus ${selectedQuestionIds.length} pertanyaan SOP yang dipilih secara permanen?`,
      onConfirm: () => {
        const currentList = (questions[selectedEditorTab] || []).filter(q => !selectedQuestionIds.includes(q.id));
        const updatedQuestions = { ...questions, [selectedEditorTab]: currentList };
        setQuestions(updatedQuestions);
        updateCloudMasterConfig(updatedQuestions, null);
        showToast(`${selectedQuestionIds.length} pertanyaan berhasil dihapus sekaligus!`);
        setSelectedQuestionIds([]);
        setConfirmDialog(null);
      }
    });
  };

  const toggleSelectQuestion = (qId) => {
    setSelectedQuestionIds(prev =>
      prev.includes(qId) ? prev.filter(id => id !== qId) : [...prev, qId]
    );
  };

  const toggleSelectAllQuestions = () => {
    const currentList = questions[selectedEditorTab] || [];
    if (selectedQuestionIds.length === currentList.length && currentList.length > 0) {
      setSelectedQuestionIds([]);
    } else {
      setSelectedQuestionIds(currentList.map(q => q.id));
    }
  };

  const handleDeleteReportFromCloud = (firestoreId) => {
    if (!isAdminLoggedIn || !firestoreId) return;
    setConfirmDialog({
      message: "Yakin ingin menghapus permanen laporan ini dari Cloud?",
      onConfirm: async () => {
        try {
          if (db) {
            await deleteDoc(doc(db, "wss_sop_reports", firestoreId));
            setSelectedReportIds(prev => prev.filter(id => id !== firestoreId));
            showToast("Laporan berhasil dihapus!");
          }
        } catch (e) {
          console.error("Gagal hapus laporan:", e);
          showToast("Gagal menghapus laporan.", "error");
        }
        setConfirmDialog(null);
      }
    });
  };

  const handleBulkDeleteReports = () => {
    const validIds = selectedReportIds.filter(Boolean);
    if (!isAdminLoggedIn || validIds.length === 0) return;
    setConfirmDialog({
      message: `Yakin ingin menghapus permanen ${validIds.length} laporan yang dipilih dari Cloud?`,
      onConfirm: async () => {
        try {
          if (db) {
            await Promise.all(
              validIds.map(id => deleteDoc(doc(db, "wss_sop_reports", id)))
            );
            showToast(`${validIds.length} laporan berhasil dihapus sekaligus dari Cloud!`);
            setSelectedReportIds([]);
          }
        } catch (e) {
          console.error("Gagal hapus massal laporan:", e);
          showToast("Sebagian atau seluruh laporan gagal dihapus.", "error");
        }
        setConfirmDialog(null);
      }
    });
  };

  // Helper: Label periode aktif untuk ditampilkan di tombol dropdown & tombol hapus
  const getActivePeriodLabel = () => {
    switch (historyFilterMode) {
      case 'yesterday': return 'Kemarin';
      case 'today': return 'Hari ini';
      case 'weekly': return 'Minggu-an (7 Hari Terakhir)';
      case 'monthly': return `Bulan-an (${historyFilterMonth})`;
      case 'yearly': return `Tahun-an (${historyFilterYear})`;
      case 'custom': return `${historyFilterStartDate} s/d ${historyFilterEndDate}`;
      default: return 'Semua Periode';
    }
  };

  // Hapus semua laporan yang sedang tampil sesuai filter periode (FOH / BOH aktif)
  const handleDeleteFilteredReports = () => {
    if (!isAdminLoggedIn) return;
    const targetIds = displayedHistoryReports.map(r => r.firestore_id).filter(Boolean);
    if (targetIds.length === 0) {
      showToast("Tidak ada laporan pada filter ini untuk dihapus.", "error");
      return;
    }

    const filterLabel = getActivePeriodLabel();

    setConfirmDialog({
      message: `Yakin ingin menghapus permanen ${targetIds.length} laporan (${historyTab.toUpperCase()}) pada periode ${filterLabel} dari Cloud?`,
      onConfirm: async () => {
        try {
          if (db) {
            await Promise.all(
              targetIds.map(id => deleteDoc(doc(db, "wss_sop_reports", id)))
            );
            showToast(`${targetIds.length} laporan pada ${filterLabel} berhasil dihapus!`);
            setSelectedReportIds([]);
          }
        } catch (e) {
          console.error("Gagal hapus laporan terfilter:", e);
          showToast("Sebagian atau seluruh laporan gagal dihapus.", "error");
        }
        setConfirmDialog(null);
      }
    });
  };

  const toggleSelectReport = (firestoreId) => {
    if (!firestoreId) return;
    setSelectedReportIds(prev =>
      prev.includes(firestoreId) ? prev.filter(id => id !== firestoreId) : [...prev, firestoreId]
    );
  };

  const toggleSelectAllDisplayedReports = () => {
    const ids = displayedHistoryReports.map(r => r.firestore_id).filter(Boolean);
    const allSelected = ids.length > 0 && ids.every(id => selectedReportIds.includes(id));
    if (allSelected) {
      setSelectedReportIds(prev => prev.filter(id => !ids.includes(id)));
    } else {
      setSelectedReportIds(prev => [...new Set([...prev, ...ids])]);
    }
  };

  // Ambil daftar tanggal unik dari riwayat laporan untuk dropdown pemulihan
  const availableArchiveDates = [...new Set(historyReports.map(r => r.headers?.tanggal || r.dateStr).filter(Boolean))].sort((a, b) => b.localeCompare(a));

  // Helper: Hitung signature / hash unik dari file gambar (untuk mencegah upload foto duplikat)
  const computeFileHash = async (file) => {
    try {
      const buffer = await file.arrayBuffer();
      if (window.crypto && window.crypto.subtle) {
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      }
      // Fallback sederhana jika Web Crypto tidak tersedia
      return `${file.name}_${file.size}_${file.lastModified}`;
    } catch (e) {
      return `${file.name}_${file.size}_${file.lastModified}`;
    }
  };

  // Helper: Cek apakah hash/signature foto sudah pernah dipakai di laporan sebelumnya atau form saat ini
  const isDuplicatePhoto = (fileHash, dataUrl) => {
    // 1. Cek di form yang sedang diisi (seluruh pertanyaan)
    const usedInCurrentForm = Object.values(checklistData).some(
      item => (item?.photoHash && item.photoHash === fileHash) || (item?.photo && item.photo === dataUrl)
    );
    if (usedInCurrentForm) return true;

    // 2. Cek di riwayat laporan Cloud yang sudah tersimpan
    const usedInHistory = historyReports.some(rep =>
      Object.values(rep.checklistData || {}).some(
        item => (item?.photoHash && item.photoHash === fileHash) || (item?.photo && item.photo === dataUrl)
      )
    );
    if (usedInHistory) return true;

    // 3. Cek di penyimpanan lokal browser (cadangan jika arsip cloud sudah dihapus/terbatas)
    try {
      const localHashes = JSON.parse(localStorage.getItem('wss_uploaded_photo_hashes') || '[]');
      if (localHashes.includes(fileHash)) return true;
    } catch (e) {
      console.warn(e);
    }

    return false;
  };

  const handlePhotoCapture = async (qId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    e.target.value = '';

    const fileHash = await computeFileHash(file);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 320;
        const MAX_HEIGHT = 320;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        } else {
          if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.42);

        if (isDuplicatePhoto(fileHash, compressedDataUrl)) {
          showToast("Foto ini sudah pernah diupload sebelumnya! Harap gunakan foto bukti yang baru.", "error");
          return;
        }

        setChecklistData(prev => ({
          ...prev,
          [qId]: { ...(prev[qId] || {}), photo: compressedDataUrl, photoHash: fileHash }
        }));
        showToast("Foto bukti berhasil dilampirkan!");
      };
      img.onerror = () => {
        showToast("Gagal memproses file gambar. Pastikan format gambar valid.", "error");
      };
    };
    reader.readAsDataURL(file);
  };

  const handleAnswerChange = (qId, field, value) => {
    setChecklistData(prev => ({
      ...prev,
      [qId]: { ...(prev[qId] || { status: 'OK' }), [field]: value }
    }));
  };

  const handleSubmitChecklistForm = async () => {
    if (isSubmitting || submitLockRef.current) return;
    if (!headers.diisiOleh.trim()) { showToast("Nama Petugas / PIC wajib diisi!", "error"); return; }
    if (!headers.diperiksaOleh.trim()) { showToast("Nama Pemeriksa wajib diisi!", "error"); return; }
    
    if (activeTab.includes('lobi') && !attendance.isSubmitted) {
      showToast("Untuk Form FOH, harap isi Daftar Kehadiran Karyawan terlebih dahulu di Dashboard Utama!", "error");
      return;
    }

    const currentQList = (questions[activeTab] || []).filter(q => q.isActive !== false);
    for (let q of currentQList) {
      const ans = checklistData[q.id];
      if (!ans || !ans.status) { showToast(`Pertanyaan "${q.text}" belum dijawab!`, "error"); return; }
      if (ans.status === 'Tidak' && (!ans.note || !ans.note.trim())) { showToast(`Pertanyaan bernilai "Tidak" wajib mengisi Catatan!`, "error"); return; }
      if (q.requirePhoto && !ans.photo) { showToast(`Pertanyaan "${q.text}" wajib menyertakan bukti foto!`, "error"); return; }
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    try {
      const nowTs = Date.now();
      const formattedChecklist = {};

      await Promise.all(
        currentQList.map(async (q) => {
          const ans = checklistData[q.id] || { status: 'OK', note: '', photo: '' };
          let finalPhotoUrl = ans.photo || '';

          if (finalPhotoUrl && finalPhotoUrl.startsWith('data:image') && storage) {
            try {
              const fileRef = storageRef(storage, `sop_photos/${headers.tanggal}/${activeTab}_${q.id}_${nowTs}.jpg`);
              await uploadString(fileRef, finalPhotoUrl, 'data_url');
              finalPhotoUrl = await getDownloadURL(fileRef);
            } catch (uploadErr) {
              console.warn("Storage fallback to inline compressed image:", uploadErr);
            }
          }

          formattedChecklist[q.id] = {
            questionText: q.text,
            category: q.category || 'General',
            status: ans.status,
            note: ans.note || '',
            photo: finalPhotoUrl,
            photoHash: ans.photoHash || ''
          };
        })
      );

      // Simpan hash foto yang baru saja diupload ke localStorage agar tidak bisa dipakai ulang
      try {
        const newHashes = Object.values(formattedChecklist).map(i => i.photoHash).filter(Boolean);
        if (newHashes.length > 0) {
          const existingHashes = JSON.parse(localStorage.getItem('wss_uploaded_photo_hashes') || '[]');
          const merged = [...new Set([...existingHashes, ...newHashes])].slice(-500);
          localStorage.setItem('wss_uploaded_photo_hashes', JSON.stringify(merged));
        }
      } catch (e) {
        console.warn(e);
      }

      const reportPayload = {
        formType: activeTab,
        formTitle: getFormTitle(activeTab),
        headers,
        attendance: activeTab.includes('lobi') ? attendance : { isSubmitted: false },
        checklistData: formattedChecklist,
        timestamp_readable: new Date(nowTs).toLocaleString('id-ID'),
        timestamp_raw: nowTs,
        dateStr: headers.tanggal
      };

      if (db) {
        const customReportId = `${activeTab}_${headers.tanggal}_${nowTs}`;
        await setDoc(doc(db, "wss_sop_reports", customReportId), reportPayload);
      }

      showToast("Laporan langsung tersimpan & tersinkron ke seluruh perangkat!");
      setChecklistData({});
      setActiveTab('dashboard');
    } catch (e) {
      console.error("Gagal simpan laporan:", e);
      showToast("Gagal menyimpan ke server cloud.", "error");
    } finally {
      setIsSubmitting(false);
      submitLockRef.current = false;
    }
  };

  const getFormTitle = (key) => {
    switch(key) {
      case 'opening_lobi': return 'Checklist Opening — FOH (Lobi & Bar)';
      case 'closing_lobi': return 'Checklist Closing — FOH (Lobi & Bar)';
      case 'opening_kitchen': return 'Checklist Opening — BOH (Kitchen)';
      case 'closing_kitchen': return 'Checklist Closing — BOH (Kitchen)';
      default: return key;
    }
  };

  // Filter laporan berdasarkan periode untuk tab Arsip Cloud
  const matchesHistoryFilter = (report) => {
    const rDate = report.headers?.tanggal || report.dateStr || '';
    if (!rDate) return false;

    const today = getLocalYYYYMMDD();
    if (historyFilterMode === 'today') {
      return rDate === today;
    }
    if (historyFilterMode === 'yesterday') {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      return rDate === getLocalYYYYMMDD(y);
    }
    if (historyFilterMode === 'weekly') {
      const w = new Date();
      w.setDate(w.getDate() - 6);
      const start = getLocalYYYYMMDD(w);
      return rDate >= start && rDate <= today;
    }
    if (historyFilterMode === 'monthly') {
      return rDate.startsWith(historyFilterMonth);
    }
    if (historyFilterMode === 'yearly') {
      return rDate.startsWith(historyFilterYear);
    }
    if (historyFilterMode === 'custom') {
      if (historyFilterStartDate && historyFilterEndDate) {
        const start = historyFilterStartDate <= historyFilterEndDate ? historyFilterStartDate : historyFilterEndDate;
        const end = historyFilterStartDate <= historyFilterEndDate ? historyFilterEndDate : historyFilterStartDate;
        return rDate >= start && rDate <= end;
      }
      return true;
    }
    return true;
  };

  const fohHistoryReports = historyReports.filter(r => r.formType?.includes('lobi') && matchesHistoryFilter(r));
  const bohHistoryReports = historyReports.filter(r => r.formType?.includes('kitchen') && matchesHistoryFilter(r));
  const displayedHistoryReports = historyTab === 'foh' ? fohHistoryReports : bohHistoryReports;

  const todayDateStr = currentDateKey;
  const todayReports = historyReports.filter(r => (r.headers?.tanggal || r.dateStr) === todayDateStr);
  const totalReportsCount = historyReports.length;
  const fohCount = historyReports.filter(r => r.formType?.includes('lobi')).length;
  const bohCount = historyReports.filter(r => r.formType?.includes('kitchen')).length;

  // Helper Data Kalender Bulanan
  const getCalendarDays = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const dateStr = getLocalYYYYMMDD(dateObj);
      const dayReports = historyReports.filter(r => (r.headers?.tanggal || r.dateStr) === dateStr);
      const hasFohOpen = dayReports.some(r => r.formType === 'opening_lobi');
      const hasFohClose = dayReports.some(r => r.formType === 'closing_lobi');
      const hasBohOpen = dayReports.some(r => r.formType === 'opening_kitchen');
      const hasBohClose = dayReports.some(r => r.formType === 'closing_kitchen');
      const completedCount = [hasFohOpen, hasFohClose, hasBohOpen, hasBohClose].filter(Boolean).length;

      cells.push({
        day,
        dateStr,
        dayReports,
        hasFohOpen,
        hasFohClose,
        hasBohOpen,
        hasBohClose,
        completedCount
      });
    }
    return cells;
  };

  const calendarCells = getCalendarDays();
  const selectedCalendarReports = historyReports.filter(r => (r.headers?.tanggal || r.dateStr) === selectedCalendarDate);

  // Analisis Tanggal yang Belum Diinput (3 hari terakhir)
  const getMissingDaysSummary = () => {
    const missing = [];
    for (let i = 1; i <= 3; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = getLocalYYYYMMDD(d);
      
      const reportsOnDate = historyReports.filter(r => (r.headers?.tanggal || r.dateStr) === dStr);
      const hasFohOpen = reportsOnDate.some(r => r.formType === 'opening_lobi');
      const hasFohClose = reportsOnDate.some(r => r.formType === 'closing_lobi');
      const hasBohOpen = reportsOnDate.some(r => r.formType === 'opening_kitchen');
      const hasBohClose = reportsOnDate.some(r => r.formType === 'closing_kitchen');

      if (!hasFohOpen || !hasFohClose || !hasBohOpen || !hasBohClose) {
        missing.push({
          dateStr: dStr,
          formattedDate: d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }),
          missingFohOpen: !hasFohOpen,
          missingFohClose: !hasFohClose,
          missingBohOpen: !hasBohOpen,
          missingBohClose: !hasBohClose
        });
      }
    }
    return missing;
  };

  const missingDays = getMissingDaysSummary();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', color: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif', paddingBottom: '60px', position: 'relative' }}>
      
      {/* BACKGROUND WATERMARK LOGO PERUSAHAAN */}
      {companyBackground && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundImage: `url(${companyBackground})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            opacity: 0.14,
            pointerEvents: 'none',
            zIndex: 0
          }}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, backgroundColor: toastType === 'error' ? '#7f1d1d' : '#1e293b', color: '#fff', padding: '12px 20px', borderRadius: '14px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', border: toastType === 'error' ? '1px solid #f87171' : '1px solid #334155', maxWidth: '90vw' }}>
          {toastType === 'error' ? <AlertTriangle size={16} style={{ color: '#fca5a5', flexShrink: 0 }} /> : <Check size={16} style={{ color: '#34d399', flexShrink: 0 }} />}
          <span>{toastMessage}</span>
        </div>
      )}

      {/* HEADER UTAMA */}
      <header style={{ backgroundColor: 'rgba(30, 41, 59, 0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #334155', padding: '14px 20px', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: companyLogo ? '#ffffff' : 'linear-gradient(135deg, #dc2626, #f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(220,38,38,0.3)', padding: companyLogo ? '3px' : '6px', overflow: 'hidden' }}>
              {companyLogo ? (
                <img src={companyLogo} alt="Logo Perusahaan" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '8px' }} />
              ) : (
                <svg viewBox="0 0 512 512" style={{ width: '100%', height: '100%', fill: '#ffffff' }}>
                  <path d="M256 32c125.8 0 228 102.2 228 228 0 42.4-11.4 82.2-31.2 116.4-13.8 24.2-34.4 44.8-58.6 58.6C338.2 456.6 298.4 468 256 468c-125.8 0-228-102.2-228-228S130.2 32 256 32zm0 48c-99.4 0-180 80.6-180 180 0 29.4 7.4 57 20.4 81.2 1.4 2.6 3.6 4.8 6.2 6.2 24.2 13 51.8 20.4 81.2 20.4 99.4 0 180-80.6 180-180S355.4 80 256 80z" />
                  <path d="M256 120c75.1 0 136 60.9 136 136 0 21.3-5.2 41.4-14.4 59.2-4.2 8.2-13.8 11.4-22 7.2-8.2-4.2-11.4-13.8-7.2-22 7.4-14.6 11.6-31.4 11.6-44.4 0-53-43-96-96-96s-96 43-96 96 43 96 96 96c13 0 29.8-4.2 44.4-11.6 8.2-4.2 17.8-1 22 7.2 4.2 8.2 1 17.8-7.2 22C305.4 346.8 285.3 352 264 352c-75.1 0-136-60.9-136-136s60.9-136 136-136z" />
                </svg>
              )}
            </div>
            <div>
              <h1 style={{ fontSize: '15px', fontWeight: 900, color: '#ffffff', margin: 0, letterSpacing: '0.5px' }}>WARUNG SAMBAL SAMUDA</h1>
              <p style={{ fontSize: '11px', fontWeight: 700, color: '#fbbf24', margin: 0, textTransform: 'uppercase' }}>SOP Digital Control System</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: 'bold', backgroundColor: isOnline ? (isSyncingCloud ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)') : 'rgba(220, 38, 38, 0.2)', color: isOnline ? (isSyncingCloud ? '#fcd34d' : '#34d399') : '#fca5a5', padding: '6px 12px', borderRadius: '10px', border: isOnline ? (isSyncingCloud ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)') : '1px solid rgba(220, 38, 38, 0.4)' }}>
              {!isOnline ? <><WifiOff size={12} /> Offline</> : isSyncingCloud ? <><RefreshCw size={12} /> Menyinkronkan...</> : <><Wifi size={12} /> Cloud Live</>}
            </span>

            {isAdminLoggedIn ? (
              <button 
                onClick={() => setIsAdminLoggedIn(false)}
                style={{ backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)', fontSize: '12px', fontWeight: 'bold', padding: '7px 14px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
              >
                <Unlock size={14} /> Admin Aktif
              </button>
            ) : (
              <button 
                onClick={() => setShowPinModal(true)}
                style={{ backgroundColor: '#334155', color: '#f8fafc', border: '1px solid #475569', fontSize: '12px', fontWeight: 'bold', padding: '7px 14px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
              >
                <Lock size={14} /> Login Admin
              </button>
            )}
          </div>
        </div>
      </header>

      {/* NAVIGASI TABS */}
      <nav style={{ backgroundColor: 'rgba(30, 41, 59, 0.92)', backdropFilter: 'blur(8px)', borderBottom: '1px solid #334155', position: 'sticky', top: '69px', zIndex: 90, overflowX: 'auto', whiteSpace: 'nowrap' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', gap: '8px', padding: '8px 20px' }}>
          {[
            { id: 'dashboard', label: 'Dashboard Utama', icon: <LayoutDashboard size={15} /> },
            { id: 'foh', label: 'FOH (Lobi & Bar)', icon: <Building2 size={15} /> },
            { id: 'boh', label: 'BOH (Kitchen)', icon: <UtensilsCrossed size={15} /> },
            { id: 'history', label: 'Arsip Cloud', icon: <FolderArchive size={15} /> },
            ...(isAdminLoggedIn ? [{ id: 'admin_panel', label: 'Panel Editor SOP', icon: <ShieldCheck size={15} /> }] : [])
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 16px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 'bold',
                cursor: 'pointer',
                border: 'none',
                backgroundColor: activeTab === tab.id ? '#dc2626' : 'transparent',
                color: activeTab === tab.id ? '#ffffff' : '#94a3b8',
                boxShadow: activeTab === tab.id ? '0 4px 12px rgba(220, 38, 38, 0.3)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* CONTAINER UTAMA */}
      <main style={{ maxWidth: '1100px', margin: '24px auto', padding: '0 20px', position: 'relative', zIndex: 10 }}>

        {/* 1. DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '14px 20px', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Calendar size={18} style={{ color: '#fbbf24' }} />
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#cbd5e1' }}>Tanggal Operasional Hari Ini:</span>
              </div>
              <span style={{ backgroundColor: '#0f172a', color: '#fbbf24', fontSize: '12px', fontWeight: '900', padding: '6px 14px', borderRadius: '10px', border: '1px solid rgba(251, 191, 36, 0.3)' }}>
                {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>

            {/* DAFTAR KEHADIRAN KARYAWAN */}
            <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '18px', boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <span style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', padding: '3px 10px', borderRadius: '20px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>Langkah 1 • Wajib untuk FOH</span>
                  <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: '6px 0 0 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Users size={18} style={{ color: '#fbbf24' }} /> Daftar Kehadiran Karyawan Hari Ini
                  </h3>
                </div>
                <span style={{ backgroundColor: '#0f172a', color: '#cbd5e1', fontSize: '12px', fontWeight: 'bold', padding: '6px 14px', borderRadius: '12px', border: '1px solid #334155' }}>{todayDateStr}</span>
              </div>

              {attendance.isSubmitted ? (
                <div style={{ backgroundColor: 'rgba(6, 95, 70, 0.3)', border: '1px solid rgba(16, 185, 129, 0.4)', padding: '18px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399', fontWeight: 'bold', fontSize: '13px' }}>
                      <CheckCircle2 size={18} /> Kehadiran Karyawan Telah Disimpan di Cloud (Form FOH Terbuka)
                    </div>
                    <button 
                      onClick={async () => {
                        const resetState = { ...attendance, isSubmitted: false };
                        setAttendance(resetState);
                        try {
                          if (db) {
                            await setDoc(doc(db, "wss_system_master", `attendance_${currentDateKey}`), resetState, { merge: true });
                          }
                        } catch (e) { console.error(e); }
                      }}
                      style={{ backgroundColor: '#334155', color: '#f8fafc', fontSize: '11px', fontWeight: 'bold', padding: '6px 12px', borderRadius: '10px', border: '1px solid #475569', cursor: 'pointer' }}
                    >
                      Edit Absen
                    </button>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '10px', fontSize: '12px' }}>
                    <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '12px', border: '1px solid #334155', textAlign: 'center' }}>
                      <span style={{ color: '#94a3b8', display: 'block', marginBottom: '4px', fontSize: '11px' }}>Hadir</span>
                      <strong style={{ color: '#34d399', fontSize: '16px' }}>{attendance.hadirCount} Orang</strong>
                    </div>
                    <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '12px', border: '1px solid #334155', textAlign: 'center' }}>
                      <span style={{ color: '#94a3b8', display: 'block', marginBottom: '4px', fontSize: '11px' }}>Sakit</span>
                      <strong style={{ color: '#fbbf24', fontSize: '16px' }}>{(attendance.sakitList || []).filter(Boolean).length} Orang</strong>
                    </div>
                    <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '12px', border: '1px solid #334155', textAlign: 'center' }}>
                      <span style={{ color: '#94a3b8', display: 'block', marginBottom: '4px', fontSize: '11px' }}>Izin</span>
                      <strong style={{ color: '#38bdf8', fontSize: '16px' }}>{(attendance.izinList || []).filter(Boolean).length} Orang</strong>
                    </div>
                    <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '12px', border: '1px solid #334155', textAlign: 'center' }}>
                      <span style={{ color: '#94a3b8', display: 'block', marginBottom: '4px', fontSize: '11px' }}>Alpha</span>
                      <strong style={{ color: '#f87171', fontSize: '16px' }}>{(attendance.alphaList || []).filter(Boolean).length} Orang</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#0f172a', padding: '20px', borderRadius: '16px', border: '1px solid #334155' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#cbd5e1', marginBottom: '6px' }}>Jumlah Karyawan Hadir (Masuk Kerja):</label>
                      <input 
                        type="number"
                        placeholder="Contoh: 10"
                        value={attendance.hadirCount}
                        onChange={(e) => setAttendance({ ...attendance, hadirCount: e.target.value })}
                        style={{ width: '200px', backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', outline: 'none' }}
                      />
                    </div>
                    <span style={{ fontSize: '11px', color: '#94a3b8', maxWidth: '380px', lineHeight: '1.5' }}>
                      - Isi jumlah karyawan masuk & daftar yang tidak hadir di bawah, lalu klik tombol simpan untuk membuka akses checklist FOH.
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', paddingTop: '14px', borderTop: '1px solid #334155' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#fbbf24' }}>Karyawan Sakit:</label>
                        <button type="button" onClick={() => setAttendance(p => ({ ...p, sakitList: [...p.sakitList, ''] }))} style={{ fontSize: '11px', color: '#fcd34d', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>+ Nama</button>
                      </div>
                      {attendance.sakitList.map((name, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: '8px' }}>
                          <input 
                            type="text" 
                            placeholder={`Nama sakit #${idx+1}`}
                            value={name}
                            onChange={(e) => {
                              const list = [...attendance.sakitList];
                              list[idx] = e.target.value;
                              setAttendance({ ...attendance, sakitList: list });
                            }}
                            style={{ width: '100%', backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff', borderRadius: '10px', padding: '8px 12px', fontSize: '12px', outline: 'none' }}
                          />
                          {attendance.sakitList.length > 1 && (
                            <button type="button" onClick={() => setAttendance(p => ({ ...p, sakitList: p.sakitList.filter((_, i) => i !== idx) }))} style={{ color: '#f87171', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={14} /></button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#38bdf8' }}>Karyawan Izin:</label>
                        <button type="button" onClick={() => setAttendance(p => ({ ...p, izinList: [...p.izinList, ''] }))} style={{ fontSize: '11px', color: '#7dd3fc', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>+ Nama</button>
                      </div>
                      {attendance.izinList.map((name, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: '8px' }}>
                          <input 
                            type="text" 
                            placeholder={`Nama izin #${idx+1}`}
                            value={name}
                            onChange={(e) => {
                              const list = [...attendance.izinList];
                              list[idx] = e.target.value;
                              setAttendance({ ...attendance, izinList: list });
                            }}
                            style={{ width: '100%', backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff', borderRadius: '10px', padding: '8px 12px', fontSize: '12px', outline: 'none' }}
                          />
                          {attendance.izinList.length > 1 && (
                            <button type="button" onClick={() => setAttendance(p => ({ ...p, izinList: p.izinList.filter((_, i) => i !== idx) }))} style={{ color: '#f87171', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={14} /></button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#f87171' }}>Tanpa Keterangan (Alpha):</label>
                        <button type="button" onClick={() => setAttendance(p => ({ ...p, alphaList: [...p.alphaList, ''] }))} style={{ fontSize: '11px', color: '#fca5a5', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>+ Nama</button>
                      </div>
                      {attendance.alphaList.map((name, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: '8px' }}>
                          <input 
                            type="text" 
                            placeholder={`Nama alpha #${idx+1}`}
                            value={name}
                            onChange={(e) => {
                              const list = [...attendance.alphaList];
                              list[idx] = e.target.value;
                              setAttendance({ ...attendance, alphaList: list });
                            }}
                            style={{ width: '100%', backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff', borderRadius: '10px', padding: '8px 12px', fontSize: '12px', outline: 'none' }}
                          />
                          {attendance.alphaList.length > 1 && (
                            <button type="button" onClick={() => setAttendance(p => ({ ...p, alphaList: p.alphaList.filter((_, i) => i !== idx) }))} style={{ color: '#f87171', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={14} /></button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <button 
                    type="button"
                    onClick={handleSaveAttendance}
                    style={{ backgroundColor: '#fbbf24', color: '#0f172a', border: 'none', padding: '13px', borderRadius: '14px', fontWeight: 900, fontSize: '12px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(251, 191, 36, 0.3)', marginTop: '4px' }}
                  >
                    Simpan Kehadiran Karyawan (Buka Akses FOH)
                  </button>
                </div>
              )}
            </div>

            {/* BANNER AKSES CEPAT */}
            <div style={{ background: 'linear-gradient(135deg, #7f1d1d, #0f172a, #78350f)', padding: '24px 28px', borderRadius: '20px', border: '1px solid rgba(220, 38, 38, 0.4)', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', position: 'relative', overflow: 'hidden' }}>
              {(companyBackground || companyLogo) && (
                <div
                  style={{
                    position: 'absolute',
                    right: '20px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '160px',
                    height: '160px',
                    backgroundImage: `url(${companyBackground || companyLogo})`,
                    backgroundSize: 'contain',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    opacity: 0.22,
                    pointerEvents: 'none',
                    zIndex: 1
                  }}
                />
              )}
              <div style={{ position: 'relative', zIndex: 10, maxWidth: '650px' }}>
                <span style={{ backgroundColor: 'rgba(220, 38, 38, 0.3)', color: '#fca5a5', border: '1px solid rgba(220, 38, 38, 0.4)', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', padding: '4px 12px', borderRadius: '20px', display: 'inline-block', marginBottom: '10px' }}>
                  Langkah 2 • Operational Control Center
                </span>
                <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: '0 0 6px 0' }}>Portal SOP Warung Sambal Samuda</h2>
                <p style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: '1.6', margin: '0 0 18px 0' }}>
                  Pilih divisi di bawah ini untuk memulai pengisian checklist harian. Semua data tersinkronisasi secara real-time ke seluruh perangkat.
                </p>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button 
                    onClick={() => setActiveTab('foh')}
                    style={{ backgroundColor: '#dc2626', color: '#ffffff', border: 'none', padding: '11px 20px', borderRadius: '12px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(220,38,38,0.3)' }}
                  >
                    <Building2 size={16} /> Buka Form FOH
                  </button>
                  <button 
                    onClick={() => setActiveTab('boh')}
                    style={{ backgroundColor: '#1e293b', color: '#ffffff', border: '1px solid #475569', padding: '11px 20px', borderRadius: '12px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <UtensilsCrossed size={16} /> Buka Form BOH
                  </button>
                </div>
              </div>
            </div>

            {/* RINGKASAN LAPORAN HARI INI & PERINGATAN */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', alignItems: 'start' }}>
              <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '22px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h3 style={{ fontSize: '13px', fontWeight: 900, textTransform: 'uppercase', color: '#cbd5e1', margin: 0, display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #334155', paddingBottom: '12px' }}>
                  <Calendar size={16} style={{ color: '#34d399' }} /> Laporan Masuk Hari Ini ({todayDateStr})
                </h3>
                {todayReports.length === 0 ? (
                  <div style={{ backgroundColor: 'rgba(220, 38, 38, 0.12)', border: '1px solid rgba(220, 38, 38, 0.35)', padding: '16px', borderRadius: '14px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{ backgroundColor: 'rgba(220, 38, 38, 0.2)', padding: '8px', borderRadius: '10px', color: '#f87171', flexShrink: 0 }}>
                      <AlertTriangle size={20} />
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: 900, color: '#fca5a5' }}>Belum Ada Checklist Hari Ini!</h4>
                      <p style={{ margin: 0, fontSize: '11px', color: '#cbd5e1', lineHeight: '1.5' }}>
                        Belum ada form checklist FOH atau BOH yang diinput hari ini. Segera lakukan pemeriksaan SOP operasional.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {todayReports.map((rep, idx) => (
                      <div key={rep.firestore_id || idx} style={{ backgroundColor: '#0f172a', border: '1px solid #334155', padding: '12px 16px', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', fontSize: '12px' }}>
                        <div>
                          <strong style={{ color: '#ffffff', display: 'block', marginBottom: '2px', fontSize: '13px' }}>{rep.formTitle}</strong>
                          <span style={{ color: '#94a3b8', fontSize: '11px' }}>PIC: <strong style={{ color: '#cbd5e1' }}>{rep.headers?.diisiOleh}</strong></span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#34d399', fontSize: '10px', fontWeight: 'bold', padding: '4px 8px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                            ✓ Selesai
                          </span>
                          <button 
                            onClick={() => setSelectedReport(rep)}
                            style={{ backgroundColor: '#334155', color: '#f8fafc', border: '1px solid #475569', padding: '6px 12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}
                          >
                            Detail
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ backgroundColor: '#1e293b', border: missingDays.length > 0 ? '1px solid #b91c1c' : '1px solid #334155', borderRadius: '20px', padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid #334155', paddingBottom: '12px' }}>
                  <AlertTriangle size={18} style={{ color: missingDays.length > 0 ? '#f87171' : '#34d399' }} />
                  <div>
                    <h3 style={{ fontSize: '13px', fontWeight: 900, textTransform: 'uppercase', color: missingDays.length > 0 ? '#fca5a5' : '#34d399', margin: 0 }}>
                      Rekap Keterlambatan (3 Hari Terakhir)
                    </h3>
                  </div>
                </div>

                {missingDays.length === 0 ? (
                  <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '14px', borderRadius: '14px', color: '#34d399', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={18} /> Lengkap! Tidak ada jadwal checklist yang terlewat dalam 3 hari terakhir.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {missingDays.map((miss, idx) => (
                      <div key={idx} style={{ backgroundColor: '#0f172a', padding: '12px 14px', borderRadius: '12px', border: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '12px' }}>
                        <span style={{ color: '#ffffff', fontWeight: 'bold' }}>{miss.formattedDate}</span>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {miss.missingFohOpen && <span style={{ backgroundColor: 'rgba(220, 38, 38, 0.2)', color: '#fca5a5', padding: '3px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold' }}>FOH Opening</span>}
                          {miss.missingFohClose && <span style={{ backgroundColor: 'rgba(220, 38, 38, 0.2)', color: '#fca5a5', padding: '3px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold' }}>FOH Closing</span>}
                          {miss.missingBohOpen && <span style={{ backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#fcd34d', padding: '3px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold' }}>BOH Opening</span>}
                          {miss.missingBohClose && <span style={{ backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#fcd34d', padding: '3px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold' }}>BOH Closing</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* STATISTIK RINGKAS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '18px 20px', borderRadius: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ color: '#94a3b8', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', margin: '0 0 4px 0' }}>Total Laporan Cloud</p>
                  <h3 style={{ fontSize: '24px', fontWeight: 900, color: '#ffffff', margin: 0 }}>{totalReportsCount}</h3>
                </div>
                <div style={{ width: '44px', height: '44px', borderRadius: '14px', backgroundColor: 'rgba(220, 38, 38, 0.1)', border: '1px solid rgba(220, 38, 38, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f87171' }}>
                  <FileText size={20} />
                </div>
              </div>

              <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '18px 20px', borderRadius: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ color: '#94a3b8', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', margin: '0 0 4px 0' }}>Laporan FOH</p>
                  <h3 style={{ fontSize: '24px', fontWeight: 900, color: '#ffffff', margin: 0 }}>{fohCount}</h3>
                </div>
                <div style={{ width: '44px', height: '44px', borderRadius: '14px', backgroundColor: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24' }}>
                  <Building2 size={20} />
                </div>
              </div>

              <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '18px 20px', borderRadius: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ color: '#94a3b8', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', margin: '0 0 4px 0' }}>Laporan BOH</p>
                  <h3 style={{ fontSize: '24px', fontWeight: 900, color: '#ffffff', margin: 0 }}>{bohCount}</h3>
                </div>
                <div style={{ width: '44px', height: '44px', borderRadius: '14px', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399' }}>
                  <UtensilsCrossed size={20} />
                </div>
              </div>
            </div>

            {/* KALENDER HASIL CHECKLIST */}
            <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid #334155', paddingBottom: '14px' }}>
                <div>
                  <span style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '3px 10px', borderRadius: '20px', border: '1px solid rgba(56, 189, 248, 0.3)' }}>Monitoring Bulanan</span>
                  <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: '6px 0 0 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Calendar size={18} style={{ color: '#38bdf8' }} /> Kalender Hasil Checklist Keseluruhan
                  </h3>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#0f172a', padding: '6px 10px', borderRadius: '12px', border: '1px solid #334155' }}>
                  <button
                    type="button"
                    onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}
                    style={{ backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #475569', borderRadius: '8px', padding: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span style={{ fontSize: '13px', fontWeight: 900, color: '#ffffff', minWidth: '135px', textAlign: 'center' }}>
                    {calendarMonth.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}
                    style={{ backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #475569', borderRadius: '8px', padding: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '11px', color: '#cbd5e1' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} /> Lengkap (4/4 Shift)
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f59e0b', display: 'inline-block' }} /> Sebagian (1–3 Shift)
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ef4444', display: 'inline-block' }} /> Kosong / Terlewat
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px' }}>
                {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((dayName, i) => (
                  <div key={dayName} style={{ textAlign: 'center', fontSize: '11px', fontWeight: 900, color: i === 0 ? '#f87171' : '#94a3b8', padding: '6px 0' }}>
                    {dayName}
                  </div>
                ))}

                {calendarCells.map((cell, idx) => {
                  if (!cell) {
                    return <div key={`empty_${idx}`} style={{ minHeight: '62px', backgroundColor: 'rgba(15, 23, 42, 0.35)', borderRadius: '12px' }} />;
                  }

                  const isSelected = selectedCalendarDate === cell.dateStr;
                  const isToday = todayDateStr === cell.dateStr;
                  const isFuture = cell.dateStr > todayDateStr;

                  let statusBg = 'rgba(239, 68, 68, 0.12)';
                  let statusBorder = '1px solid rgba(239, 68, 68, 0.35)';
                  let badgeColor = '#f87171';

                  if (isFuture) {
                    statusBg = '#0f172a';
                    statusBorder = '1px solid #334155';
                    badgeColor = '#64748b';
                  } else if (cell.completedCount === 4) {
                    statusBg = 'rgba(16, 185, 129, 0.16)';
                    statusBorder = '1px solid rgba(16, 185, 129, 0.45)';
                    badgeColor = '#34d399';
                  } else if (cell.completedCount > 0) {
                    statusBg = 'rgba(245, 158, 11, 0.16)';
                    statusBorder = '1px solid rgba(245, 158, 11, 0.45)';
                    badgeColor = '#fbbf24';
                  }

                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      onClick={() => setSelectedCalendarDate(cell.dateStr)}
                      style={{
                        minHeight: '64px',
                        backgroundColor: statusBg,
                        border: isSelected ? '2px solid #38bdf8' : statusBorder,
                        borderRadius: '12px',
                        padding: '6px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        boxShadow: isSelected ? '0 0 0 2px rgba(56, 189, 248, 0.3)' : 'none'
                      }}
                    >
                      <span style={{ fontSize: '12px', fontWeight: 900, color: isToday ? '#38bdf8' : '#ffffff' }}>
                        {cell.day}
                      </span>

                      {!isFuture && (
                        <span style={{ fontSize: '10px', fontWeight: 'bold', color: badgeColor }}>
                          {cell.completedCount}/4
                        </span>
                      )}

                      <div style={{ display: 'flex', gap: '3px' }}>
                        <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: cell.hasFohOpen ? '#34d399' : '#334155' }} />
                        <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: cell.hasFohClose ? '#34d399' : '#334155' }} />
                        <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: cell.hasBohOpen ? '#34d399' : '#334155' }} />
                        <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: cell.hasBohClose ? '#34d399' : '#334155' }} />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div style={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <strong style={{ fontSize: '13px', color: '#38bdf8' }}>
                    Hasil Checklist Tanggal: {selectedCalendarDate}
                  </strong>
                  <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>
                    {selectedCalendarReports.length} Laporan Masuk
                  </span>
                </div>

                {selectedCalendarReports.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>
                    Belum ada laporan checklist yang diinput pada tanggal {selectedCalendarDate}.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {selectedCalendarReports.map((rep, idx) => (
                      <div key={rep.firestore_id || idx} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '10px 14px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '12px' }}>
                        <div>
                          <strong style={{ color: '#ffffff', display: 'block' }}>{rep.formTitle}</strong>
                          <span style={{ color: '#94a3b8', fontSize: '11px' }}>
                            PIC: <strong style={{ color: '#cbd5e1' }}>{rep.headers?.diisiOleh}</strong> • Pemeriksa: <strong style={{ color: '#cbd5e1' }}>{rep.headers?.diperiksaOleh}</strong>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedReport(rep)}
                          style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                        >
                          Lihat Hasil
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* 2. FOH */}
        {activeTab === 'foh' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ background: 'linear-gradient(135deg, #78350f, #0f172a)', padding: '24px', borderRadius: '20px', border: '1px solid rgba(245, 158, 11, 0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', padding: '4px 12px', borderRadius: '20px', display: 'inline-block', marginBottom: '8px' }}>
                  Front of House Control (Terkunci jika belum absen)
                </span>
                <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: 0 }}>Form Checklist FOH (Lobi, Bar & Area Umum)</h2>
              </div>
              <Building2 size={36} style={{ color: '#fbbf24', opacity: 0.8 }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              {[
                { key: 'opening_lobi', title: 'Opening FOH (Lobi & Bar)', desc: 'Pemeriksaan kesiapan area publik sebelum operasional buka', icon: <Building2 style={{ color: '#fbbf24' }} size={24} /> },
                { key: 'closing_lobi', title: 'Closing FOH (Lobi & Bar)', desc: 'Pemberkasan malam, kasir & pengamanan area publik', icon: <Building2 style={{ color: '#f97316' }} size={24} /> }
              ].map(item => {
                const isSubmitted = historyReports.some(r => r.formType === item.key && (r.headers?.tanggal || r.dateStr) === todayDateStr);
                return (
                  <div 
                    key={item.key}
                    onClick={() => {
                      if (!attendance.isSubmitted) {
                        showToast("Form FOH terkunci! Harap isi Daftar Kehadiran Karyawan terlebih dahulu di Dashboard Utama.", "error");
                        return;
                      }
                      handleOpenChecklistForm(item.key);
                    }}
                    style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '24px', borderRadius: '20px', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', opacity: !attendance.isSubmitted ? 0.6 : 1, transition: 'all 0.2s' }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <div style={{ padding: '12px', borderRadius: '14px', backgroundColor: '#0f172a', border: '1px solid #334155' }}>
                          {item.icon}
                        </div>
                        {isSubmitted && (
                          <span style={{ backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#34d399', fontSize: '11px', fontWeight: 'bold', padding: '4px 10px', borderRadius: '10px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                            Sudah Diinput
                          </span>
                        )}
                      </div>
                      <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: '0 0 6px 0' }}>{item.title}</h3>
                      <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 20px 0', lineHeight: '1.5' }}>{item.desc}</p>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 'bold', color: '#fbbf24' }}>
                      <span>{!attendance.isSubmitted ? 'Terkunci (Wajib Absen)' : 'Mulai Pemeriksaan'}</span>
                      {!attendance.isSubmitted ? <Lock size={16} /> : <ChevronRight size={18} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. BOH */}
        {activeTab === 'boh' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ background: 'linear-gradient(135deg, #7f1d1d, #0f172a)', padding: '24px', borderRadius: '20px', border: '1px solid rgba(220, 38, 38, 0.4)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ backgroundColor: 'rgba(220, 38, 38, 0.2)', color: '#f87171', border: '1px solid rgba(220, 38, 38, 0.3)', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', padding: '4px 12px', borderRadius: '20px', display: 'inline-block', marginBottom: '8px' }}>
                  Back of House Control (Akses Langsung)
                </span>
                <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: 0 }}>Form Checklist BOH (Kitchen & Dapur)</h2>
              </div>
              <UtensilsCrossed size={36} style={{ color: '#f87171', opacity: 0.8 }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              {[
                { key: 'opening_kitchen', title: 'Opening Kitchen (BOH)', desc: 'Pemeriksaan kesiapan dapur, kebersihan & suhu kulkas', icon: <UtensilsCrossed style={{ color: '#f87171' }} size={24} /> },
                { key: 'closing_kitchen', title: 'Closing Kitchen (BOH)', desc: 'Pembersihan dapur malam, pencatatan waste & pengamanan gas', icon: <UtensilsCrossed style={{ color: '#fb7185' }} size={24} /> }
              ].map(item => {
                const isSubmitted = historyReports.some(r => r.formType === item.key && (r.headers?.tanggal || r.dateStr) === todayDateStr);
                return (
                  <div 
                    key={item.key}
                    onClick={() => handleOpenChecklistForm(item.key)}
                    style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '24px', borderRadius: '20px', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', transition: 'all 0.2s' }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <div style={{ padding: '12px', borderRadius: '14px', backgroundColor: '#0f172a', border: '1px solid #334155' }}>
                          {item.icon}
                        </div>
                        {isSubmitted && (
                          <span style={{ backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#34d399', fontSize: '11px', fontWeight: 'bold', padding: '4px 10px', borderRadius: '10px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                            Sudah Diinput
                          </span>
                        )}
                      </div>
                      <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: '0 0 6px 0' }}>{item.title}</h3>
                      <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 20px 0', lineHeight: '1.5' }}>{item.desc}</p>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 'bold', color: '#f87171' }}>
                      <span>Mulai Pemeriksaan</span>
                      <ChevronRight size={18} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. FORM CHECKLIST AKTIF */}
        {['opening_lobi', 'closing_lobi', 'opening_kitchen', 'closing_kitchen'].includes(activeTab) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '16px 20px', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button 
                onClick={() => setActiveTab(activeTab.includes('lobi') ? 'foh' : 'boh')}
                style={{ backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '8px 16px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                ← Kembali ke Menu
              </button>
              <span style={{ fontSize: '12px', fontWeight: 900, textTransform: 'uppercase', color: '#f87171', backgroundColor: 'rgba(220, 38, 38, 0.1)', padding: '6px 14px', borderRadius: '12px', border: '1px solid rgba(220, 38, 38, 0.2)' }}>
                {getFormTitle(activeTab)}
              </span>
            </div>

            <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', backgroundColor: '#0f172a', padding: '18px', borderRadius: '16px', border: '1px solid #334155' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#cbd5e1', marginBottom: '6px' }}>Tanggal:</label>
                  <input 
                    type="date"
                    value={headers.tanggal}
                    onChange={(e) => setHeaders({ ...headers, tanggal: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff', borderRadius: '10px', padding: '10px', fontSize: '12px', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#cbd5e1', marginBottom: '6px' }}>Diisi Oleh (Petugas):</label>
                  <input 
                    type="text"
                    placeholder="Nama lengkap petugas..."
                    value={headers.diisiOleh}
                    onChange={(e) => setHeaders({ ...headers, diisiOleh: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff', borderRadius: '10px', padding: '10px', fontSize: '12px', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#cbd5e1', marginBottom: '6px' }}>Diperiksa Oleh (Manager/PIC):</label>
                  <input 
                    type="text"
                    placeholder="Nama pemeriksa..."
                    value={headers.diperiksaOleh}
                    onChange={(e) => setHeaders({ ...headers, diperiksaOleh: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff', borderRadius: '10px', padding: '10px', fontSize: '12px', outline: 'none' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {(() => {
                  const qList = (questions[activeTab] || []).filter(q => q.isActive !== false);
                  const categories = [...new Set([...(formCategories[activeTab] || []), ...qList.map(q => q.category)])];

                  return categories.map(catName => {
                    const catQuestions = qList.filter(q => q.category === catName);
                    if (catQuestions.length === 0) return null;

                    return (
                      <div key={catName} style={{ border: '1px solid #334155', borderRadius: '18px', overflow: 'hidden', backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
                        <div style={{ backgroundColor: '#0f172a', color: '#ffffff', padding: '12px 20px', fontSize: '12px', fontWeight: 900, textTransform: 'uppercase', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155' }}>
                          <span>Area: {catName}</span>
                          <span style={{ fontSize: '10px', backgroundColor: '#1e293b', color: '#cbd5e1', padding: '3px 10px', borderRadius: '8px', border: '1px solid #334155' }}>{catQuestions.length} Item</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          {catQuestions.map((q, qIdx) => {
                            const ans = checklistData[q.id] || { status: '', note: '', photo: '' };
                            return (
                              <div key={q.id} style={{ padding: '20px', borderBottom: '1px solid rgba(51, 65, 85, 0.5)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                  <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#f8fafc', lineHeight: '1.5' }}>
                                    <strong style={{ color: '#64748b', marginRight: '8px' }}>{qIdx + 1}.</strong> {q.text}
                                    {q.requirePhoto && <span style={{ marginLeft: '10px', fontSize: '10px', backgroundColor: 'rgba(220, 38, 38, 0.2)', color: '#f87171', fontWeight: 'bold', padding: '2px 8px', borderRadius: '6px', border: '1px solid rgba(220, 38, 38, 0.3)' }}>Wajib Foto</span>}
                                  </span>
                                </div>

                                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '12px', border: ans.status === 'OK' ? '1px solid #34d399' : '1px solid #334155', backgroundColor: ans.status === 'OK' ? '#1e293b' : 'transparent', color: ans.status === 'OK' ? '#34d399' : '#94a3b8', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                                    <input 
                                      type="radio" 
                                      name={`status_${q.id}`} 
                                      checked={ans.status === 'OK'}
                                      onChange={() => handleAnswerChange(q.id, 'status', 'OK')}
                                    /> OK
                                  </label>
                                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '12px', border: ans.status === 'Tidak' ? '1px solid #f87171' : '1px solid #334155', backgroundColor: ans.status === 'Tidak' ? '#1e293b' : 'transparent', color: ans.status === 'Tidak' ? '#f87171' : '#94a3b8', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                                    <input 
                                      type="radio" 
                                      name={`status_${q.id}`} 
                                      checked={ans.status === 'Tidak'}
                                      onChange={() => handleAnswerChange(q.id, 'status', 'Tidak')}
                                    /> Tidak (Masalah)
                                  </label>
                                </div>

                                {ans.status === 'Tidak' && (
                                  <div>
                                    <input 
                                      type="text"
                                      placeholder="Catatan Kendala / Tindak Lanjut (Wajib diisi)..."
                                      value={ans.note || ''}
                                      onChange={(e) => handleAnswerChange(q.id, 'note', e.target.value)}
                                      style={{ width: '100%', backgroundColor: 'rgba(127, 29, 29, 0.2)', border: '1px solid rgba(248, 113, 113, 0.5)', borderRadius: '10px', padding: '10px 14px', fontSize: '12px', color: '#fff', outline: 'none' }}
                                    />
                                  </div>
                                )}

                                {q.requirePhoto && (
                                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
                                    <label style={{ backgroundColor: '#334155', color: '#fff', padding: '8px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid #475569' }}>
                                      <Camera size={15} style={{ color: '#f87171' }} />
                                      {ans.photo ? 'Ganti Foto (Kamera)' : 'Ambil dari Kamera'}
                                      <input 
                                        type="file" 
                                        accept="image/*" 
                                        capture="environment"
                                        onChange={(e) => handlePhotoCapture(q.id, e)}
                                        style={{ display: 'none' }}
                                      />
                                    </label>

                                    <label style={{ backgroundColor: '#334155', color: '#fff', padding: '8px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid #475569' }}>
                                      <FolderArchive size={15} style={{ color: '#fbbf24' }} />
                                      Pilih dari Galeri
                                      <input 
                                        type="file" 
                                        accept="image/*" 
                                        onChange={(e) => handlePhotoCapture(q.id, e)}
                                        style={{ display: 'none' }}
                                      />
                                    </label>

                                    {ans.photo && (
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <img src={ans.photo} alt="Bukti" style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #475569' }} />
                                        <span style={{ fontSize: '11px', color: '#34d399', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                          <Check size={14} /> Terlampir
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

              <div>
                <button 
                  type="button"
                  onClick={handleSubmitChecklistForm}
                  disabled={isSubmitting}
                  style={{ width: '100%', background: 'linear-gradient(135deg, #dc2626, #b91c1c)', color: '#fff', border: 'none', padding: '16px', borderRadius: '16px', fontWeight: 900, fontSize: '13px', cursor: 'pointer', boxShadow: '0 6px 20px rgba(220,38,38,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: isSubmitting ? 0.5 : 1 }}
                >
                  <ClipboardCheck size={18} /> {isSubmitting ? 'Menyimpan ke Cloud...' : 'Simpan & Arsipkan ke Firebase Cloud'}
                </button>
              </div>

            </div>
          </div>
        )}

        {/* 5. ARSIP CLOUD */}
        {activeTab === 'history' && (
          <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FolderArchive size={20} style={{ color: '#dc2626' }} /> Arsip Laporan Cloud (Multi-Device)
            </h2>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>Semua laporan dari seluruh perangkat tersimpan secara real-time di server cloud.</p>

            {/* Filter Periode (Dropdown Rapi) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', position: 'relative' }}>
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <button
                  type="button"
                  onClick={() => {
                    setTempFilterMode(historyFilterMode);
                    setTempStartDate(historyFilterStartDate);
                    setTempEndDate(historyFilterEndDate);
                    setTempFilterMonth(historyFilterMonth);
                    setTempFilterYear(historyFilterYear);
                    setShowPeriodDropdown(prev => !prev);
                  }}
                  style={{
                    backgroundColor: '#0f172a',
                    color: '#ffffff',
                    border: showPeriodDropdown ? '1.5px solid #f97316' : '1px solid #475569',
                    padding: '10px 16px',
                    borderRadius: '12px',
                    fontSize: '13px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    minWidth: '230px',
                    justifyContent: 'space-between',
                    boxShadow: showPeriodDropdown ? '0 0 0 3px rgba(249, 115, 22, 0.2)' : 'none'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Calendar size={16} style={{ color: '#f97316' }} />
                    {historyFilterMode === 'all' ? 'Pilih periode' : getActivePeriodLabel()}
                  </span>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>{showPeriodDropdown ? '▲' : '▼'}</span>
                </button>

                {showPeriodDropdown && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      left: 0,
                      zIndex: 50,
                      width: '300px',
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '16px',
                      padding: '16px',
                      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px'
                    }}
                  >
                    <label style={{ fontSize: '12px', fontWeight: 900, color: '#f8fafc' }}>Periode</label>

                    <select
                      value={tempFilterMode}
                      onChange={(e) => setTempFilterMode(e.target.value)}
                      style={{
                        width: '100%',
                        backgroundColor: '#0f172a',
                        color: '#ffffff',
                        border: '1.5px solid #f97316',
                        borderRadius: '10px',
                        padding: '10px 12px',
                        fontSize: '13px',
                        fontWeight: 'bold',
                        outline: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="all">Semua periode</option>
                      <option value="yesterday">Kemarin</option>
                      <option value="today">Hari ini</option>
                      <option value="weekly">Minggu-an</option>
                      <option value="monthly">Bulan-an</option>
                      <option value="yearly">Tahun-an</option>
                      <option value="custom">Kustom</option>
                    </select>

                    {tempFilterMode === 'monthly' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>Pilih Bulan:</span>
                        <input
                          type="month"
                          value={tempFilterMonth}
                          onChange={(e) => setTempFilterMonth(e.target.value)}
                          style={{ width: '100%', backgroundColor: '#0f172a', color: '#fff', border: '1px solid #475569', borderRadius: '10px', padding: '8px 10px', fontSize: '12px', outline: 'none' }}
                        />
                      </div>
                    )}

                    {tempFilterMode === 'yearly' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>Pilih Tahun:</span>
                        <input
                          type="number"
                          min="2020"
                          max="2099"
                          value={tempFilterYear}
                          onChange={(e) => setTempFilterYear(e.target.value)}
                          style={{ width: '100%', backgroundColor: '#0f172a', color: '#fff', border: '1px solid #475569', borderRadius: '10px', padding: '8px 10px', fontSize: '12px', outline: 'none' }}
                        />
                      </div>
                    )}

                    {tempFilterMode === 'custom' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div>
                          <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Dari Tanggal:</span>
                          <input
                            type="date"
                            value={tempStartDate}
                            onChange={(e) => setTempStartDate(e.target.value)}
                            style={{ width: '100%', backgroundColor: '#0f172a', color: '#fff', border: '1px solid #475569', borderRadius: '10px', padding: '8px 10px', fontSize: '12px', outline: 'none' }}
                          />
                        </div>
                        <div>
                          <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Sampai Tanggal:</span>
                          <input
                            type="date"
                            value={tempEndDate}
                            onChange={(e) => setTempEndDate(e.target.value)}
                            style={{ width: '100%', backgroundColor: '#0f172a', color: '#fff', border: '1px solid #475569', borderRadius: '10px', padding: '8px 10px', fontSize: '12px', outline: 'none' }}
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setHistoryFilterMode(tempFilterMode);
                        setHistoryFilterStartDate(tempStartDate);
                        setHistoryFilterEndDate(tempEndDate);
                        setHistoryFilterMonth(tempFilterMonth);
                        setHistoryFilterYear(tempFilterYear);
                        setShowPeriodDropdown(false);
                      }}
                      style={{
                        width: '100%',
                        backgroundColor: '#ea580c',
                        color: '#ffffff',
                        border: 'none',
                        padding: '11px',
                        borderRadius: '12px',
                        fontSize: '13px',
                        fontWeight: 900,
                        cursor: 'pointer',
                        marginTop: '4px',
                        boxShadow: '0 4px 12px rgba(234, 88, 12, 0.35)'
                      }}
                    >
                      Terapkan Filter
                    </button>
                  </div>
                )}
              </div>

              {isAdminLoggedIn && displayedHistoryReports.length > 0 && historyFilterMode !== 'all' && (
                <button
                  type="button"
                  onClick={handleDeleteFilteredReports}
                  style={{ backgroundColor: 'rgba(220, 38, 38, 0.2)', color: '#fca5a5', border: '1px solid rgba(248, 113, 113, 0.45)', padding: '9px 14px', borderRadius: '12px', fontSize: '12px', fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Trash2 size={14} /> Hapus Semua di {getActivePeriodLabel()} ({displayedHistoryReports.length})
                </button>
              )}
            </div>

            {/* Sub Tabs FOH / BOH untuk Arsip */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderBottom: '1px solid #334155', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setHistoryTab('foh')}
                  style={{ backgroundColor: historyTab === 'foh' ? '#dc2626' : '#0f172a', color: historyTab === 'foh' ? '#fff' : '#cbd5e1', border: '1px solid #334155', padding: '8px 16px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Building2 size={14} /> FOH Reports ({fohHistoryReports.length})
                </button>
                <button
                  onClick={() => setHistoryTab('boh')}
                  style={{ backgroundColor: historyTab === 'boh' ? '#dc2626' : '#0f172a', color: historyTab === 'boh' ? '#fff' : '#cbd5e1', border: '1px solid #334155', padding: '8px 16px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <UtensilsCrossed size={14} /> BOH Reports ({bohHistoryReports.length})
                </button>
              </div>

              {/* Toolbar Pilih Banyak & Hapus Massal Laporan (Khusus Admin) */}
              {isAdminLoggedIn && displayedHistoryReports.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#0f172a', border: '1px solid #334155', padding: '7px 12px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold', color: '#cbd5e1', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={displayedHistoryReports.length > 0 && displayedHistoryReports.every(r => selectedReportIds.includes(r.firestore_id))}
                      onChange={toggleSelectAllDisplayedReports}
                    />
                    Pilih Semua ({displayedHistoryReports.length})
                  </label>
                  {selectedReportIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleBulkDeleteReports}
                      style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '10px', fontSize: '11px', fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 12px rgba(220,38,38,0.3)' }}
                    >
                      <Trash2 size={14} /> Hapus Terpilih ({selectedReportIds.length})
                    </button>
                  )}
                </div>
              )}
            </div>

            {displayedHistoryReports.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b', fontSize: '12px', fontStyle: 'italic', backgroundColor: '#0f172a', borderRadius: '14px', border: '1px dashed #334155' }}>
                Tidak ada laporan {historyTab === 'foh' ? 'FOH (Lobi & Bar)' : 'BOH (Kitchen)'} pada filter ini.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {displayedHistoryReports.map((rep, idx) => {
                  const isChecked = selectedReportIds.includes(rep.firestore_id);
                  return (
                    <div key={rep.firestore_id || idx} style={{ backgroundColor: isChecked ? 'rgba(220, 38, 38, 0.12)' : '#0f172a', border: isChecked ? '1px solid #f87171' : '1px solid #334155', padding: '16px 20px', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', transition: 'all 0.15s' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1 }}>
                        {isAdminLoggedIn && (
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectReport(rep.firestore_id)}
                            style={{ marginTop: '4px', width: '16px', height: '16px', cursor: 'pointer', accentColor: '#dc2626' }}
                            title="Pilih laporan ini"
                          />
                        )}
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '11px', fontWeight: 900, color: '#fca5a5', backgroundColor: 'rgba(220, 38, 38, 0.2)', padding: '3px 10px', borderRadius: '10px', border: '1px solid rgba(220, 38, 38, 0.3)' }}>
                              {rep.formTitle}
                            </span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{rep.headers?.tanggal || rep.dateStr} • {rep.timestamp_readable}</span>
                            {rep.isPendingSync ? (
                              <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#fbbf24', backgroundColor: 'rgba(245, 158, 11, 0.15)', padding: '2px 8px', borderRadius: '8px' }}>⏳ Menunggu Sinyal Sync</span>
                            ) : (
                              <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#34d399', backgroundColor: 'rgba(16, 185, 129, 0.15)', padding: '2px 8px', borderRadius: '8px' }}>☁️ Tersinkron</span>
                            )}
                          </div>
                          <p style={{ fontSize: '12px', color: '#cbd5e1', margin: 0 }}>
                            Petugas: <strong style={{ color: '#ffffff' }}>{rep.headers?.diisiOleh}</strong> | Pemeriksa: <strong style={{ color: '#ffffff' }}>{rep.headers?.diperiksaOleh}</strong>
                          </p>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <button 
                          onClick={() => setSelectedReport(rep)}
                          style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                        >
                          Lihat Detail
                        </button>

                        {isAdminLoggedIn && (
                          <button 
                            onClick={() => handleDeleteReportFromCloud(rep.firestore_id)}
                            style={{ backgroundColor: 'rgba(248, 113, 113, 0.2)', color: '#fca5a5', border: '1px solid rgba(248, 113, 113, 0.3)', padding: '8px 10px', borderRadius: '10px', cursor: 'pointer' }}
                            title="Hapus dari database cloud"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 6. PANEL ADMIN EDITOR SOP & BRANDING */}
        {activeTab === 'admin_panel' && isAdminLoggedIn && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '20px', borderRadius: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={20} style={{ color: '#34d399' }} /> Panel Editor Master Pertanyaan SOP
                </h2>
                <p style={{ fontSize: '12px', color: '#94a3b8', margin: '4px 0 0 0' }}>Edit logo perusahaan, background, PIN, atau pertanyaan SOP.</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <select
                  value={selectedRestoreDate}
                  onChange={(e) => setSelectedRestoreDate(e.target.value)}
                  style={{ backgroundColor: '#0f172a', color: '#fbbf24', border: '1px solid #f59e0b', padding: '10px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', outline: 'none', cursor: 'pointer' }}
                  title="Pilih tanggal laporan arsip"
                >
                  <option value="">Semua Tanggal (Terbaru)</option>
                  {availableArchiveDates.map(d => (
                    <option key={d} value={d}>Tgl: {d}</option>
                  ))}
                </select>
                <button
                  onClick={handleRestoreQuestionsFromHistory}
                  style={{ backgroundColor: '#f59e0b', color: '#0f172a', border: 'none', padding: '10px 16px', borderRadius: '12px', fontSize: '12px', fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 12px rgba(245,158,11,0.3)' }}
                  title="Tarik kembali teks pertanyaan dari laporan pada tanggal terpilih"
                >
                  <RefreshCw size={16} /> Pulihkan dari Arsip
                </button>
                <button
                  onClick={() => {
                    updateCloudMasterConfig(questions, formCategories);
                    showToast("Seluruh daftar pertanyaan dikunci & disimpan ke Cloud!");
                  }}
                  style={{ backgroundColor: '#10b981', color: '#064e3b', border: 'none', padding: '10px 16px', borderRadius: '12px', fontSize: '12px', fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}
                >
                  <Cloud size={16} /> Simpan & Kunci ke Cloud
                </button>
              </div>
            </div>

            {/* PENGATURAN LOGO & BACKGROUND PERUSAHAAN */}
            <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '20px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #334155', paddingBottom: '12px' }}>
                <ImageIcon size={18} style={{ color: '#fbbf24' }} />
                <div>
                  <h3 style={{ fontSize: '14px', fontWeight: 900, color: '#ffffff', margin: 0 }}>Kustomisasi Logo & Background Perusahaan</h3>
                  <p style={{ fontSize: '11px', color: '#94a3b8', margin: '2px 0 0 0' }}>Perubahan otomatis tersinkron ke seluruh perangkat staf secara real-time.</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                <div style={{ backgroundColor: '#0f172a', border: '1px solid #334155', padding: '16px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '54px', height: '54px', borderRadius: '12px', backgroundColor: '#ffffff', border: '1px solid #475569', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: '4px', flexShrink: 0 }}>
                      {companyLogo ? (
                        <img src={companyLogo} alt="Preview Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      ) : (
                        <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', textAlign: 'center' }}>Default</span>
                      )}
                    </div>
                    <div>
                      <strong style={{ fontSize: '13px', color: '#ffffff', display: 'block' }}>Logo Header Utama</strong>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>Tampil di pojok kiri atas aplikasi.</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <label style={{ flex: 1, textAlign: 'center', backgroundColor: '#334155', color: '#ffffff', border: '1px solid #475569', padding: '8px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                      📁 Upload Logo
                      <input type="file" accept="image/*" onChange={(e) => handleBrandingUpload('logo', e)} style={{ display: 'none' }} />
                    </label>
                    {companyLogo && (
                      <button
                        type="button"
                        onClick={() => handleResetBranding('logo')}
                        style={{ backgroundColor: 'rgba(248, 113, 113, 0.15)', color: '#fca5a5', border: '1px solid rgba(248, 113, 113, 0.3)', padding: '8px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ backgroundColor: '#0f172a', border: '1px solid #334155', padding: '16px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '54px', height: '54px', borderRadius: '12px', backgroundColor: '#1e293b', border: '1px solid #475569', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                      {companyBackground ? (
                        <img src={companyBackground} alt="Preview BG" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', textAlign: 'center' }}>Kosong</span>
                      )}
                    </div>
                    <div>
                      <strong style={{ fontSize: '13px', color: '#ffffff', display: 'block' }}>Background / Watermark Logo</strong>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>Tampil transparan di latar belakang & banner.</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <label style={{ flex: 1, textAlign: 'center', backgroundColor: '#334155', color: '#ffffff', border: '1px solid #475569', padding: '8px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                      🖼️ Upload Background
                      <input type="file" accept="image/*" onChange={(e) => handleBrandingUpload('bg', e)} style={{ display: 'none' }} />
                    </label>
                    {companyBackground && (
                      <button
                        type="button"
                        onClick={() => handleResetBranding('bg')}
                        style={{ backgroundColor: 'rgba(248, 113, 113, 0.15)', color: '#fca5a5', border: '1px solid rgba(248, 113, 113, 0.3)', padding: '8px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* PENGATURAN PIN ADMIN */}
            <form onSubmit={handleUpdateAdminPin} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '16px 20px', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Key size={18} style={{ color: '#fbbf24' }} />
                <div>
                  <strong style={{ fontSize: '13px', color: '#ffffff', display: 'block' }}>Keamanan PIN Admin (Saat ini: {currentMasterPin})</strong>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>Ganti PIN akses editor SOP agar hanya manajemen yang dapat mengubah soal.</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="PIN Baru (min 4 karakter)"
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value)}
                  style={{ backgroundColor: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '10px', padding: '8px 12px', fontSize: '12px', outline: 'none' }}
                />
                <button
                  type="submit"
                  style={{ backgroundColor: '#334155', color: '#fbbf24', border: '1px solid #475569', padding: '8px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  Ubah PIN
                </button>
              </div>
            </form>

            {/* EDITOR LENGKAP PERTANYAAN & KATEGORI */}
            <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', borderBottom: '1px solid #334155', paddingBottom: '16px' }}>
                {[
                  { id: 'opening_lobi', label: 'Opening FOH (Lobi & Bar)' },
                  { id: 'closing_lobi', label: 'Closing FOH (Lobi & Bar)' },
                  { id: 'opening_kitchen', label: 'Opening BOH (Kitchen)' },
                  { id: 'closing_kitchen', label: 'Closing BOH (Kitchen)' }
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => {
                      setSelectedEditorTab(f.id);
                      setEditingQuestionId(null);
                      setSelectedQuestionIds([]);
                      setNewQText('');
                      const cats = formCategories[f.id] || ['General'];
                      setNewQCategory(cats[0]);
                    }}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      border: '1px solid #334155',
                      backgroundColor: selectedEditorTab === f.id ? '#dc2626' : '#0f172a',
                      color: selectedEditorTab === f.id ? '#fff' : '#cbd5e1'
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSaveQuestion} style={{ backgroundColor: '#0f172a', padding: '18px', borderRadius: '16px', border: '1px solid #334155', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 'bold', color: '#fbbf24' }}>
                  {editingQuestionId ? '✏️ Edit Pertanyaan SOP' : '➕ Tambah Pertanyaan Baru'}
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                  <input
                    type="text"
                    placeholder="Tulis teks pertanyaan SOP..."
                    value={newQText}
                    onChange={(e) => setNewQText(e.target.value)}
                    style={{ backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff', borderRadius: '10px', padding: '10px 14px', fontSize: '12px', outline: 'none' }}
                  />
                  <select
                    value={newQCategory}
                    onChange={(e) => setNewQCategory(e.target.value)}
                    style={{ backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff', borderRadius: '10px', padding: '10px 14px', fontSize: '12px', outline: 'none' }}
                  >
                    {(formCategories[selectedEditorTab] || ['General']).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    placeholder="Atau buat kategori area baru (misal: Gudang)..."
                    value={newCategoryInput}
                    onChange={(e) => setNewCategoryInput(e.target.value)}
                    style={{ flex: 1, minWidth: '180px', backgroundColor: '#1e293b', border: '1px solid #334155', color: '#cbd5e1', borderRadius: '10px', padding: '8px 12px', fontSize: '11px', outline: 'none' }}
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    style={{ backgroundColor: '#334155', color: '#fbbf24', border: '1px solid #475569', padding: '8px 14px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    + Tambah Kategori
                  </button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#cbd5e1', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={newQRequirePhoto}
                      onChange={(e) => setNewQRequirePhoto(e.target.checked)}
                    />
                    Wajib melampirkan bukti foto kamera/galeri
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {editingQuestionId && (
                      <button
                        type="button"
                        onClick={() => { setEditingQuestionId(null); setNewQText(''); setNewQRequirePhoto(false); }}
                        style={{ backgroundColor: '#334155', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                      >
                        Batal
                      </button>
                    )}
                    <button
                      type="submit"
                      style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      {editingQuestionId ? 'Update Pertanyaan' : 'Simpan Pertanyaan'}
                    </button>
                  </div>
                </div>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '4px' }}>
                  <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 'bold', color: '#cbd5e1' }}>
                    Daftar Pertanyaan Aktif ({(questions[selectedEditorTab] || []).length} Item):
                  </h4>

                  {(questions[selectedEditorTab] || []).length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#0f172a', border: '1px solid #334155', padding: '6px 12px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold', color: '#cbd5e1', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={(questions[selectedEditorTab] || []).length > 0 && selectedQuestionIds.length === (questions[selectedEditorTab] || []).length}
                          onChange={toggleSelectAllQuestions}
                        />
                        Pilih Semua ({(questions[selectedEditorTab] || []).length})
                      </label>

                      {selectedQuestionIds.length > 0 && (
                        <button
                          type="button"
                          onClick={handleBulkDeleteQuestions}
                          style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '10px', fontSize: '11px', fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 12px rgba(220,38,38,0.3)' }}
                        >
                          <Trash2 size={14} /> Hapus Terpilih ({selectedQuestionIds.length})
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {(questions[selectedEditorTab] || []).map((q, idx) => {
                  const isQSelected = selectedQuestionIds.includes(q.id);
                  return (
                    <div key={q.id} style={{ backgroundColor: isQSelected ? 'rgba(220, 38, 38, 0.12)' : '#0f172a', padding: '12px 16px', borderRadius: '12px', border: isQSelected ? '1px solid #f87171' : '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', transition: 'all 0.15s' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1 }}>
                        <input
                          type="checkbox"
                          checked={isQSelected}
                          onChange={() => toggleSelectQuestion(q.id)}
                          style={{ marginTop: '4px', width: '16px', height: '16px', cursor: 'pointer', accentColor: '#dc2626' }}
                          title="Pilih pertanyaan ini"
                        />
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#fbbf24', backgroundColor: 'rgba(251, 191, 36, 0.1)', padding: '2px 8px', borderRadius: '6px', marginRight: '8px' }}>
                            {q.category}
                          </span>
                          {q.requirePhoto && (
                            <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#f87171', backgroundColor: 'rgba(220, 38, 38, 0.15)', padding: '2px 8px', borderRadius: '6px', marginRight: '8px' }}>
                              Wajib Foto
                            </span>
                          )}
                          <p style={{ margin: '6px 0 0 0', fontSize: '13px', fontWeight: 'bold', color: '#ffffff' }}>
                            {idx + 1}. {q.text}
                          </p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button onClick={() => handleMoveQuestion(idx, 'up')} style={{ backgroundColor: '#1e293b', color: '#cbd5e1', border: '1px solid #334155', padding: '6px', borderRadius: '8px', cursor: 'pointer' }} title="Geser Atas"><ArrowUp size={14} /></button>
                        <button onClick={() => handleMoveQuestion(idx, 'down')} style={{ backgroundColor: '#1e293b', color: '#cbd5e1', border: '1px solid #334155', padding: '6px', borderRadius: '8px', cursor: 'pointer' }} title="Geser Bawah"><ArrowDown size={14} /></button>
                        <button
                          onClick={() => {
                            setEditingQuestionId(q.id);
                            setNewQText(q.text);
                            setNewQCategory(q.category);
                            setNewQRequirePhoto(q.requirePhoto);
                          }}
                          style={{ backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.3)', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          style={{ backgroundColor: 'rgba(248, 113, 113, 0.15)', color: '#f87171', border: '1px solid rgba(248, 113, 113, 0.3)', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}
                          title="Hapus"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        )}

      </main>

      {/* MODAL DETAIL LAPORAN */}
      {selectedReport && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, backgroundColor: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '24px', maxWidth: '650px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '16px' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', backgroundColor: 'rgba(220, 38, 38, 0.2)', color: '#f87171', padding: '4px 12px', borderRadius: '20px', border: '1px solid rgba(220, 38, 38, 0.3)' }}>{selectedReport.formTitle}</span>
                <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: '8px 0 0 0' }}>Detail Laporan SOP</h3>
              </div>
              <button onClick={() => setSelectedReport(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '6px' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', fontSize: '12px', backgroundColor: '#0f172a', padding: '16px', borderRadius: '16px', border: '1px solid #334155' }}>
              <div><strong style={{ color: '#94a3b8', display: 'block', marginBottom: '2px' }}>Tanggal:</strong> {selectedReport.headers?.tanggal}</div>
              <div><strong style={{ color: '#94a3b8', display: 'block', marginBottom: '2px' }}>Waktu Input:</strong> {selectedReport.timestamp_readable}</div>
              <div><strong style={{ color: '#94a3b8', display: 'block', marginBottom: '2px' }}>Petugas:</strong> {selectedReport.headers?.diisiOleh}</div>
              <div><strong style={{ color: '#94a3b8', display: 'block', marginBottom: '2px' }}>Pemeriksa:</strong> {selectedReport.headers?.diperiksaOleh}</div>
            </div>

            {selectedReport.attendance?.isSubmitted && (
              <div style={{ fontSize: '12px', backgroundColor: 'rgba(120, 53, 15, 0.3)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(245, 158, 11, 0.3)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <strong style={{ color: '#fbbf24', display: 'block' }}>Kehadiran Karyawan (FOH):</strong>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', color: '#cbd5e1' }}>
                  <div>• Hadir: <strong style={{ color: '#fff' }}>{selectedReport.attendance.hadirCount} Orang</strong></div>
                  <div>• Sakit: <strong style={{ color: '#fff' }}>{selectedReport.attendance.sakitList?.filter(Boolean).length || 0} Orang</strong></div>
                  <div>• Izin: <strong style={{ color: '#fff' }}>{selectedReport.attendance.izinList?.filter(Boolean).length || 0} Orang</strong></div>
                  <div>• Alpha: <strong style={{ color: '#fff' }}>{selectedReport.attendance.alphaList?.filter(Boolean).length || 0} Orang</strong></div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <strong style={{ fontSize: '13px', color: '#ffffff', borderBottom: '1px solid #334155', paddingBottom: '8px' }}>
                Hasil Pemeriksaan Checklist ({Object.keys(selectedReport.checklistData || {}).length} Item):
              </strong>
              
              {Object.entries(selectedReport.checklistData || {}).length === 0 ? (
                <p style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic' }}>Tidak ada rincian item checklist pada laporan ini.</p>
              ) : (
                Object.entries(selectedReport.checklistData || {}).map(([qId, ans], idx) => {
                  const masterList = questions[selectedReport.formType] || [];
                  const foundMaster = masterList.find(m => m.id === qId);
                  const displayQuestionText = ans.questionText || (foundMaster ? foundMaster.text : `Pertanyaan #${idx + 1}`);
                  const displayCategory = ans.category || (foundMaster ? foundMaster.category : 'General');

                  return (
                    <div key={qId} style={{ backgroundColor: '#0f172a', padding: '14px', borderRadius: '14px', border: '1px solid #334155', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#fbbf24', backgroundColor: 'rgba(251, 191, 36, 0.1)', padding: '2px 8px', borderRadius: '6px', marginRight: '6px' }}>
                            {displayCategory}
                          </span>
                          <span style={{ color: '#f8fafc', fontWeight: 'bold', lineHeight: '1.5' }}>
                            {idx + 1}. {displayQuestionText}
                          </span>
                        </div>
                        <span style={{
                          padding: '4px 10px',
                          borderRadius: '8px',
                          fontSize: '11px',
                          fontWeight: 900,
                          whiteSpace: 'nowrap',
                          backgroundColor: ans.status === 'OK' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(220, 38, 38, 0.2)',
                          color: ans.status === 'OK' ? '#34d399' : '#f87171',
                          border: ans.status === 'OK' ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(220, 38, 38, 0.3)'
                        }}>
                          {ans.status === 'OK' ? '✓ OK' : '✕ TIDAK'}
                        </span>
                      </div>

                      {ans.note && (
                        <div style={{ backgroundColor: 'rgba(127, 29, 29, 0.25)', border: '1px solid rgba(248, 113, 113, 0.3)', padding: '8px 12px', borderRadius: '10px', color: '#fca5a5', fontSize: '11px' }}>
                          <strong>Catatan Kendala:</strong> {ans.note}
                        </div>
                      )}

                      {ans.photo && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                          <img 
                            src={ans.photo} 
                            alt="Bukti Foto" 
                            onClick={() => setPreviewImage(ans.photo)}
                            style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #475569', cursor: 'pointer' }}
                            title="Klik untuk memperbesar foto"
                          />
                          <button
                            type="button"
                            onClick={() => setPreviewImage(ans.photo)}
                            style={{ backgroundColor: '#1e293b', color: '#38bdf8', border: '1px solid #334155', padding: '6px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                          >
                            🔍 Perbesar Foto Bukti
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div>
              <button 
                type="button"
                onClick={() => setSelectedReport(null)}
                style={{ width: '100%', backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '14px', borderRadius: '14px', fontWeight: 900, fontSize: '13px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220,38,38,0.3)' }}
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PREVIEW FOTO BESAR */}
      {previewImage && (
        <div 
          onClick={() => setPreviewImage(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 1100, backgroundColor: 'rgba(0, 0, 0, 0.9)', backdropFilter: 'blur(8px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
        >
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '85vh', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }} onClick={(e) => e.stopPropagation()}>
            <img 
              src={previewImage} 
              alt="Preview Bukti Foto" 
              style={{ maxWidth: '100%', maxHeight: '75vh', borderRadius: '16px', border: '2px solid #475569', boxShadow: '0 20px 50px rgba(0,0,0,0.8)', objectFit: 'contain' }} 
            />
            <button
              onClick={() => setPreviewImage(null)}
              style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '12px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(220,38,38,0.4)' }}
            >
              <X size={16} /> Tutup Preview
            </button>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI KUSTOM */}
      {confirmDialog && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1200, backgroundColor: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '24px', maxWidth: '360px', width: '100%', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.7)' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 900, color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} style={{ color: '#fbbf24' }} /> Konfirmasi Tindakan
            </h3>
            <p style={{ fontSize: '13px', color: '#cbd5e1', margin: 0, lineHeight: '1.5' }}>{confirmDialog.message}</p>
            <div style={{ display: 'flex', gap: '10px', paddingTop: '4px' }}>
              <button 
                type="button"
                onClick={() => setConfirmDialog(null)}
                style={{ flex: 1, backgroundColor: '#334155', color: '#cbd5e1', border: '1px solid #475569', padding: '12px', borderRadius: '14px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
              >
                Batal
              </button>
              <button 
                type="button"
                onClick={confirmDialog.onConfirm}
                style={{ flex: 1, backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '12px', borderRadius: '14px', fontWeight: 900, fontSize: '12px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220,38,38,0.3)' }}
              >
                Ya, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PIN LOGIN ADMIN */}
      {showPinModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, backgroundColor: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <form onSubmit={handleVerifyAdminPin} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '24px', maxWidth: '340px', width: '100%', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.7)' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 900, color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Lock size={18} style={{ color: '#dc2626' }} /> Masukkan PIN Admin
            </h3>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>Masukkan PIN Admin untuk mengakses Panel Editor SOP & Penghapusan Arsip.</p>
            <input 
              type="password"
              placeholder="PIN (Default: 1234)"
              value={adminPinInput}
              onChange={(e) => setAdminPinInput(e.target.value)}
              style={{ width: '100%', backgroundColor: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '14px', padding: '12px', fontSize: '14px', fontWeight: 'bold', textAlign: 'center', letterSpacing: '4px', outline: 'none' }}
              autoFocus
            />
            <div style={{ display: 'flex', gap: '10px', paddingTop: '4px' }}>
              <button 
                type="button"
                onClick={() => setShowPinModal(false)}
                style={{ flex: 1, backgroundColor: '#334155', color: '#cbd5e1', border: '1px solid #475569', padding: '12px', borderRadius: '14px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
              >
                Batal
              </button>
              <button 
                type="submit"
                style={{ flex: 1, backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '12px', borderRadius: '14px', fontWeight: 900, fontSize: '12px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220,38,38,0.3)' }}
              >
                Masuk
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
