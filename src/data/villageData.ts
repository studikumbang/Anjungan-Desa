import {
  LetterRequest,
  LetterServiceOption,
  LetterTemplate,
  PrintJob,
  Resident,
  DeviceLog,
} from '../types/village';

export const ASSETS = {
  elderlyKtp: '/src/assets/images/elderly_ktp_illustration_1798168436468.jpg',
  lampiranWarung: '/src/assets/images/ktp_lampiran_slamet_1798168438279.jpg',
  suratPengantarRt: '/src/assets/images/surat_pengantar_rt_1798168437023.jpg',
};

export const INITIAL_RESIDENTS: Resident[] = [
  {
    nik: '3401051208600001',
    name: 'Slamet Widodo',
    gender: 'L',
    address: 'Dusun Krajan, RT 02 / RW 01',
    dusun: 'Krajan',
    rtRw: 'RT 02 / RW 01',
    birthPlaceDate: 'Kulon Progo, 12 Agustus 1960',
    occupation: 'Pedagang / Wiraswasta',
  },
  {
    nik: '3401054807750003',
    name: 'Siti Aminah',
    gender: 'P',
    address: 'Dusun Melati, RT 04 / RW 02',
    dusun: 'Melati',
    rtRw: 'RT 04 / RW 02',
    birthPlaceDate: 'Kulon Progo, 08 Juli 1975',
    occupation: 'Ibu Rumah Tangga',
  },
  {
    nik: '3401051104680002',
    name: 'Bambang Sutrisno',
    gender: 'L',
    address: 'Dusun Krajan, RT 01 / RW 01',
    dusun: 'Krajan',
    rtRw: 'RT 01 / RW 01',
    birthPlaceDate: 'Kulon Progo, 11 April 1968',
    occupation: 'Buruh Tani',
  },
  {
    nik: '3401055909920007',
    name: 'Rina Kusuma',
    gender: 'P',
    address: 'Dusun Mawar, RT 03 / RW 03',
    dusun: 'Mawar',
    rtRw: 'RT 03 / RW 03',
    birthPlaceDate: 'Yogyakarta, 19 September 1992',
    occupation: 'Karyawan Swasta',
  },
  {
    nik: '3401051703840005',
    name: 'Hendra Wijaya',
    gender: 'L',
    address: 'Dusun Melati, RT 02 / RW 02',
    dusun: 'Melati',
    rtRw: 'RT 02 / RW 02',
    birthPlaceDate: 'Kulon Progo, 17 Maret 1984',
    occupation: 'Peternak',
  },
  {
    nik: '3401052110790004',
    name: 'Ahmad Dahlan',
    gender: 'L',
    address: 'Dusun Mawar, RT 01 / RW 03',
    dusun: 'Mawar',
    rtRw: 'RT 01 / RW 03',
    birthPlaceDate: 'Kulon Progo, 21 Oktober 1979',
    occupation: 'Wiraswasta',
  },
];

