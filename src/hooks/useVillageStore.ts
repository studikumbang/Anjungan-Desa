import { useCallback, useEffect, useState } from 'react';
import {
  ASSETS,
  INITIAL_DEVICE_LOGS,
  INITIAL_PRINT_JOBS,
  INITIAL_REQUESTS,
  INITIAL_RESIDENTS,
  INITIAL_TEMPLATES,
  LETTER_SERVICES,
  getCurrentWibTime,
} from '../data/villageData';
import {
  ActivePrintBanner,
  DeviceLog,
  LetterRequest,
  LetterTemplate,
  PrintJob,
  PrintMode,
  Resident,
} from '../types/village';

interface PersistedState {
  residents: Resident[];
  requests: LetterRequest[];
  printJobs: PrintJob[];
  templates: LetterTemplate[];
  logs: DeviceLog[];
  nextKioskNum: number;
  nextOnlineNum: number;
  nextDocSeq: number;
  printedTodayBase: number;
  activeBanner: ActivePrintBanner;
  activeMobileTicketCode: string;
  soundEnabled: boolean;
}

const STORAGE_KEY = 'e_anjungan_desa_state_v1';

const DEFAULT_STATE: PersistedState = {
  residents: INITIAL_RESIDENTS,
  requests: INITIAL_REQUESTS,
  printJobs: INITIAL_PRINT_JOBS,
  templates: INITIAL_TEMPLATES,
  logs: INITIAL_DEVICE_LOGS,
  nextKioskNum: 14,
  nextOnlineNum: 6,
  nextDocSeq: 16,
  printedTodayBase: 21, // + 3 initial PRINTED rows = 24 Tercetak matching Stitch design
  activeBanner: {
    code: 'K-011',
    state: 'printing',
    message: 'Sedang Dicetak: K-011 — Silakan Ambil di Printer',
  },
  activeMobileTicketCode: 'W-005',
  soundEnabled: true,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function playNotificationChime() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.setValueAtTime(880, now + 0.1);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  } catch {
    // Ignore audio errors if autoplay policy blocks it
  }
}

