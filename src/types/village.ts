export type AppMode = 'kiosk' | 'mobile' | 'admin';

export type KioskStep = 'nik' | 'select-service' | 'confirm' | 'success' | 'pickup-online';

export type AdminTab = 'antrean' | 'riwayat' | 'penduduk' | 'templat' | 'perangkat';

export type RequestSource = 'Anjungan' | 'Online HP';

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export type PrintJobStatus = 'PRINTED' | 'PRINTING' | 'FAILED' | 'HOLD';

export type PrintMode = 'auto' | 'hold';

export interface Resident {
  nik: string; // 16 digits without spaces
  name: string;
  gender: 'L' | 'P';
  address: string;
  dusun: string;
  rtRw: string;
  birthPlaceDate: string;
  occupation: string;
}

export interface LetterServiceOption {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  purposes: string[];
  codePrefix: string;
}

export interface LetterRequest {
  id: string;
  code: string; // e.g. K-012, W-005
  docNo: string; // e.g. 470/012/DS/2026
  source: RequestSource;
  status: RequestStatus;
  printMode: PrintMode;
  submittedAt: string;
  relativeTime: string;
  approvedAt?: string;
  printedAt?: string;
  residentName: string;
  nik: string;
  address: string;
  letterType: string;
  purpose: string;
  notes?: string;
  attachmentUrl: string;
  attachmentLabel: string;
  rejectionReason?: string;
}

export interface PrintJob {
  id: string;
  code: string;
  source: RequestSource;
  docNo: string;
  residentName: string;
  nik: string;
  address: string;
  letterType: string;
  purpose: string;
  approvedAt: string;
  status: PrintJobStatus;
  statusDetail?: string;
  attachmentUrl?: string;
}

export interface LetterTemplate {
  id: string;
  letterType: string;
  codePrefix: string;
  bodyParagraph: string;
  closingParagraph: string;
  signerTitle: string;
  signerName: string;
}

export interface ActivePrintBanner {
  code: string;
  state: 'printing' | 'done';
  message: string;
}

export interface DeviceLog {
  id: string;
  time: string;
  event: string;
  level: 'info' | 'success' | 'error';
}