export const LETTER_SERVICES: LetterServiceOption[] = [
  {
    id: 'domisili',
    title: 'Surat Domisili',
    subtitle: 'Keterangan tempat tinggal',
    icon: 'home',
    codePrefix: '470',
    purposes: [
      'Pendaftaran BPJS Kesehatan',
      'Persyaratan Sekolah / Kuliah',
      'Administrasi Bank / Kantor',
      'Keperluan Lainnya (Ketik Sendiri)',
    ],
  },
  {
    id: 'usaha',
    title: 'Surat Keterangan Usaha',
    subtitle: 'Untuk UMKM / Bank',
    icon: 'storefront',
    codePrefix: '470',
    purposes: [
      'Persyaratan Bank / Kredit',
      'Bantuan UMKM',
      'Administrasi Kantor',
      'Keperluan Lainnya (Ketik Sendiri)',
    ],
  },
  {
    id: 'sktm',
    title: 'Surat Tidak Mampu (SKTM)',
    subtitle: 'Untuk berobat / sekolah',
    icon: 'volunteer_activism',
    codePrefix: '401',
    purposes: [
      'Keringanan Biaya Rumah Sakit',
      'Beasiswa / Pendidikan Anak',
      'Bantuan Sosial Desa',
      'Keperluan Lainnya (Ketik Sendiri)',
    ],
  },
  {
    id: 'ktp-kk',
    title: 'Pengantar KTP / KK',
    subtitle: 'Urus berkas kependudukan',
    icon: 'badge',
    codePrefix: '474',
    purposes: [
      'Pembuatan e-KTP Baru',
      'Pembaruan Kartu Keluarga',
      'Penggantian KTP Hilang / Rusak',
      'Keperluan Lainnya (Ketik Sendiri)',
    ],
  },
  {
    id: 'nikah',
    title: 'Surat Pengantar Nikah',
    subtitle: 'Keperluan KUA / Catatan Sipil',
    icon: 'favorite',
    codePrefix: '474.2',
    purposes: [
      'Pendaftaran Nikah KUA',
      'Catatan Sipil',
      'Numpang Nikah Luar Desa',
      'Keperluan Lainnya (Ketik Sendiri)',
    ],
  },
  {
    id: 'ambil-online',
    title: 'Ambil Surat Online',
    subtitle: 'Masukkan kode dari HP',
    icon: 'print',
    codePrefix: 'ONLINE',
    purposes: [],
  },
];

export const INITIAL_REQUESTS: LetterRequest[] = [
  {
    id: 'req-k012',
    code: 'K-012',
    docNo: '470/012/DS/2026',
    source: 'Anjungan',
    status: 'pending',
    printMode: 'auto',
    submittedAt: '10:14 WIB',
    relativeTime: 'Baru saja',
    residentName: 'Slamet Widodo',
    nik: '3401051208600001',
    address: 'Dusun Krajan, RT 02 / RW 01',
    letterType: 'Surat Keterangan Usaha',
    purpose: 'Persyaratan Bank / Kredit (Warung Sembako)',
    notes: 'Untuk pengajuan modal usaha warung sembako di BRI.',
    attachmentUrl: ASSETS.lampiranWarung,
    attachmentLabel: 'Foto lampiran syarat usaha warga',
  },
  {
    id: 'req-w005',
    code: 'W-005',
    docNo: '470/013/DS/2026',
    source: 'Online HP',
    status: 'pending',
    printMode: 'hold',
    submittedAt: '10:08 WIB',
    relativeTime: '2 menit lalu',
    residentName: 'Siti Aminah',
    nik: '3401054807750003',
    address: 'Dusun Melati, RT 04 / RW 02',
    letterType: 'Surat Domisili',
    purpose: 'Pendaftaran BPJS Kesehatan Mandiri',
    notes: 'Tahan cetak untuk diambil siang nanti di Anjungan.',
    attachmentUrl: ASSETS.suratPengantarRt,
    attachmentLabel: 'Foto Surat Pengantar RT',
  },
  {
    id: 'req-k013',
    code: 'K-013',
    docNo: '470/014/DS/2026',
    source: 'Anjungan',
    status: 'pending',
    printMode: 'auto',
    submittedAt: '10:05 WIB',
    relativeTime: '5 menit lalu',
    residentName: 'Bambang Sutrisno',
    nik: '3401051104680002',
    address: 'Dusun Krajan, RT 01 / RW 01',
    letterType: 'Surat Tidak Mampu (SKTM)',
    purpose: 'Keringanan Biaya Rawat Inap RSUD',
    attachmentUrl: ASSETS.suratPengantarRt,
    attachmentLabel: 'Surat Pengantar RT 01',
  },
  {
    id: 'req-w004',
    code: 'W-004',
    docNo: '470/015/DS/2026',
    source: 'Online HP',
    status: 'pending',
    printMode: 'hold',
    submittedAt: '09:58 WIB',
    relativeTime: '9 menit lalu',
    residentName: 'Rina Kusuma',
    nik: '3401055909920007',
    address: 'Dusun Mawar, RT 03 / RW 03',
    letterType: 'Pengantar KTP / KK',
    purpose: 'Pembaruan Kartu Keluarga',
    attachmentUrl: ASSETS.suratPengantarRt,
    attachmentLabel: 'Lampiran KK lama',
  },
];

