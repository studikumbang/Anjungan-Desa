import { useEffect, useState } from 'react';
import { formatNik } from '../../data/villageData';
import { LetterRequest, LetterTemplate, RequestStatus } from '../../types/village';
import { OfficialLetterPreview } from '../OfficialLetterPreview';

interface AdminVerificationViewProps {
  requests: LetterRequest[];
  templates: LetterTemplate[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onApprove: (
    requestId: string,
    options: { docNo: string; purpose: string; printNow: boolean }
  ) => void;
  onReject: (requestId: string, reason: string) => void;
}

export function AdminVerificationView({
  requests,
  templates,
  soundEnabled,
  onToggleSound,
  onApprove,
  onReject,
}: AdminVerificationViewProps) {
  const [filterStatus, setFilterStatus] = useState<RequestStatus>('pending');
  const [selectedId, setSelectedId] = useState<string | null>(
    requests.find((r) => r.status === 'pending')?.id || requests[0]?.id || null
  );
  const [draftDocNo, setDraftDocNo] = useState('');
  const [draftPurpose, setDraftPurpose] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [attachmentOpen, setAttachmentOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('Foto lampiran kurang jelas / belum lengkap.');

  const filteredRequests = requests.filter((r) => r.status === filterStatus);
  const selectedRequest =
    filteredRequests.find((r) => r.id === selectedId) ||
    filteredRequests[0] ||
    null;

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  useEffect(() => {
    if (selectedRequest) {
      setDraftDocNo(selectedRequest.docNo);
      setDraftPurpose(selectedRequest.purpose);
    }
  }, [selectedRequest?.id, selectedRequest?.docNo, selectedRequest?.purpose]);

  const activeTemplate = selectedRequest
    ? templates.find((t) => t.letterType === selectedRequest.letterType)
    : undefined;

  const showToast = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 3500);
  };

  const handleApprove = (printNow: boolean) => {
    if (!selectedRequest) return;
    onApprove(selectedRequest.id, {
      docNo: draftDocNo.trim() || selectedRequest.docNo,
      purpose: draftPurpose.trim() || selectedRequest.purpose,
      printNow,
    });
    showToast(
      printNow
        ? `Disetujui & dikirim ke Print Agent Anjungan Lobi (${selectedRequest.code}).`
        : `Permohonan ${selectedRequest.code} disetujui tanpa cetak otomatis.`
    );
  };

  const handleConfirmReject = () => {
    if (!selectedRequest) return;
    onReject(selectedRequest.id, rejectReason.trim() || 'Berkas perlu dilengkapi kembali.');
    setRejectModalOpen(false);
    showToast(`Permohonan ${selectedRequest.code} ditandai Ditolak.`);
  };

