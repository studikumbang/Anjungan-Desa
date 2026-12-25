import { useEffect, useState } from 'react';
import {
  ASSETS,
  LETTER_SERVICES,
  formatNik,
  getGreeting,
} from '../../data/villageData';
import {
  ActivePrintBanner,
  KioskStep,
  LetterRequest,
  PrintJob,
  Resident,
} from '../../types/village';
import { OnScreenKeyboardModal } from '../OnScreenKeyboardModal';

interface KioskPortalProps {
  activeBanner: ActivePrintBanner;
  residents: Resident[];
  findOrCreateResidentByNik: (nik: string) => Resident;
  onSubmitRequest: (payload: {
    resident: Resident;
    letterType: string;
    purpose: string;
    notes?: string;
  }) => LetterRequest;
  onReleaseHoldPrint: (code: string) => PrintJob | LetterRequest | null;
  onOpenAdmin?: () => void;
}

export function KioskPortal({
  activeBanner,
  residents,
  findOrCreateResidentByNik,
  onSubmitRequest,
  onReleaseHoldPrint,
}: KioskPortalProps) {
  const [step, setStep] = useState<KioskStep>('nik');
  const [nikDigits, setNikDigits] = useState('3401051208600001');
  const [nikError, setNikError] = useState<string | null>(null);
  const [helpCalled, setHelpCalled] = useState(false);

  const [currentResident, setCurrentResident] = useState<Resident>(residents[0]);
  const [selectedServiceTitle, setSelectedServiceTitle] = useState('Surat Keterangan Usaha');
  const [selectedPurpose, setSelectedPurpose] = useState('Persyaratan Bank / Kredit');
  const [notes, setNotes] = useState('');
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const [submittedRequest, setSubmittedRequest] = useState<LetterRequest | null>(null);
  const [countdown, setCountdown] = useState(8);
  const [countdownPaused, setCountdownPaused] = useState(false);

  // Pickup Online flow state
  const [pickupCode, setPickupCode] = useState('W-005');
  const [pickupMessage, setPickupMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const selectedService =
    LETTER_SERVICES.find((s) => s.title === selectedServiceTitle) || LETTER_SERVICES[1];

  // Physical keyboard support on NIK screen
  useEffect(() => {
    if (step !== 'nik') return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[0-9]$/.test(e.key)) {
        setNikDigits((prev) => (prev.length < 16 ? prev + e.key : prev));
        setNikError(null);
      } else if (e.key === 'Backspace') {
        setNikDigits((prev) => prev.slice(0, -1));
        setNikError(null);
      } else if (e.key === 'Enter') {
        handleNikSubmit();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  // Auto-reset countdown on success screen
  useEffect(() => {
    if (step !== 'success' || countdownPaused) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setStep('nik');
          setNotes('');
          setHelpCalled(false);
          return 8;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, countdownPaused]);

  const handleNikSubmit = () => {
    if (nikDigits.length < 16) {
      setNikError(
        `Nomor NIK belum lengkap (kurang ${16 - nikDigits.length} angka). Silakan lengkapi dulu.`
      );
      return;
    }
    const resident = findOrCreateResidentByNik(nikDigits);
    setCurrentResident(resident);
    setNikError(null);
    setStep('select-service');
  };

  const handleSelectService = (serviceTitle: string) => {
    if (serviceTitle === 'Ambil Surat Online') {
      setPickupMessage(null);
      setStep('pickup-online');
      return;
    }
    setSelectedServiceTitle(serviceTitle);
    const svc = LETTER_SERVICES.find((s) => s.title === serviceTitle);
    if (svc && svc.purposes.length > 0) {
      setSelectedPurpose(svc.purposes[0]);
    }
    setStep('confirm');
  };

  const handleConfirmSubmit = () => {
    const finalPurpose =
      selectedPurpose.includes('Ketik Sendiri') && notes.trim()
        ? notes.trim()
        : selectedPurpose.includes('Ketik Sendiri')
          ? 'Keperluan Umum Warga'
          : notes.trim()
            ? `${selectedPurpose} (${notes.trim()})`
            : selectedPurpose;

    const req = onSubmitRequest({
      resident: currentResident,
      letterType: selectedServiceTitle,
      purpose: finalPurpose,
      notes: notes.trim() || undefined,
    });
    setSubmittedRequest(req);
    setCountdown(8);
    setCountdownPaused(false);
    setStep('success');
  };

  const handleLogout = () => {
    setStep('nik');
    setNikError(null);
    setNotes('');
    setHelpCalled(false);
  };

  const handlePickupSubmit = () => {
    const found = onReleaseHoldPrint(pickupCode);
    if (!found) {
      setPickupMessage({
        type: 'error',
        text: `Kode antrean "${pickupCode.toUpperCase()}" tidak ditemukan. Pastikan kode dari HP benar (contoh: W-005).`,
      });
      return;
    }
    setPickupMessage({
      type: 'success',
      text: `Surat ${found.code} (${found.residentName} — ${found.letterType}) sedang dikirim ke Printer Anjungan. Silakan ambil kertas Anda.`,
    });
  };

  const bannerDoneText =
    activeBanner.state === 'done'
      ? activeBanner.message
      : `Antrean ${activeBanner.code} Sedang Diproses`;

  // =============================================
  // SCREEN 1: INPUT NIK
  // =============================================
  if (step === 'nik') {
    return (
      <div className="min-h-screen w-full max-w-[1920px] mx-auto flex flex-col justify-between bg-surface pb-20">
        {/* Top Bar */}
        <header className="min-h-[80px] w-full px-6 lg:px-12 py-3 bg-surface-card border-b-2 border-outline-variant flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 lg:gap-6">
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-[18px] bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm"
                aria-hidden="true"
              >
                <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 36 36" fill="none">
                  <path
                    d="M18 4L5 14V31H14V22H22V31H31V14L18 4Z"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M18 10V15M15.5 12.5H20.5"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <span className="text-[20px] sm:text-[24px] font-bold text-on-surface tracking-tight">
                Anjungan Layanan Mandiri Desa
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-container text-on-primary-container border border-primary">
              <span className="w-3 h-3 rounded-full bg-primary shrink-0" aria-hidden="true" />
              <span className="text-[15px] sm:text-[17px] font-semibold">Mode Lokal Aktif</span>
            </div>
          </div>

          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-warning text-on-warning border-2 border-warning-border shadow-sm shrink-0"
          >
            <span className="material-symbols-outlined material-fill text-[26px] shrink-0">
              {activeBanner.state === 'done' ? 'check_circle' : 'print'}
            </span>
            <span className="text-[15px] sm:text-[18px] font-semibold tabular-nums">
              {activeBanner.message}
            </span>
          </div>
        </header>

        {/* Main 2-Column Layout (45% / 55%) */}
        <main className="flex-1 w-full px-6 lg:px-12 py-8 grid grid-cols-1 lg:grid-cols-[45fr_55fr] gap-8 lg:gap-12 items-center">
          {/* Left Column */}
          <section className="flex flex-col justify-between gap-6 h-full max-h-[820px]">
            <div className="flex flex-col gap-3">
              <h1 className="text-[36px] sm:text-[48px] xl:text-[52px] font-extrabold text-on-surface leading-[1.15] tracking-[-0.5px] text-balance">
                Selamat Datang, Bapak/Ibu
              </h1>
              <p className="text-[18px] sm:text-[22px] font-medium text-surface-muted leading-relaxed max-w-prose">
                Silakan masukkan Nomor NIK Anda di samping untuk mulai membuat surat.
              </p>
            </div>

            <div className="flex-1 flex items-center justify-center min-h-[240px] max-h-[390px] rounded-[28px] overflow-hidden bg-surface border border-outline-variant">
              <img
                src={ASSETS.elderlyKtp}
                alt="Ilustrasi ramah seorang warga lanjut usia tersenyum memegang KTP"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain max-h-[380px]"
              />
            </div>

            <button
              type="button"
              onClick={() => setHelpCalled((prev) => !prev)}
              className={`w-full text-left flex items-center gap-5 border-2 rounded-[24px] p-5 sm:p-6 transition-all duration-150 shadow-sm cursor-pointer focus-visible:outline-4 focus-visible:outline-on-surface ${
                helpCalled
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-primary-container text-on-primary-container border-primary hover:bg-primary hover:text-on-primary'
              }`}
            >
              <span
                className={`flex items-center justify-center w-[64px] h-[64px] sm:w-[72px] sm:h-[72px] rounded-[20px] shrink-0 ${
                  helpCalled ? 'bg-white/20 text-white' : 'bg-primary text-on-primary'
                }`}
              >
                <span className="material-symbols-outlined material-fill text-[36px] sm:text-[40px]">
                  notifications_active
                </span>
              </span>
              <div className="flex flex-col gap-1">
                <span className="text-[20px] sm:text-[24px] font-bold leading-snug">
                  {helpCalled
                    ? 'Petugas desa sedang dipanggil...'
                    : 'Butuh bantuan? Tekan tombol panggil petugas'}
                </span>
                <span className="text-[15px] sm:text-[18px] font-semibold opacity-90">
                  {helpCalled
                    ? 'Mohon tunggu sebentar, petugas akan segera datang membantu Anda.'
                    : 'Petugas desa siap membantu Anda di meja layanan'}
                </span>
              </div>
            </button>
          </section>

          {/* Right Column: NIK Input + Giant Keypad */}
          <section
            aria-label="Formulir Input Nomor NIK"
            className="w-full bg-surface-card text-on-surface-card rounded-[28px] p-6 sm:p-8 border-2 border-outline-variant shadow-[0_12px_32px_rgba(30,41,59,0.08)] flex flex-col gap-5 sm:gap-6"
          >
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="nik-input"
                  className="text-[18px] sm:text-[20px] font-bold text-on-surface-card"
                >
                  Nomor Induk Kependudukan (NIK)
                </label>
                <span
                  className={`text-[16px] sm:text-[18px] font-semibold tabular-nums ${
                    nikDigits.length === 16 ? 'text-primary' : 'text-surface-muted'
                  }`}
                >
                  {nikDigits.length} / 16 digit
                </span>
              </div>
              <input
                id="nik-input"
                type="text"
                inputMode="numeric"
                readOnly
                value={nikDigits ? formatNik(nikDigits) : ''}
                placeholder="3401 0000 0000 0000"
                className={`w-full px-5 py-4 min-h-[78px] sm:min-h-[84px] rounded-[20px] bg-surface-container-low text-on-surface border-2 text-[26px] sm:text-[34px] font-extrabold tracking-[2px] tabular-nums text-center focus:outline-none focus:ring-4 focus:ring-primary-container ${
                  nikError ? 'border-danger' : 'border-primary'
                }`}
              />
              <span
                className={`text-[15px] sm:text-[18px] font-semibold ${
                  nikError ? 'text-danger' : 'text-surface-muted'
                }`}
              >
                {nikError
                  ? nikError
                  : nikDigits.length === 16
                    ? '16 angka sudah lengkap. Tekan tombol hijau Lanjut di bawah.'
                    : `Masukkan ${16 - nikDigits.length} angka lagi sesuai KTP Anda.`}
              </span>
            </div>

            {/* Keypad 0-9 + Hapus */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4" role="group" aria-label="Papan Tombol Angka NIK">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => {
                    if (nikDigits.length < 16) {
                      setNikDigits((prev) => prev + digit);
                      setNikError(null);
                    }
                  }}
                  className="min-h-[76px] sm:min-h-[90px] rounded-[20px] bg-surface-container-low text-on-surface border-2 border-outline-variant hover:bg-primary-container hover:border-primary active:scale-[0.97] transition-all duration-100 shadow-sm cursor-pointer flex items-center justify-center"
                >
                  <span className="text-[32px] sm:text-[36px] font-extrabold tabular-nums">
                    {digit}
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  setNikDigits((prev) => prev.slice(0, -1));
                  setNikError(null);
                }}
                className="col-span-2 min-h-[76px] sm:min-h-[90px] px-6 rounded-[20px] bg-danger text-on-danger hover:opacity-90 active:scale-[0.98] transition-all duration-100 shadow-sm cursor-pointer flex items-center justify-center gap-3 focus-visible:outline-4 focus-visible:outline-on-surface"
              >
                <span className="material-symbols-outlined text-[32px]">backspace</span>
                <span className="text-[22px] sm:text-[24px] font-bold">Hapus</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleNikSubmit}
              className="w-full min-h-[78px] sm:min-h-[86px] px-8 rounded-[20px] bg-primary text-on-primary hover:bg-primary-hover active:scale-[0.99] transition-all duration-100 shadow-md cursor-pointer flex items-center justify-center gap-3 focus-visible:outline-4 focus-visible:outline-on-surface"
            >
              <span className="text-[26px] sm:text-[30px] font-bold">Lanjut</span>
              <span className="material-symbols-outlined text-[34px]">arrow_forward</span>
            </button>
          </section>
        </main>
      </div>
    );
  }

  // =============================================
  // SCREEN 2: PILIH JENIS SURAT
  // =============================================
  if (step === 'select-service') {
    return (
      <div className="min-h-screen w-full max-w-[1920px] mx-auto flex flex-col justify-between bg-surface pb-20">
        <div className="w-full flex flex-col">
          <header className="w-full px-6 lg:px-12 py-4 bg-surface-card border-b-2 border-outline-variant flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="w-12 sm:w-14 h-4 rounded-full bg-primary" />
                <span className="w-12 sm:w-14 h-4 rounded-full bg-surface-container border border-outline-variant" />
                <span className="w-12 sm:w-14 h-4 rounded-full bg-surface-container border border-outline-variant" />
              </div>
              <span className="text-[20px] sm:text-[24px] font-bold text-primary">
                Langkah 1 dari 3: Pilih Surat
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-primary-container text-on-primary-container border border-primary">
                <span className="material-symbols-outlined material-fill text-[26px]">person</span>
                <span className="text-[17px] sm:text-[20px] font-bold">
                  {getGreeting(currentResident)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2.5 min-h-[58px] px-7 rounded-[20px] bg-danger-warm text-on-danger-warm hover:opacity-90 active:scale-[0.98] transition-all duration-100 shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-[26px]">logout</span>
                <span className="text-[20px] sm:text-[22px] font-bold">Keluar</span>
              </button>
            </div>
          </header>

          <div
            role="status"
            aria-live="polite"
            className="w-full px-6 lg:px-12 py-3 bg-warning text-on-warning border-b-2 border-warning-border flex items-center justify-center gap-3"
          >
            <span className="material-symbols-outlined material-fill text-[26px]">
              check_circle
            </span>
            <span className="text-[17px] sm:text-[18px] font-semibold tabular-nums">
              {bannerDoneText}
            </span>
          </div>
        </div>

        <main className="flex-1 w-full px-6 lg:px-12 py-8 flex flex-col justify-center gap-8">
          <h1 className="text-[30px] sm:text-[38px] font-extrabold text-on-surface text-balance">
            Surat apa yang ingin Bapak/Ibu buat hari ini?
          </h1>

          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
            role="list"
            aria-label="Daftar Layanan Surat Desa"
          >
            {LETTER_SERVICES.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => handleSelectService(service.title)}
                className="h-full min-h-[190px] lg:min-h-[218px] text-left bg-surface-card text-on-surface-card rounded-[28px] p-7 border-2 border-outline-variant hover:border-primary hover:bg-primary-container active:scale-[0.99] transition-all duration-100 shadow-[0_8px_24px_rgba(30,41,59,0.06)] flex items-center gap-6 cursor-pointer focus-visible:outline-4 focus-visible:outline-primary"
              >
                <span className="w-20 h-20 rounded-[22px] bg-primary-container text-primary border border-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined material-fill text-[46px]">
                    {service.icon}
                  </span>
                </span>
                <div className="flex flex-col gap-1.5">
                  <h2 className="text-[22px] sm:text-[26px] font-bold text-on-surface-card leading-snug">
                    {service.title}
                  </h2>
                  <p className="text-[17px] sm:text-[20px] font-medium text-surface-muted leading-snug">
                    {service.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </main>

        <footer className="w-full px-6 lg:px-12 py-6 bg-surface border-t-2 border-outline-variant flex items-center justify-start">
          <button
            type="button"
            onClick={() => setStep('nik')}
            className="inline-flex items-center justify-center gap-3 min-h-[72px] px-8 rounded-[20px] bg-surface-card text-on-surface border-2 border-outline hover:bg-surface-container-low active:scale-[0.98] transition-all duration-100 shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[30px]">arrow_back</span>
            <span className="text-[22px] sm:text-[24px] font-bold">Kembali</span>
          </button>
        </footer>
      </div>
    );
  }

  // =============================================
  // SCREEN 2B: AMBIL SURAT ONLINE (HOLD PRINT)
  // =============================================
  if (step === 'pickup-online') {
    return (
      <div className="min-h-screen w-full max-w-[1920px] mx-auto flex flex-col justify-between bg-surface pb-20">
        <header className="w-full px-6 lg:px-12 py-4 bg-surface-card border-b-2 border-outline-variant flex items-center justify-between gap-4">
          <span className="text-[22px] sm:text-[24px] font-bold text-primary">
            Ambil Surat Online (Hold Print)
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 min-h-[54px] px-6 rounded-[20px] bg-danger-warm text-on-danger-warm font-bold text-[18px] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[24px]">logout</span>
            <span>Keluar</span>
          </button>
        </header>

        <main className="flex-1 w-full px-6 lg:px-12 py-10 flex items-center justify-center">
          <div className="w-full max-w-[740px] bg-surface-card border-2 border-primary rounded-[28px] p-8 sm:p-10 shadow-xl flex flex-col gap-6 text-center">
            <div className="w-20 h-20 mx-auto rounded-full bg-primary-container text-primary border border-primary flex items-center justify-center">
              <span className="material-symbols-outlined material-fill text-[44px]">print</span>
            </div>
            <h1 className="text-[30px] sm:text-[36px] font-extrabold text-on-surface">
              Masukkan Kode Tiket dari HP Anda
            </h1>
            <p className="text-[18px] text-surface-muted">
              Surat yang diajukan dari rumah dengan mode Tahan Cetak akan langsung dicetak setelah kode dimasukkan.
            </p>
            <input
              type="text"
              value={pickupCode}
              onChange={(e) => {
                setPickupCode(e.target.value.toUpperCase());
                setPickupMessage(null);
              }}
              placeholder="Contoh: W-005"
              className="w-full min-h-[82px] px-6 rounded-[20px] bg-surface-container-low border-2 border-primary text-[34px] font-extrabold text-center tracking-[4px] tabular-nums uppercase text-on-surface focus:outline-none focus:ring-4 focus:ring-primary-container"
            />

            {pickupMessage && (
              <div
                className={`p-4 rounded-[18px] border-2 text-left text-[17px] font-semibold flex items-start gap-3 ${
                  pickupMessage.type === 'success'
                    ? 'bg-success-badge text-on-success-badge border-primary'
                    : 'bg-danger-container text-on-danger-container border-danger'
                }`}
              >
                <span className="material-symbols-outlined material-fill text-[26px] shrink-0">
                  {pickupMessage.type === 'success' ? 'check_circle' : 'error'}
                </span>
                <span>{pickupMessage.text}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handlePickupSubmit}
              className="w-full min-h-[78px] rounded-[20px] bg-primary text-on-primary hover:bg-primary-hover text-[24px] font-bold flex items-center justify-center gap-3 shadow-md cursor-pointer"
            >
              <span className="material-symbols-outlined material-fill text-[32px]">print</span>
              <span>Cetak Surat Sekarang</span>
            </button>
          </div>
        </main>

        <footer className="w-full px-6 lg:px-12 py-6 bg-surface border-t-2 border-outline-variant flex items-center justify-start">
          <button
            type="button"
            onClick={() => setStep('select-service')}
            className="inline-flex items-center gap-3 min-h-[72px] px-8 rounded-[20px] bg-surface-card text-on-surface border-2 border-outline hover:bg-surface-container-low font-bold text-[22px] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[30px]">arrow_back</span>
            <span>Kembali</span>
          </button>
        </footer>
      </div>
    );
  }

  // =============================================
  // SCREEN 3: CEK DATA & KEPERLUAN SURAT
  // =============================================
  if (step === 'confirm') {
    return (
      <div className="min-h-screen w-full max-w-[1920px] mx-auto flex flex-col justify-between bg-surface pb-20">
        <header className="w-full px-6 lg:px-12 py-4 bg-surface-card border-b-2 border-outline-variant flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="w-12 sm:w-14 h-4 rounded-full bg-primary opacity-45" />
              <span className="w-14 sm:w-16 h-5 rounded-full bg-primary ring-4 ring-primary-container" />
              <span className="w-12 sm:w-14 h-4 rounded-full bg-surface-container border border-outline-variant" />
            </div>
            <span className="text-[20px] sm:text-[24px] font-bold text-primary">
              Langkah 2 dari 3: Periksa Data Anda
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-primary-container text-on-primary-container border border-primary">
              <span className="material-symbols-outlined material-fill text-[26px]">person</span>
              <span className="text-[17px] sm:text-[20px] font-bold">
                {getGreeting(currentResident)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2.5 min-h-[58px] px-7 rounded-[20px] bg-danger-warm text-on-danger-warm hover:opacity-90 font-bold text-[20px] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[26px]">logout</span>
              <span>Keluar</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full px-6 lg:px-12 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Auto-filled KTP Data */}
          <section className="flex flex-col justify-between gap-6">
            <article className="flex-1 bg-surface-card rounded-[28px] p-7 sm:p-8 border-2 border-outline-variant shadow-[0_12px_32px_rgba(30,41,59,0.08)] flex flex-col gap-6">
              <div className="flex items-center gap-4 pb-4 border-b-2 border-outline-variant">
                <span className="w-14 h-14 rounded-[18px] bg-primary-container text-primary border border-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined material-fill text-[34px]">badge</span>
                </span>
                <h1 className="text-[24px] sm:text-[30px] font-bold text-on-surface-card">
                  Data Diri Anda (Otomatis dari KTP)
                </h1>
              </div>

              <dl className="flex flex-col gap-4">
                <div className="flex flex-col gap-1 p-4 rounded-[18px] bg-surface-container-low border border-outline-variant">
                  <dt className="text-[16px] sm:text-[18px] font-semibold text-surface-muted">
                    Nama Lengkap
                  </dt>
                  <dd className="text-[22px] sm:text-[24px] font-bold text-on-surface-card">
                    {currentResident.name}
                  </dd>
                </div>

                <div className="flex flex-col gap-1 p-4 rounded-[18px] bg-surface-container-low border border-outline-variant">
                  <dt className="text-[16px] sm:text-[18px] font-semibold text-surface-muted">
                    Nomor Induk Kependudukan (NIK)
                  </dt>
                  <dd className="text-[22px] sm:text-[24px] font-bold text-on-surface-card tabular-nums">
                    {formatNik(currentResident.nik)}
                  </dd>
                </div>

                <div className="flex flex-col gap-1 p-4 rounded-[18px] bg-surface-container-low border border-outline-variant">
                  <dt className="text-[16px] sm:text-[18px] font-semibold text-surface-muted">
                    Alamat
                  </dt>
                  <dd className="text-[22px] sm:text-[24px] font-bold text-on-surface-card">
                    {currentResident.address}
                  </dd>
                </div>

                <div className="flex flex-col gap-1 p-4 rounded-[18px] bg-primary-container border-2 border-primary">
                  <dt className="text-[16px] sm:text-[18px] font-semibold text-on-primary-container">
                    Jenis Surat yang Dipilih
                  </dt>
                  <dd className="text-[22px] sm:text-[24px] font-bold text-on-primary-container">
                    {selectedServiceTitle}
                  </dd>
                </div>
              </dl>
            </article>

            <div className="flex items-center gap-4 px-6 py-4 rounded-[22px] bg-surface-container-low border-2 border-outline-variant text-on-surface">
              <span className="material-symbols-outlined material-fill text-[30px] text-primary shrink-0">
                info
              </span>
              <p className="text-[18px] sm:text-[20px] font-medium">
                Jika ada data yang salah, silakan lapor ke petugas loket.
              </p>
            </div>
          </section>

          {/* Right Column: Purpose Quick Choices & Optional Notes */}
          <section className="bg-surface-card rounded-[28px] p-7 sm:p-8 border-2 border-outline-variant shadow-[0_12px_32px_rgba(30,41,59,0.08)] flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-5">
              <h2 className="text-[24px] sm:text-[30px] font-bold text-on-surface-card">
                Surat ini untuk keperluan apa?
              </h2>

              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                role="radiogroup"
                aria-label="Pilihan Keperluan Cepat"
              >
                {selectedService.purposes.map((purpose) => {
                  const active = selectedPurpose === purpose;
                  return (
                    <button
                      key={purpose}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setSelectedPurpose(purpose);
                        if (purpose.includes('Ketik Sendiri')) {
                          setKeyboardOpen(true);
                        }
                      }}
                      className={`min-h-[96px] sm:min-h-[104px] p-5 rounded-[22px] border-2 flex items-center justify-between gap-3 text-left shadow-sm cursor-pointer active:scale-[0.98] transition-all duration-100 ${
                        active
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-primary hover:bg-primary-container'
                      }`}
                    >
                      <span className="text-[19px] sm:text-[22px] font-bold leading-snug">
                        {purpose}
                      </span>
                      {active && (
                        <span className="material-symbols-outlined material-fill text-[32px] shrink-0">
                          check_circle
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-5 border-t-2 border-outline-variant">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="notes-input"
                  className="text-[18px] sm:text-[20px] font-bold text-on-surface-card"
                >
                  Catatan Tambahan (Opsional)
                </label>
                <span className="text-[15px] sm:text-[17px] font-semibold text-surface-muted">
                  Tidak wajib diisi
                </span>
              </div>

              <textarea
                id="notes-input"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Untuk pengajuan modal usaha warung sembako di BRI..."
                className="w-full px-5 py-4 rounded-[18px] bg-surface-container-low text-on-surface border-2 border-outline text-[18px] sm:text-[20px] font-medium placeholder:text-surface-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary-container resize-none"
              />

              <button
                type="button"
                onClick={() => setKeyboardOpen(true)}
                className="w-full min-h-[68px] px-6 rounded-[18px] bg-primary-container text-on-primary-container border-2 border-primary hover:bg-primary hover:text-on-primary active:scale-[0.99] transition-all duration-100 flex items-center justify-center gap-3 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[30px]">keyboard</span>
                <span className="text-[20px] sm:text-[22px] font-bold">Buka Papan Ketik</span>
              </button>
            </div>
          </section>
        </main>

        <footer className="w-full px-6 lg:px-12 py-6 bg-surface-card border-t-2 border-outline-variant flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setStep('select-service')}
            className="inline-flex items-center justify-center gap-3 min-h-[76px] px-8 rounded-[20px] bg-surface-container-low text-on-surface border-2 border-outline hover:bg-surface-container font-bold text-[24px] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[32px]">arrow_back</span>
            <span>Kembali</span>
          </button>

          <button
            type="button"
            onClick={handleConfirmSubmit}
            className="inline-flex items-center justify-center gap-3 min-h-[76px] px-8 sm:px-12 rounded-[20px] bg-primary text-on-primary hover:bg-primary-hover active:scale-[0.99] transition-all duration-100 shadow-md font-bold text-[22px] sm:text-[26px] cursor-pointer"
          >
            <span className="material-symbols-outlined material-fill text-[34px]">print</span>
            <span>Kirim ke Petugas untuk Dicetak</span>
          </button>
        </footer>

        <OnScreenKeyboardModal
          open={keyboardOpen}
          value={notes}
          onChange={setNotes}
          onClose={() => setKeyboardOpen(false)}
        />
      </div>
    );
  }

  // =============================================
  // SCREEN 4: PERMOHONAN BERHASIL DIKIRIM
  // =============================================
  const queueCode = submittedRequest?.code || 'K-012';
  return (
    <main className="min-h-screen w-full max-w-[1920px] mx-auto px-6 lg:px-12 py-10 pb-24 flex items-center justify-center bg-surface">
      <article className="w-full max-w-[1040px] bg-surface-card text-on-surface-card rounded-[28px] p-8 sm:p-12 border-2 border-primary shadow-[0_12px_32px_rgba(30,41,59,0.08)] flex flex-col items-center text-center gap-8">
        <div className="flex flex-col items-center gap-4">
          <div className="w-24 h-24 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md">
            <span className="material-symbols-outlined material-fill text-[56px]">check</span>
          </div>
          <h1 className="text-[32px] sm:text-[40px] font-extrabold text-on-surface-card text-balance">
            Permohonan Anda Sudah Masuk!
          </h1>
        </div>

        <div className="w-full max-w-[520px] px-8 py-6 rounded-[24px] bg-warning text-on-warning border-2 border-warning-border shadow-sm flex flex-col items-center gap-1">
          <span className="text-[20px] sm:text-[24px] font-bold text-on-warning">
            Nomor Antrean Anda
          </span>
          <span className="text-[64px] sm:text-[92px] font-extrabold leading-none tracking-[2px] text-on-warning tabular-nums py-2">
            {queueCode}
          </span>
        </div>

        <div className="w-full grid grid-cols-1 gap-4 text-left">
          <div className="flex items-center gap-5 p-5 sm:p-6 rounded-[22px] bg-surface-container-low border-2 border-outline-variant">
            <span className="w-16 h-16 rounded-[18px] bg-primary-container text-primary border border-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined material-fill text-[38px]">chair</span>
            </span>
            <p className="text-[20px] sm:text-[25px] font-bold text-on-surface leading-snug">
              Silakan Bapak/Ibu duduk menunggu sebentar. Petugas sedang memeriksa surat Anda.
            </p>
          </div>

          <div className="flex items-center gap-5 p-5 sm:p-6 rounded-[22px] bg-surface-container-low border-2 border-outline-variant">
            <span className="w-16 h-16 rounded-[18px] bg-primary-container text-primary border border-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined material-fill text-[38px]">print</span>
            </span>
            <p className="text-[20px] sm:text-[25px] font-bold text-on-surface leading-snug">
              Jika sudah disetujui, kertas surat akan keluar otomatis dari mesin ini.
            </p>
          </div>
        </div>

        <div className="w-full flex flex-col gap-4 pt-2">
          <div className="w-full flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4 text-left">
              <p className="text-[16px] sm:text-[18px] font-semibold text-surface-muted">
                {countdownPaused
                  ? 'Hitung mundur dijeda sementara.'
                  : `Layar otomatis kembali ke awal dalam ${countdown} detik agar warga berikutnya bisa mengantre`}
              </p>
              <button
                type="button"
                onClick={() => setCountdownPaused((p) => !p)}
                className="text-[14px] font-bold text-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {countdownPaused ? 'Lanjutkan' : 'Jeda'}
              </button>
            </div>
            <div
              className="w-full h-3 rounded-full bg-surface-container overflow-hidden border border-outline-variant"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={8}
              aria-valuenow={countdown}
            >
              <div
                className="h-full bg-primary rounded-full transition-all duration-700 ease-linear"
                style={{ width: `${(countdown / 8) * 100}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setStep('nik');
              setNotes('');
              setHelpCalled(false);
            }}
            className="w-full min-h-[78px] sm:min-h-[84px] px-8 rounded-[20px] bg-primary text-on-primary hover:bg-primary-hover active:scale-[0.99] transition-all duration-100 shadow-md cursor-pointer flex items-center justify-center gap-3"
          >
            <span className="material-symbols-outlined material-fill text-[32px]">home</span>
            <span className="text-[22px] sm:text-[28px] font-bold">
              Selesai — Kembali ke Halaman Awal
            </span>
          </button>
        </div>
      </article>
    </main>
  );
}
