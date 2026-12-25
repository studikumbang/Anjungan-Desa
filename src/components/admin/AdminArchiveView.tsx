import { useState } from 'react';
import { LetterTemplate, PrintJob } from '../../types/village';
import { OfficialLetterPreview } from '../OfficialLetterPreview';

interface AdminArchiveViewProps {
  printJobs: PrintJob[];
  templates: LetterTemplate[];
  printedTodayCount: number;
  failedTodayCount: number;
  pendingPrintCount: number;
  onReprintJob: (jobId: string) => void;
  onTestPrint: () => void;
}

export function AdminArchiveView({
  printJobs,
  templates,
  printedTodayCount,
  failedTodayCount,
  pendingPrintCount,
  onReprintJob,
  onTestPrint,
}: AdminArchiveViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'printed' | 'failed'>('all');
  const [toast, setToast] = useState<string | null>(null);
  const [pdfJob, setPdfJob] = useState<PrintJob | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const filteredJobs = printJobs.filter((job) => {
    const matchesTab =
      filterTab === 'all'
        ? true
        : filterTab === 'printed'
          ? job.status === 'PRINTED'
          : job.status === 'FAILED';
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      job.code.toLowerCase().includes(q) ||
      job.docNo.toLowerCase().includes(q) ||
      job.residentName.toLowerCase().includes(q) ||
      job.nik.includes(q) ||
      job.letterType.toLowerCase().includes(q);
    return matchesTab && matchesQuery;
  });

  const handleTestPrintClick = () => {
    onTestPrint();
    showToast('Halaman uji cetak dikirim ke Epson L3210 Series.');
  };

  const handleReprintClick = (job: PrintJob) => {
    onReprintJob(job.id);
    showToast(`Perintah cetak ulang dikirim ke Print Agent Anjungan Lobi (${job.code}).`);
  };

  return (
    <main className="flex-1 p-5 sm:p-6 pb-24 flex flex-col gap-5 min-w-0 bg-admin-surface">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-[20px] sm:text-[22px] font-bold text-admin-ink">
            Arsip Surat &amp; Monitoring Perangkat Cetak
          </h1>
          <p className="text-[13px] text-admin-muted">
            Pantau kesehatan Print Agent lokal, status sinkronisasi hybrid, dan riwayat cetak surat warga.
          </p>
        </div>
        {toast && (
          <span className="px-3 py-1.5 rounded-full bg-admin-primary-container text-admin-on-primary-container text-[12px] font-semibold">
            {toast}
          </span>
        )}
      </header>

      {/* Top Row: 3 Health Cards */}
      <section
        aria-label="Status Sistem dan Perangkat Cetak"
        className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch"
      >
        {/* 1. Local Print Agent */}
        <article className="h-full bg-white border border-admin-outline-subtle rounded-xl p-4 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-admin-primary-container text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined material-fill text-[22px]">print</span>
              </span>
              <div className="flex flex-col">
                <h2 className="text-[14px] font-bold text-admin-ink">
                  Local Print Agent (Anjungan Lobi)
                </h2>
                <span className="text-[13px] text-admin-muted">Epson L3210 Series</span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-success-badge text-on-success-badge text-[11px] font-semibold whitespace-nowrap shrink-0">
              Online &amp; Idle
            </span>
          </div>

          <div className="pt-3 border-t border-admin-outline-subtle flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-admin-muted">
              Terakhir aktif: 5 detik lalu
            </span>
            <button
              type="button"
              onClick={handleTestPrintClick}
              className="px-3 py-1.5 rounded-lg border border-primary text-primary bg-white hover:bg-admin-primary-container text-[13px] font-bold cursor-pointer transition-colors"
            >
              Tes Cetak
            </button>
          </div>
        </article>

        {/* 2. Sinkronisasi Hybrid */}
        <article className="h-full bg-white border border-admin-outline-subtle rounded-xl p-4 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-lg bg-admin-info-blue text-admin-on-info-blue flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined material-fill text-[22px]">sync</span>
            </span>
            <div className="flex flex-col">
              <h2 className="text-[14px] font-bold text-admin-ink">Sinkronisasi Hybrid</h2>
              <span className="text-[13px] text-admin-muted">
                LAN Lokal Aktif &bull; Cloudflare Tunnel Terhubung
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-admin-outline-subtle flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-admin-muted">
              Antrean cetak tertunda
            </span>
            <span className="px-3 py-0.5 rounded-full bg-admin-subtle text-admin-ink text-[13px] font-bold tabular-nums">
              {pendingPrintCount}
            </span>
          </div>
        </article>

        {/* 3. Ringkasan Hari Ini */}
        <article className="h-full bg-white border border-admin-outline-subtle rounded-xl p-4 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-lg bg-admin-subtle text-admin-ink flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined material-fill text-[22px]">bar_chart</span>
            </span>
            <div className="flex flex-col">
              <h2 className="text-[14px] font-bold text-admin-ink">Ringkasan Hari Ini</h2>
              <span className="text-[13px] text-admin-muted tabular-nums">
                {printedTodayCount} Surat Tercetak &bull; {failedTodayCount} Gagal Cetak
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-admin-outline-subtle flex items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-success-badge text-on-success-badge text-[12px] font-semibold tabular-nums">
              {printedTodayCount} Tercetak
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-admin-danger-container text-admin-on-danger-container text-[12px] font-semibold tabular-nums">
              {failedTodayCount} Gagal Cetak
            </span>
          </div>
        </article>
      </section>

      {/* Main Table Card */}
      <section
        aria-label="Tabel Riwayat dan Print Job"
        className="flex-1 bg-white border border-admin-outline-subtle rounded-xl shadow-sm flex flex-col overflow-hidden"
      >
        <div className="p-4 border-b border-admin-outline-subtle flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <span className="material-symbols-outlined text-[18px] text-admin-muted absolute left-3 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari NIK, Nama, atau Nomor Surat..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-admin-surface border border-admin-outline text-[13px] text-admin-ink placeholder:text-admin-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-admin-primary-container"
            />
          </div>

          <div
            className="flex items-center gap-1 p-1 rounded-lg bg-admin-subtle border border-admin-outline-subtle"
            role="tablist"
            aria-label="Filter Status Cetak"
          >
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'printed', label: 'Tercetak' },
                { id: 'failed', label: 'Gagal Cetak' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filterTab === tab.id}
                onClick={() => setFilterTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-[13px] cursor-pointer transition-colors whitespace-nowrap ${
                  filterTab === tab.id
                    ? 'bg-white text-admin-ink shadow-sm font-bold'
                    : 'text-admin-muted hover:text-admin-ink font-medium'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-admin-subtle border-b border-admin-outline-subtle text-[12px] font-semibold text-admin-muted">
                <th className="px-4 py-3">No. Antrean &amp; Asal</th>
                <th className="px-4 py-3">Nomor Surat Resmi</th>
                <th className="px-4 py-3">Nama Warga &amp; Jenis Surat</th>
                <th className="px-4 py-3">Waktu ACC</th>
                <th className="px-4 py-3">Status Print Job</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-outline-subtle text-[13px]">
              {filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-admin-muted">
                    Tidak ada riwayat cetak yang cocok dengan pencarian Anda.
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => {
                  const isFailed = job.status === 'FAILED';
                  const isPrinting = job.status === 'PRINTING';
                  const isPrinted = job.status === 'PRINTED';
                  return (
                    <tr
                      key={job.id}
                      className={
                        isFailed
                          ? 'bg-admin-danger-container/25 hover:bg-admin-danger-container/40 transition-colors'
                          : 'hover:bg-admin-subtle/60 transition-colors'
                      }
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-bold text-admin-ink tabular-nums">
                            {job.code}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              job.source === 'Anjungan'
                                ? 'bg-admin-info-blue text-admin-on-info-blue'
                                : 'bg-admin-info-purple text-admin-on-info-purple'
                            }`}
                          >
                            {job.source}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-bold text-admin-ink tabular-nums">
                        {job.docNo}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-admin-ink">{job.residentName}</span>
                          <span className="text-admin-muted">{job.letterType}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-admin-muted tabular-nums">{job.approvedAt}</td>
                      <td className="px-4 py-3">
                        {isFailed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-danger text-white text-[11px] font-semibold">
                            <span className="material-symbols-outlined text-[14px]">error</span>
                            <span>{job.statusDetail || 'FAILED — Kertas Habis'}</span>
                          </span>
                        ) : isPrinting ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-warning-badge text-admin-on-warning-badge text-[11px] font-semibold">
                            <span>PRINTING</span>
                          </span>
                        ) : isPrinted ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-badge text-on-success-badge text-[11px] font-semibold">
                            <span>PRINTED</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-info-purple text-admin-on-info-purple text-[11px] font-semibold">
                            <span>HOLD PRINT</span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setPdfJob(job)}
                            className="px-3 py-1.5 rounded-lg border border-admin-outline text-admin-ink bg-white hover:bg-admin-subtle text-[13px] font-bold cursor-pointer whitespace-nowrap"
                          >
                            Lihat PDF
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReprintClick(job)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-bold cursor-pointer whitespace-nowrap ${
                              isFailed
                                ? 'bg-primary text-white hover:bg-admin-primary-hover shadow-sm'
                                : 'border border-primary text-primary bg-white hover:bg-admin-primary-container'
                            }`}
                          >
                            <span
                              className={`material-symbols-outlined text-[16px] ${
                                isFailed ? 'material-fill' : ''
                              }`}
                            >
                              print
                            </span>
                            <span>Cetak Ulang</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* PDF / Printable A4 Modal */}
      {pdfJob && (
        <div
          className="fixed inset-0 z-50 bg-admin-ink/60 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setPdfJob(null)}
        >
          <div
            className="bg-admin-subtle rounded-2xl p-5 max-w-3xl w-full flex flex-col gap-4 shadow-2xl border border-admin-outline my-auto max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-[16px] font-bold text-admin-ink">
                  Arsip Dokumen PDF — {pdfJob.docNo}
                </h3>
                <p className="text-[12px] text-admin-muted">
                  {pdfJob.residentName} &bull; {pdfJob.letterType}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary text-white text-[13px] font-bold cursor-pointer hover:bg-admin-primary-hover"
                >
                  <span className="material-symbols-outlined text-[18px]">print</span>
                  <span>Cetak / Simpan PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPdfJob(null)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-admin-outline text-admin-ink text-[13px] font-bold cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>

            <div className="overflow-y-auto flex justify-center p-2">
              <OfficialLetterPreview
                id="printable-a4-letter"
                docNo={pdfJob.docNo}
                letterType={pdfJob.letterType}
                residentName={pdfJob.residentName}
                nik={pdfJob.nik}
                address={pdfJob.address}
                purpose={pdfJob.purpose}
                queueCode={pdfJob.code}
                template={templates.find((t) => t.letterType === pdfJob.letterType)}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