  return (
    <main className="flex-1 grid grid-cols-1 xl:grid-cols-[35fr_65fr] min-h-screen bg-admin-surface pb-16 xl:pb-0">
      {/* Left Panel (35%): Queue List */}
      <section
        aria-label="Daftar Antrean Real-Time"
        className="border-b xl:border-b-0 xl:border-r border-admin-outline-subtle bg-admin-surface flex flex-col"
      >
        <div className="p-5 bg-white border-b border-admin-outline-subtle flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-[20px] font-bold text-admin-ink">Antrean Verifikasi</h1>
            <button
              type="button"
              onClick={onToggleSound}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                soundEnabled
                  ? 'bg-admin-primary-container text-admin-on-primary-container hover:opacity-90'
                  : 'bg-admin-subtle text-admin-muted hover:text-admin-ink'
              }`}
            >
              <span className="material-symbols-outlined material-fill text-[16px]">
                {soundEnabled ? 'volume_up' : 'volume_off'}
              </span>
              <span>
                Suara Notifikasi: {soundEnabled ? 'Aktif' : 'Nonaktif'}
              </span>
            </button>
          </div>

          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-admin-subtle border border-admin-outline-subtle"
            role="tablist"
          >
            {(
              [
                { id: 'pending', label: `Menunggu (${pendingCount})` },
                { id: 'approved', label: 'Disetujui' },
                { id: 'rejected', label: 'Ditolak' },
              ] as const
            ).map((tab) => {
              const active = filterStatus === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilterStatus(tab.id);
                    const next = requests.find((r) => r.status === tab.id);
                    setSelectedId(next?.id || null);
                  }}
                  className={`py-1.5 px-2 rounded-md text-[13px] cursor-pointer transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-admin-ink shadow-sm font-bold'
                      : 'text-admin-muted hover:text-admin-ink font-medium'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="p-3 flex flex-col gap-2 overflow-y-auto max-h-[380px] xl:max-h-[calc(100vh-140px)]"
          role="listbox"
          aria-label="Daftar Pemohon"
        >
          {filteredRequests.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-admin-muted bg-white border border-dashed border-admin-outline rounded-xl">
              Belum ada permohonan pada tab ini.
            </div>
          ) : (
            filteredRequests.map((req) => {
              const isSelected = selectedRequest?.id === req.id;
              const isKiosk = req.source === 'Anjungan';
              return (
                <button
                  key={req.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedId(req.id);
                    setFeedback(null);
                  }}
                  className={`w-full text-left p-3.5 rounded-[10px] bg-white flex flex-col gap-2 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-2 border-primary ring-2 ring-admin-primary-container shadow-sm'
                      : 'border border-admin-outline-subtle hover:border-primary'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[16px] font-bold text-admin-ink tabular-nums">
                        {req.code}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          isKiosk
                            ? 'bg-admin-info-blue text-admin-on-info-blue'
                            : 'bg-admin-info-purple text-admin-on-info-purple'
                        }`}
                      >
                        {req.source}
                      </span>
                    </div>
                    <span
                      className={`text-[12px] font-semibold ${
                        isSelected ? 'text-primary' : 'text-admin-muted'
                      }`}
                    >
                      {req.relativeTime}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-bold text-admin-ink">
                      {req.residentName}
                    </span>
                    <span className="text-[13px] text-admin-muted">
                      {req.letterType}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Right Panel (65%): Detail, Live Preview A4, Sticky Action Bar */}
      <section
        aria-label="Detail Verifikasi dan Pratinjau Dokumen"
        className="flex flex-col justify-between bg-admin-surface min-w-0"
      >
        {selectedRequest ? (
          <>
            {/* Header Info + Quick Edit */}
            <div className="p-5 bg-white border-b border-admin-outline-subtle flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-primary text-white text-[14px] font-bold tabular-nums">
                      {selectedRequest.code}
                    </span>
                    <h2 className="text-[20px] font-bold text-admin-ink">
                      {selectedRequest.residentName}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-admin-primary-container text-admin-on-primary-container text-[12px] font-semibold">
                      {selectedRequest.letterType}
                    </span>
                  </div>
                  <p className="text-[13px] text-admin-muted tabular-nums">
                    NIK: {formatNik(selectedRequest.nik)} &bull; {selectedRequest.address}
                  </p>
                </div>

                {/* Clickable Attachment Thumbnail */}
                <button
                  type="button"
                  onClick={() => setAttachmentOpen(true)}
                  className="flex items-center gap-2.5 p-1 pr-3 rounded-lg bg-admin-subtle border border-admin-outline hover:border-primary cursor-pointer shrink-0 transition-colors"
                >
                  <img
                    src={selectedRequest.attachmentUrl}
                    alt={selectedRequest.attachmentLabel}
                    referrerPolicy="no-referrer"
                    className="w-12 h-9 object-cover rounded-sm"
                  />
                  <div className="flex flex-col text-left">
                    <span className="text-[13px] font-bold text-admin-ink">Foto Lampiran</span>
                    <span className="text-[11px] font-semibold text-primary">
                      Klik untuk perbesar
                    </span>
                  </div>
                </button>
              </div>

              {/* Quick Edit Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-admin-muted">
                    Nomor Surat Otomatis
                  </span>
                  <input
                    type="text"
                    value={draftDocNo}
                    onChange={(e) => setDraftDocNo(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-admin-surface border border-admin-outline text-[13px] font-medium text-admin-ink tabular-nums focus:border-primary focus:outline-none focus:ring-2 focus:ring-admin-primary-container"
                  />
                </label>

                <label className="md:col-span-2 flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-admin-muted">
                    Keperluan (Edit cepat jika ada salah ketik)
                  </span>
                  <input
                    type="text"
                    value={draftPurpose}
                    onChange={(e) => setDraftPurpose(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-admin-surface border border-admin-outline text-[13px] font-medium text-admin-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-admin-primary-container"
                  />
                </label>
              </div>
            </div>

            {/* Center: Realistic A4 Document Preview */}
            <div className="flex-1 p-5 sm:p-6 bg-admin-subtle flex justify-center overflow-y-auto">
              <OfficialLetterPreview
                docNo={draftDocNo}
                letterType={selectedRequest.letterType}
                residentName={selectedRequest.residentName}
                nik={selectedRequest.nik}
                address={selectedRequest.address}
                purpose={draftPurpose}
                queueCode={selectedRequest.code}
                template={activeTemplate}
                feedbackText={feedback}
              />
            </div>

            {/* Sticky Bottom Action Bar */}
            <footer className="sticky bottom-0 z-10 px-5 py-3.5 bg-white border-t border-admin-outline-subtle flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setRejectModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg border-2 border-admin-danger text-admin-danger bg-white hover:bg-admin-danger-container text-[14px] font-bold cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
                <span>Tolak Permohonan</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleApprove(false)}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg border border-admin-outline text-admin-ink bg-admin-subtle hover:bg-admin-outline-subtle text-[14px] font-bold cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">check</span>
                  <span>Setujui Saja</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleApprove(true)}
                  className="inline-flex items-center gap-2 px-5 py-2 min-h-[44px] rounded-lg bg-primary text-white hover:bg-admin-primary-hover text-[14px] font-bold shadow-sm cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined material-fill text-[20px]">
                    print
                  </span>
                  <span>Setujui &amp; Cetak di Anjungan</span>
                </button>
              </div>
            </footer>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center gap-3">
            <span className="w-14 h-14 rounded-2xl bg-admin-subtle text-admin-muted flex items-center justify-center">
              <span className="material-symbols-outlined text-[30px]">inbox</span>
            </span>
            <h2 className="text-[18px] font-bold text-admin-ink">
              Tidak ada permohonan yang dipilih
            </h2>
            <p className="text-[13px] text-admin-muted max-w-sm">
              Pilih salah satu kartu antrean di sebelah kiri untuk memverifikasi data dan mencetak surat.
            </p>
          </div>
        )}
      </section>