export const INITIAL_PRINT_JOBS: PrintJob[] = [
  {
    id: 'job-k012',
    code: 'K-012',
    source: 'Anjungan',
    docNo: '470/012/DS/2026',
    residentName: 'Slamet Widodo',
    nik: '3401051208600001',
    address: 'Dusun Krajan, RT 02 / RW 01',
    letterType: 'Surat Keterangan Usaha',
    purpose: 'Persyaratan Bank / Kredit (Warung Sembako)',
    approvedAt: '10:14 WIB',
    status: 'FAILED',
    statusDetail: 'FAILED — Kertas Habis',
    attachmentUrl: ASSETS.lampiranWarung,
  },
  {
    id: 'job-w005',
    code: 'W-005',
    source: 'Online HP',
    docNo: '470/011/DS/2026',
    residentName: 'Siti Aminah',
    nik: '3401054807750003',
    address: 'Dusun Melati, RT 04 / RW 02',
    letterType: 'Surat Domisili',
    purpose: 'Pendaftaran BPJS Kesehatan Mandiri',
    approvedAt: '10:12 WIB',
    status: 'PRINTING',
    statusDetail: 'PRINTING',
    attachmentUrl: ASSETS.suratPengantarRt,
  },
  {
    id: 'job-k011',
    code: 'K-011',
    source: 'Anjungan',
    docNo: '470/010/DS/2026',
    residentName: 'Hendra Wijaya',
    nik: '3401051703840005',
    address: 'Dusun Melati, RT 02 / RW 02',
    letterType: 'Surat Tidak Mampu (SKTM)',
    purpose: 'Beasiswa / Pendidikan Anak',
    approvedAt: '10:05 WIB',
    status: 'PRINTED',
    statusDetail: 'PRINTED',
  },
  {
    id: 'job-w004',
    code: 'W-004',
    source: 'Online HP',
    docNo: '470/009/DS/2026',
    residentName: 'Rina Kusuma',
    nik: '3401055909920007',
    address: 'Dusun Mawar, RT 03 / RW 03',
    letterType: 'Pengantar KTP / KK',
    purpose: 'Pembaruan Kartu Keluarga',
    approvedAt: '09:48 WIB',
    status: 'PRINTED',
    statusDetail: 'PRINTED',
  },
  {
    id: 'job-k010',
    code: 'K-010',
    source: 'Anjungan',
    docNo: '470/008/DS/2026',
    residentName: 'Ahmad Dahlan',
    nik: '3401052110790004',
    address: 'Dusun Mawar, RT 01 / RW 03',
    letterType: 'Surat Pengantar Nikah',
    purpose: 'Pendaftaran Nikah KUA',
    approvedAt: '09:30 WIB',
    status: 'PRINTED',
    statusDetail: 'PRINTED',
  },
];

