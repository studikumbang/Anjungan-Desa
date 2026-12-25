import { ChangeEvent, useRef, useState } from 'react';
import { ASSETS } from '../../data/villageData';
import { LetterRequest, PrintJob, PrintMode } from '../../types/village';
import { QrCodeSvg } from '../QrCodeSvg';

interface MobilePortalProps {
  requests: LetterRequest[];
  printJobs: PrintJob[];
  activeTicketCode: string;
  onSubmitMobile: (payload: {
    letterType: string;
    purpose: string;
    printMode: PrintMode;
    attachmentUrl?: string;
    attachmentLabel?: string;
  }) => LetterRequest;
  onSelectTicketCode: (code: string) => void;
  onJumpToKiosk?: () => void;
}

const MOBILE_LETTER_OPTIONS = [
  'Surat Domisili',
  'Surat Keterangan Usaha',
  'Surat Tidak Mampu (SKTM)',
  'Pengantar KTP / KK',
  'Surat Pengantar Nikah',
];

export function MobilePortal({
  requests,
  printJobs,
  activeTicketCode,
  onSubmitMobile,
  onSelectTicketCode,
}: MobilePortalProps) {
  const [letterType, setLetterType] = useState('Surat Domisili');
  const [purpose, setPurpose] = useState('Pendaftaran BPJS Kesehatan Mandiri');
  const [printMode, setPrintMode] = useState<PrintMode>('hold');
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [attachmentUrl, setAttachmentUrl] = useState<string>(ASSETS.suratPengantarRt);
  const [submitBanner, setSubmitBanner] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachmentName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachmentUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!purpose.trim()) return;
    const req = onSubmitMobile({
      letterType,
      purpose: purpose.trim(),
      printMode,
      attachmentUrl,
      attachmentLabel: attachmentName || 'Foto Surat Pengantar RT',
    });
    onSelectTicketCode(req.code);
    setSubmitBanner(`Permohonan ${req.code} berhasil dikirim ke Admin Desa!`);
    window.setTimeout(() => setSubmitBanner(null), 4000);
  };

  // Resolve live ticket info from shared store
  const activeReq =
    requests.find((r) => r.code === activeTicketCode) ||
    requests.find((r) => r.source === 'Online HP') ||
    requests[0];
  const activeJob = printJobs.find((j) => j.code === activeReq?.code);

  const ticketCode = activeReq?.code || 'W-005';
  const ticketMode = activeReq?.printMode || 'hold';
  const isRejected = activeReq?.status === 'rejected';
  const isApproved = activeReq?.status === 'approved' || activeJob?.status === 'PRINTING' || activeJob?.status === 'PRINTED';
  const isPrinted = activeJob?.status === 'PRINTED';

  const statusBadge = isRejected
    ? {
        bg: 'bg-danger-container text-on-danger-container',
        icon: 'error',
        text: 'Ditolak — Cek Lampiran',
      }
    : isPrinted
      ? {
          bg: 'bg-success-badge text-on-success-badge',
          icon: 'check_circle',
          text: 'Selesai Dicetak di Anjungan',
        }
      : isApproved
        ? {
            bg: 'bg-success-badge text-on-success-badge',
            icon: 'check_circle',
            text:
              ticketMode === 'hold'
                ? 'Disetujui — Siap Dicetak'
                : 'Disetujui — Sedang Dicetak',
          }
        : {
            bg: 'bg-warning text-on-warning',
            icon: 'schedule',
            text: 'Menunggu Verifikasi Petugas',
          };

  return (
    <main className="min-h-screen w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-8 pb-24 flex flex-col items-center justify-center gap-6">
      <div className="w-full max-w-[860px] flex flex-wrap items-center justify-between gap-3 px-2">
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold text-on-surface">
            Layanan Surat Online Desa
          </h1>
          <p className="text-[14px] text-surface-muted">
            Simulasi tampilan warga dari HP — terhubung langsung dengan Dashboard Admin &amp; Anjungan.
          </p>
        </div>
        {requests.filter((r) => r.source === 'Online HP').length > 1 && (
          <div className="flex items-center gap-2">
            <label htmlFor="ticket-switch" className="text-[13px] font-semibold text-surface-muted">
              Lihat Tiket:
            </label>
            <select
              id="ticket-switch"
              value={ticketCode}
              onChange={(e) => onSelectTicketCode(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-surface-card border border-outline-variant text-[13px] font-bold text-on-surface tabular-nums"
            >
              {requests
                .filter((r) => r.source === 'Online HP')
                .map((r) => (
                  <option key={r.id} value={r.code}>
                    {r.code} — {r.letterType}
                  </option>
                ))}
            </select>
          </div>
        )}
      </div>

      {/* 2 Side-by-Side Phone Frames (390x844) */}
      <div className="flex flex-wrap items-start justify-center gap-8 lg:gap-12">
        {/* LEFT PHONE: Form Pengajuan Ringkas */}
        <section
          aria-label="Layar HP 1: Form Pengajuan Ringkas"
          className="w-[360px] sm:w-[390px] h-[790px] sm:h-[820px] bg-surface text-on-surface rounded-[28px] border-4 border-on-surface shadow-xl overflow-hidden flex flex-col justify-between shrink-0"
        >
          <header className="bg-primary text-on-primary px-4 py-4 flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setPurpose('')}
              aria-label="Reset formulir"
              className="w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center shrink-0 cursor-pointer hover:bg-white/25"
            >
              <span className="material-symbols-outlined text-[22px]">arrow_back</span>
            </button>
            <h2 className="text-[18px] font-bold text-white">Ajukan Surat dari Rumah</h2>
          </header>

          <div className="flex-1 px-4 py-4 flex flex-col gap-3.5 overflow-y-auto">
            {submitBanner && (
              <div className="px-3 py-2.5 rounded-xl bg-success-badge text-on-success-badge border border-primary text-[13px] font-bold flex items-center gap-2">
                <span className="material-symbols-outlined material-fill text-[18px]">
                  check_circle
                </span>
                <span>{submitBanner}</span>
              </div>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-on-surface">Jenis Surat</span>
              <select
                value={letterType}
                onChange={(e) => setLetterType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-surface-card border border-outline text-[15px] font-medium text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                {MOBILE_LETTER_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-on-surface">Keperluan Surat</span>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Contoh: Persyaratan sekolah atau bank"
                className="w-full px-3 py-2.5 rounded-lg bg-surface-card border border-outline text-[15px] font-medium text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </label>

            <div className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-on-surface">
                Lampiran Persyaratan
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full p-3 rounded-xl border-2 border-dashed border-primary bg-primary-container/60 text-on-primary-container flex items-center gap-3 cursor-pointer hover:bg-primary-container transition-colors"
              >
                <span className="w-11 h-11 rounded-lg bg-primary text-white flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined material-fill text-[24px]">
                    photo_camera
                  </span>
                </span>
                <span className="flex flex-col text-left min-w-0">
                  <span className="text-[15px] font-bold text-on-primary-container truncate">
                    {attachmentName ? `${attachmentName} (Terlampir)` : 'Foto Surat Pengantar RT'}
                  </span>
                  <span className="text-[12px] font-semibold text-primary">
                    {attachmentName
                      ? 'Foto berhasil dipilih • Ketuk untuk ganti'
                      : 'Ketuk untuk ambil foto atau pilih galeri'}
                  </span>
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-2 pt-1" role="radiogroup" aria-label="Mode Pencetakan Surat">
              <span className="text-[13px] font-semibold text-on-surface">Pilih Mode Cetak</span>

              <button
                type="button"
                role="radio"
                aria-checked={printMode === 'auto'}
                onClick={() => setPrintMode('auto')}
                className={`w-full p-3 rounded-xl text-left flex items-start gap-3 cursor-pointer transition-colors ${
                  printMode === 'auto'
                    ? 'bg-primary-container border-2 border-primary'
                    : 'bg-surface-card border border-outline-variant hover:border-primary'
                }`}
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    printMode === 'auto'
                      ? 'border-primary bg-primary'
                      : 'border-outline bg-white'
                  }`}
                >
                  {printMode === 'auto' && (
                    <span className="w-2 h-2 rounded-full bg-white" />
                  )}
                </span>
                <span className="flex flex-col">
                  <span
                    className={`text-[15px] font-bold ${
                      printMode === 'auto' ? 'text-on-primary-container' : 'text-on-surface'
                    }`}
                  >
                    Cetak Otomatis saat Disetujui
                  </span>
                  <span className="text-[13px] text-surface-muted">Siap diambil di loket</span>
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={printMode === 'hold'}
                onClick={() => setPrintMode('hold')}
                className={`w-full p-3 rounded-xl text-left flex items-start gap-3 cursor-pointer transition-colors ${
                  printMode === 'hold'
                    ? 'bg-primary-container border-2 border-primary'
                    : 'bg-surface-card border border-outline-variant hover:border-primary'
                }`}
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    printMode === 'hold'
                      ? 'border-primary bg-primary'
                      : 'border-outline bg-white'
                  }`}
                >
                  {printMode === 'hold' && (
                    <span className="w-2 h-2 rounded-full bg-white" />
                  )}
                </span>
                <span className="flex flex-col">
                  <span
                    className={`text-[15px] font-bold ${
                      printMode === 'hold' ? 'text-on-primary-container' : 'text-on-surface'
                    }`}
                  >
                    Tahan Cetak (Hold Print)
                  </span>
                  <span
                    className={`text-[13px] leading-snug ${
                      printMode === 'hold' ? 'text-on-primary-container' : 'text-surface-muted'
                    }`}
                  >
                    Cetak sendiri saat tiba di Mesin Anjungan agar kertas tidak tercecer
                  </span>
                </span>
              </button>
            </div>
          </div>

          <footer className="p-4 bg-surface-card border-t border-outline-variant shrink-0">
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full min-h-[52px] rounded-xl bg-primary text-white hover:bg-primary-hover active:scale-[0.99] text-[17px] font-bold shadow-sm cursor-pointer flex items-center justify-center gap-2 transition-all"
            >
              <span>Kirim Permohonan</span>
              <span className="material-symbols-outlined text-[20px]">send</span>
            </button>
          </footer>
        </section>

        {/* RIGHT PHONE: Tiket & Pelacakan Status Real-Time */}
        <section
          aria-label="Layar HP 2: Tiket dan Pelacakan Status Real-Time"
          className="w-[360px] sm:w-[390px] h-[790px] sm:h-[820px] bg-surface text-on-surface rounded-[28px] border-4 border-on-surface shadow-xl overflow-hidden flex flex-col justify-between shrink-0"
        >
          <header className="bg-primary text-on-primary px-4 py-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined material-fill text-[22px]">
                confirmation_number
              </span>
              <h2 className="text-[18px] font-bold text-white">Tiket Layanan Online</h2>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container text-[12px] font-semibold">
              {ticketMode === 'hold' ? 'Hold Print' : 'Auto Print'}
            </span>
          </header>

          <div className="flex-1 px-4 py-4 flex flex-col gap-4 overflow-y-auto">
            {/* Official Ticket Card */}
            <article className="bg-surface-card rounded-[20px] p-4 border-2 border-primary shadow-sm flex flex-col items-center text-center gap-3">
              <div className="flex flex-col items-center">
                <span className="text-[12px] font-semibold text-surface-muted">
                  Nomor Antrean Anda
                </span>
                <span className="text-[36px] font-extrabold text-on-surface tracking-[2px] tabular-nums leading-tight">
                  {ticketCode}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white border-2 border-outline-variant">
                <QrCodeSvg value={`${ticketCode}-${activeReq?.docNo || 'DESA'}`} className="w-32 h-32 text-on-surface" />
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-semibold ${statusBadge.bg}`}
              >
                <span className="material-symbols-outlined material-fill text-[18px]">
                  {statusBadge.icon}
                </span>
                <span>{statusBadge.text}</span>
              </span>
            </article>

            {/* Stepper Tracker */}
            <div className="bg-surface-card rounded-[20px] p-4 border border-outline-variant flex flex-col gap-3">
              <h3 className="text-[15px] font-bold text-on-surface">Status Permohonan</h3>

              <ol className="flex flex-col gap-3.5">
                <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined material-fill text-[24px] text-primary shrink-0">
                    check_circle
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[15px] font-bold text-on-surface">
                      Permohonan Terkirim
                    </span>
                    <span className="text-[12px] font-medium text-surface-muted tabular-nums">
                      {activeReq?.letterType || 'Surat Domisili'} &bull;{' '}
                      {activeReq?.submittedAt || '10:08 WIB'}
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  {isRejected ? (
                    <span className="material-symbols-outlined material-fill text-[24px] text-danger shrink-0">
                      cancel
                    </span>
                  ) : isApproved ? (
                    <span className="material-symbols-outlined material-fill text-[24px] text-primary shrink-0">
                      check_circle
                    </span>
                  ) : (
                    <span className="relative flex h-6 w-6 items-center justify-center shrink-0">
                      <span className="animate-ping absolute inline-flex h-5 w-5 rounded-full bg-warning-border opacity-50" />
                      <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-warning-border" />
                    </span>
                  )}
                  <div className="flex flex-col">
                    <span
                      className={`text-[15px] font-bold ${
                        isRejected
                          ? 'text-danger'
                          : isApproved
                            ? 'text-on-surface'
                            : 'text-on-warning'
                      }`}
                    >
                      {isRejected
                        ? 'Permohonan Ditolak'
                        : isApproved
                          ? 'Diverifikasi Petugas Desa'
                          : 'Sedang Diverifikasi Petugas'}
                    </span>
                    <span className="text-[12px] font-medium text-surface-muted tabular-nums">
                      {isRejected
                        ? activeReq?.rejectionReason || 'Perlu perbaikan berkas'
                        : isApproved
                          ? `Dokumen disetujui • ${activeReq?.approvedAt || '10:12 WIB'}`
                          : 'Admin sedang mengecek data & lampiran'}
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  {isPrinted ? (
                    <span className="material-symbols-outlined material-fill text-[24px] text-primary shrink-0">
                      check_circle
                    </span>
                  ) : isApproved ? (
                    <span className="relative flex h-6 w-6 items-center justify-center shrink-0">
                      <span className="animate-ping absolute inline-flex h-5 w-5 rounded-full bg-primary opacity-60" />
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-primary" />
                    </span>
                  ) : (
                    <span className="w-6 h-6 rounded-full border-2 border-outline-variant shrink-0" />
                  )}
                  <div className="flex flex-col">
                    <span
                      className={`text-[15px] font-bold ${
                        isPrinted || isApproved ? 'text-primary' : 'text-surface-muted'
                      }`}
                    >
                      {isPrinted
                        ? 'Surat Telah Dicetak'
                        : 'Siap Dicetak di Mesin Anjungan'}
                    </span>
                    <span className="text-[12px] font-medium text-surface-muted">
                      {isPrinted
                        ? 'Silakan ambil dokumen di baki printer'
                        : isApproved
                          ? 'Menunggu pemindaian QR Anda'
                          : 'Aktif setelah disetujui petugas'}
                    </span>
                  </div>
                </li>
              </ol>
            </div>

            {/* Bottom Instruction */}
            <div className="p-3.5 rounded-xl bg-primary-container text-on-primary-container border border-primary flex items-start gap-2.5">
              <span className="material-symbols-outlined material-fill text-[22px] text-primary shrink-0 mt-0.5">
                info
              </span>
              <p className="text-[13px] font-medium leading-snug">
                Tunjukkan QR ini atau masukkan kode{' '}
                <strong className="tabular-nums">{ticketCode}</strong> di Mesin Anjungan Balai Desa
                untuk mencetak surat Anda.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