      {/* Attachment Lightbox Modal */}
      {attachmentOpen && selectedRequest && (
        <div
          className="fixed inset-0 z-50 bg-admin-ink/60 flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setAttachmentOpen(false)}
        >
          <div
            className="bg-white rounded-xl p-5 max-w-xl w-full flex flex-col gap-4 shadow-2xl border border-admin-outline"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-[16px] font-bold text-admin-ink">
                  Lampiran Persyaratan Pemohon
                </h3>
                <p className="text-[12px] text-admin-muted">
                  {selectedRequest.residentName} &bull; {selectedRequest.attachmentLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAttachmentOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-admin-subtle text-admin-ink text-[13px] font-bold cursor-pointer hover:bg-admin-outline-subtle"
              >
                Tutup
              </button>
            </div>
            <img
              src={selectedRequest.attachmentUrl}
              alt={selectedRequest.attachmentLabel}
              referrerPolicy="no-referrer"
              className="w-full max-h-[480px] rounded-lg object-cover border border-admin-outline-subtle"
            />
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalOpen && selectedRequest && (
        <div
          className="fixed inset-0 z-50 bg-admin-ink/60 flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl p-6 max-w-md w-full flex flex-col gap-4 shadow-2xl border border-admin-outline">
            <h3 className="text-[17px] font-bold text-admin-ink">
              Alasan Penolakan ({selectedRequest.code})
            </h3>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-admin-surface border border-admin-outline text-[13px] text-admin-ink focus:border-admin-danger focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-admin-subtle text-admin-ink text-[13px] font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-lg bg-admin-danger text-white text-[13px] font-bold cursor-pointer hover:opacity-90"
              >
                Konfirmasi Tolak
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