export const INITIAL_TEMPLATES: LetterTemplate[] = [
  {
    id: 'tpl-usaha',
    letterType: 'Surat Keterangan Usaha',
    codePrefix: '470',
    bodyParagraph:
      'Berdasarkan data kependudukan dan pengamatan di lapangan, yang bersangkutan benar berdomisili di Desa Sukamaju dan memiliki usaha yang berjalan aktif.',
    closingParagraph:
      'Demikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.',
    signerTitle: 'Kepala Desa Sukamaju',
    signerName: 'H. Ahmad Fauzi',
  },
  {
    id: 'tpl-domisili',
    letterType: 'Surat Domisili',
    codePrefix: '470',
    bodyParagraph:
      'Bahwa nama tersebut di atas benar merupakan warga Desa Sukamaju yang berdomisili dan bertempat tinggal tetap pada alamat tersebut di atas.',
    closingParagraph:
      'Demikian surat keterangan domisili ini diberikan kepada yang bersangkutan untuk dipergunakan sebagaimana mestinya.',
    signerTitle: 'Kepala Desa Sukamaju',
    signerName: 'H. Ahmad Fauzi',
  },
  {
    id: 'tpl-sktm',
    letterType: 'Surat Tidak Mampu (SKTM)',
    codePrefix: '401',
    bodyParagraph:
      'Berdasarkan keterangan dari Ketua RT/RW setempat dan verifikasi data kesejahteraan desa, yang bersangkutan benar berasal dari keluarga kurang mampu dan memerlukan keringanan biaya.',
    closingParagraph:
      'Demikian surat keterangan ini diterbitkan agar dapat dipergunakan sebagai kelengkapan administrasi sebagaimana mestinya.',
    signerTitle: 'Kepala Desa Sukamaju',
    signerName: 'H. Ahmad Fauzi',
  },
  {
    id: 'tpl-ktp',
    letterType: 'Pengantar KTP / KK',
    codePrefix: '474',
    bodyParagraph:
      'Yang bersangkutan benar tercatat sebagai penduduk Desa Sukamaju dan mengajukan surat pengantar guna pengurusan dokumen kependudukan di Kantor Kecamatan / Disdukcapil.',
    closingParagraph:
      'Demikian surat pengantar ini dibuat dengan sebenar-benarnya untuk dipergunakan sebagaimana mestinya.',
    signerTitle: 'Kepala Desa Sukamaju',
    signerName: 'H. Ahmad Fauzi',
  },
  {
    id: 'tpl-nikah',
    letterType: 'Surat Pengantar Nikah',
    codePrefix: '474.2',
    bodyParagraph:
      'Berdasarkan data kependudukan yang tercatat di Pemerintah Desa Sukamaju, yang bersangkutan mengajukan surat pengantar pernikahan untuk keperluan administrasi KUA / Pencatatan Sipil.',
    closingParagraph:
      'Demikian surat pengantar ini dibuat agar pihak yang berkepentingan dapat memproses sesuai ketentuan yang berlaku.',
    signerTitle: 'Kepala Desa Sukamaju',
    signerName: 'H. Ahmad Fauzi',
  },
];

export const INITIAL_DEVICE_LOGS: DeviceLog[] = [
  {
    id: 'log-1',
    time: '10:14 WIB',
    event: 'Print job K-012 gagal: baki kertas A4 habis pada Epson L3210 Series.',
    level: 'error',
  },
  {
    id: 'log-2',
    time: '10:12 WIB',
    event: 'Print job W-005 mulai diproses melalui jaringan LAN lokal.',
    level: 'info',
  },
  {
    id: 'log-3',
    time: '10:05 WIB',
    event: 'Print job K-011 selesai dicetak tanpa kendala (1 halaman A4).',
    level: 'success',
  },
  {
    id: 'log-4',
    time: '09:48 WIB',
    event: 'Sinkronisasi Hybrid berhasil: Cloudflare Tunnel terhubung stabil.',
    level: 'success',
  },
];

export function formatNik(digits: string): string {
  return digits.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function getGreeting(resident?: Resident | null): string {
  if (!resident) return 'Halo, Bapak/Ibu';
  const title = resident.gender === 'P' ? 'Ibu' : 'Bapak';
  return `Halo, ${title} ${resident.name}`;
}

export function getCurrentWibTime(): string {
  try {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes} WIB`;
  } catch {
    return '10:20 WIB';
  }
}

export function getIndonesianToday(): string {
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  const now = new Date();
  return `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}