export function useVillageStore() {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const addLog = useCallback((event: string, level: DeviceLog['level'] = 'info') => {
    setState((prev) => ({
      ...prev,
      logs: [
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          time: getCurrentWibTime(),
          event,
          level,
        },
        ...prev.logs.slice(0, 29),
      ],
    }));
  }, []);

  const findOrCreateResidentByNik = useCallback(
    (rawNik: string): Resident => {
      const cleanNik = rawNik.replace(/\D/g, '').slice(0, 16);
      const found = state.residents.find((r) => r.nik === cleanNik);
      if (found) return found;
      return {
        nik: cleanNik,
        name: 'Warga Desa Sukamaju',
        gender: 'L',
        address: 'Dusun Krajan, RT 03 / RW 01',
        dusun: 'Krajan',
        rtRw: 'RT 03 / RW 01',
        birthPlaceDate: 'Kulon Progo, 01 Januari 1975',
        occupation: 'Wiraswasta',
      };
    },
    [state.residents]
  );

  const submitKioskRequest = useCallback(
    (payload: {
      resident: Resident;
      letterType: string;
      purpose: string;
      notes?: string;
    }): LetterRequest => {
      const seqNum = state.nextKioskNum;
      const docNum = state.nextDocSeq;
      const code = `K-${String(seqNum).padStart(3, '0')}`;
      const svc = LETTER_SERVICES.find((s) => s.title === payload.letterType);
      const prefix = svc?.codePrefix && svc.codePrefix !== 'ONLINE' ? svc.codePrefix : '470';
      const docNo = `${prefix}/${String(docNum).padStart(3, '0')}/DS/2026`;
      const newReq: LetterRequest = {
        id: `req-${Date.now()}`,
        code,
        docNo,
        source: 'Anjungan',
        status: 'pending',
        printMode: 'auto',
        submittedAt: getCurrentWibTime(),
        relativeTime: 'Baru saja',
        residentName: payload.resident.name,
        nik: payload.resident.nik,
        address: payload.resident.address,
        letterType: payload.letterType,
        purpose: payload.purpose,
        notes: payload.notes,
        attachmentUrl:
          payload.letterType === 'Surat Keterangan Usaha'
            ? ASSETS.lampiranWarung
            : ASSETS.suratPengantarRt,
        attachmentLabel:
          payload.letterType === 'Surat Keterangan Usaha'
            ? 'Foto lampiran syarat usaha warga'
            : 'Dokumen pendukung permohonan',
      };

      setState((prev) => {
        if (prev.soundEnabled) playNotificationChime();
        return {
          ...prev,
          requests: [newReq, ...prev.requests],
          nextKioskNum: prev.nextKioskNum + 1,
          nextDocSeq: prev.nextDocSeq + 1,
          logs: [
            {
              id: `log-${Date.now()}`,
              time: newReq.submittedAt,
              event: `Permohonan baru ${code} (${payload.resident.name}) masuk dari Anjungan Lobi.`,
              level: 'info',
            },
            ...prev.logs.slice(0, 29),
          ],
        };
      });

      return newReq;
    },
    [state.nextKioskNum, state.nextDocSeq]
  );

  const submitMobileRequest = useCallback(
    (payload: {
      letterType: string;
      purpose: string;
      printMode: PrintMode;
      attachmentUrl?: string;
      attachmentLabel?: string;
      residentName?: string;
      nik?: string;
      address?: string;
    }): LetterRequest => {
      const seqNum = state.nextOnlineNum;
      const docNum = state.nextDocSeq;
      const code = `W-${String(seqNum).padStart(3, '0')}`;
      const svc = LETTER_SERVICES.find((s) => s.title === payload.letterType);
      const prefix = svc?.codePrefix && svc.codePrefix !== 'ONLINE' ? svc.codePrefix : '470';
      const docNo = `${prefix}/${String(docNum).padStart(3, '0')}/DS/2026`;
      const newReq: LetterRequest = {
        id: `req-m-${Date.now()}`,
        code,
        docNo,
        source: 'Online HP',
        status: 'pending',
        printMode: payload.printMode,
        submittedAt: getCurrentWibTime(),
        relativeTime: 'Baru saja',
        residentName: payload.residentName || 'Siti Aminah',
        nik: payload.nik || '3401054807750003',
        address: payload.address || 'Dusun Melati, RT 04 / RW 02',
        letterType: payload.letterType,
        purpose: payload.purpose,
        attachmentUrl: payload.attachmentUrl || ASSETS.suratPengantarRt,
        attachmentLabel: payload.attachmentLabel || 'Foto Surat Pengantar RT',
      };

      setState((prev) => {
        if (prev.soundEnabled) playNotificationChime();
        return {
          ...prev,
          requests: [newReq, ...prev.requests],
          nextOnlineNum: prev.nextOnlineNum + 1,
          nextDocSeq: prev.nextDocSeq + 1,
          activeMobileTicketCode: code,
          logs: [
            {
              id: `log-${Date.now()}`,
              time: newReq.submittedAt,
              event: `Permohonan online ${code} (${newReq.residentName}) masuk dari HP (${payload.printMode === 'hold' ? 'Hold Print' : 'Cetak Otomatis'}).`,
              level: 'info',
            },
            ...prev.logs.slice(0, 29),
          ],
        };
      });

      return newReq;
    },
    [state.nextOnlineNum, state.nextDocSeq]
  );

  const approveRequest = useCallback(
    (
      requestId: string,
      options: { docNo: string; purpose: string; printNow: boolean }
    ) => {
      const nowTime = getCurrentWibTime();
      let approvedCode = '';
      setState((prev) => {
        const target = prev.requests.find((r) => r.id === requestId);
        if (!target) return prev;
        approvedCode = target.code;

        const updatedRequests = prev.requests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                docNo: options.docNo,
                purpose: options.purpose,
                status: 'approved' as const,
                approvedAt: nowTime,
                printedAt: options.printNow ? nowTime : r.printedAt,
              }
            : r
        );

        const jobId = `job-${target.code.toLowerCase()}-${Date.now()}`;
        const existingJobIdx = prev.printJobs.findIndex((j) => j.code === target.code);
        const newJob: PrintJob = {
          id: existingJobIdx >= 0 ? prev.printJobs[existingJobIdx].id : jobId,
          code: target.code,
          source: target.source,
          docNo: options.docNo,
          residentName: target.residentName,
          nik: target.nik,
          address: target.address,
          letterType: target.letterType,
          purpose: options.purpose,
          approvedAt: nowTime,
          status: options.printNow ? 'PRINTING' : 'HOLD',
          statusDetail: options.printNow ? 'PRINTING' : 'HOLD PRINT — Menunggu Warga',
          attachmentUrl: target.attachmentUrl,
        };

        const updatedJobs =
          existingJobIdx >= 0
            ? prev.printJobs.map((j, idx) => (idx === existingJobIdx ? newJob : j))
            : [newJob, ...prev.printJobs];

        return {
          ...prev,
          requests: updatedRequests,
          printJobs: updatedJobs,
          activeBanner: options.printNow
            ? {
                code: target.code,
                state: 'printing',
                message: `Sedang Dicetak: ${target.code} — Silakan Ambil di Printer`,
              }
            : prev.activeBanner,
          logs: [
            {
              id: `log-${Date.now()}`,
              time: nowTime,
              event: options.printNow
                ? `${target.code} disetujui & dikirim ke Print Agent Anjungan Lobi.`
                : `${target.code} disetujui tanpa cetak otomatis (Hold Print).`,
              level: 'success',
            },
            ...prev.logs.slice(0, 29),
          ],
        };
      });

      if (options.printNow && approvedCode) {
        const codeSnapshot = approvedCode;
        window.setTimeout(() => {
          setState((prev) => ({
            ...prev,
            printJobs: prev.printJobs.map((j) =>
              j.code === codeSnapshot && j.status === 'PRINTING'
                ? { ...j, status: 'PRINTED', statusDetail: 'PRINTED' }
                : j
            ),
            activeBanner:
              prev.activeBanner.code === codeSnapshot
                ? {
                    code: codeSnapshot,
                    state: 'done',
                    message: `Antrean ${codeSnapshot} Selesai Dicetak`,
                  }
                : prev.activeBanner,
          }));
        }, 3200);
      }
    },
    []
  );

  const rejectRequest = useCallback((requestId: string, reason?: string) => {
    const nowTime = getCurrentWibTime();
    setState((prev) => {
      const target = prev.requests.find((r) => r.id === requestId);
      if (!target) return prev;
      return {
        ...prev,
        requests: prev.requests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: 'rejected' as const,
                rejectionReason: reason || 'Berkas lampiran belum lengkap.',
              }
            : r
        ),
        logs: [
          {
            id: `log-${Date.now()}`,
            time: nowTime,
            event: `Permohonan ${target.code} (${target.residentName}) ditandai Ditolak.`,
            level: 'error',
          },
          ...prev.logs.slice(0, 29),
        ],
      };
    });
  }, []);

  const reprintJob = useCallback((jobId: string) => {
    const nowTime = getCurrentWibTime();
    let codeSnapshot = '';
    setState((prev) => {
      const target = prev.printJobs.find((j) => j.id === jobId);
      if (!target) return prev;
      codeSnapshot = target.code;
      return {
        ...prev,
        printJobs: prev.printJobs.map((j) =>
          j.id === jobId
            ? { ...j, status: 'PRINTING', statusDetail: 'PRINTING', approvedAt: nowTime }
            : j
        ),
        activeBanner: {
          code: target.code,
          state: 'printing',
          message: `Sedang Dicetak: ${target.code} — Silakan Ambil di Printer`,
        },
        logs: [
          {
            id: `log-${Date.now()}`,
            time: nowTime,
            event: `Cetak ulang dikirim untuk ${target.code} ke Epson L3210 Series.`,
            level: 'info',
          },
          ...prev.logs.slice(0, 29),
        ],
      };
    });

    if (codeSnapshot) {
      window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          printJobs: prev.printJobs.map((j) =>
            j.id === jobId ? { ...j, status: 'PRINTED', statusDetail: 'PRINTED' } : j
          ),
          activeBanner:
            prev.activeBanner.code === codeSnapshot
              ? {
                  code: codeSnapshot,
                  state: 'done',
                  message: `Antrean ${codeSnapshot} Selesai Dicetak`,
                }
              : prev.activeBanner,
        }));
      }, 2800);
    }
  }, []);

  const releaseHoldPrintByCode = useCallback((ticketCode: string): PrintJob | LetterRequest | null => {
    const cleanCode = ticketCode.trim().toUpperCase();
    const matchReq = state.requests.find((r) => r.code.toUpperCase() === cleanCode);
    const matchJob = state.printJobs.find((j) => j.code.toUpperCase() === cleanCode);
    if (!matchReq && !matchJob) return null;

    const nowTime = getCurrentWibTime();
    setState((prev) => {
      const updatedJobs = prev.printJobs.some((j) => j.code.toUpperCase() === cleanCode)
        ? prev.printJobs.map((j) =>
            j.code.toUpperCase() === cleanCode
              ? { ...j, status: 'PRINTING' as const, statusDetail: 'PRINTING', approvedAt: nowTime }
              : j
          )
        : matchReq
          ? [
              {
                id: `job-rel-${Date.now()}`,
                code: matchReq.code,
                source: matchReq.source,
                docNo: matchReq.docNo,
                residentName: matchReq.residentName,
                nik: matchReq.nik,
                address: matchReq.address,
                letterType: matchReq.letterType,
                purpose: matchReq.purpose,
                approvedAt: nowTime,
                status: 'PRINTING' as const,
                statusDetail: 'PRINTING',
                attachmentUrl: matchReq.attachmentUrl,
              },
              ...prev.printJobs,
            ]
          : prev.printJobs;

      return {
        ...prev,
        printJobs: updatedJobs,
        activeBanner: {
          code: cleanCode,
          state: 'printing',
          message: `Sedang Dicetak: ${cleanCode} — Silakan Ambil di Printer`,
        },
        logs: [
          {
            id: `log-${Date.now()}`,
            time: nowTime,
            event: `Warga mengambil surat online ${cleanCode} (Hold Print dirilis di Anjungan).`,
            level: 'success',
          },
          ...prev.logs.slice(0, 29),
        ],
      };
    });

    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        printJobs: prev.printJobs.map((j) =>
          j.code.toUpperCase() === cleanCode
            ? { ...j, status: 'PRINTED', statusDetail: 'PRINTED' }
            : j
        ),
        activeBanner: {
          code: cleanCode,
          state: 'done',
          message: `Antrean ${cleanCode} Selesai Dicetak`,
        },
      }));
    }, 3000);

    return matchJob || matchReq || null;
  }, [state.requests, state.printJobs]);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const addResident = useCallback((resident: Resident) => {
    setState((prev) => ({
      ...prev,
      residents: [resident, ...prev.residents.filter((r) => r.nik !== resident.nik)],
    }));
  }, []);

  const updateTemplate = useCallback((updated: LetterTemplate) => {
    setState((prev) => ({
      ...prev,
      templates: prev.templates.map((t) => (t.id === updated.id ? updated : t)),
    }));
  }, []);

  const setActiveMobileTicketCode = useCallback((code: string) => {
    setState((prev) => ({ ...prev, activeMobileTicketCode: code }));
  }, []);

  const triggerTestPrint = useCallback(() => {
    addLog('Halaman uji cetak dikirim ke Epson L3210 Series (Status: OK).', 'success');
  }, [addLog]);

  const resetDemoData = useCallback(() => {
    setState(DEFAULT_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const printedTodayCount =
    state.printedTodayBase + state.printJobs.filter((j) => j.status === 'PRINTED').length;
  const failedTodayCount = state.printJobs.filter((j) => j.status === 'FAILED').length;
  const pendingPrintCount = state.printJobs.filter((j) => j.status === 'PRINTING').length;
  const pendingRequestsCount = state.requests.filter((r) => r.status === 'pending').length;

  return {
    ...state,
    printedTodayCount,
    failedTodayCount,
    pendingPrintCount,
    pendingRequestsCount,
    findOrCreateResidentByNik,
    submitKioskRequest,
    submitMobileRequest,
    approveRequest,
    rejectRequest,
    reprintJob,
    releaseHoldPrintByCode,
    toggleSound,
    addResident,
    updateTemplate,
    setActiveMobileTicketCode,
    triggerTestPrint,
    resetDemoData,
    addLog,
  };
}
