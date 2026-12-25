import { useState } from 'react';
import {
  AdminTab,
  DeviceLog,
  LetterRequest,
  LetterTemplate,
  PrintJob,
  Resident,
} from '../../types/village';
import { AdminArchiveView } from './AdminArchiveView';
import {
  AdminDevicesView,
  AdminResidentsView,
  AdminTemplatesView,
} from './AdminSecondaryViews';
import { AdminVerificationView } from './AdminVerificationView';

interface AdminPortalProps {
  requests: LetterRequest[];
  printJobs: PrintJob[];
  residents: Resident[];
  templates: LetterTemplate[];
  logs: DeviceLog[];
  pendingRequestsCount: number;
  printedTodayCount: number;
  failedTodayCount: number;
  pendingPrintCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onApprove: (
    requestId: string,
    options: { docNo: string; purpose: string; printNow: boolean }
  ) => void;
  onReject: (requestId: string, reason: string) => void;
  onReprintJob: (jobId: string) => void;
  onTestPrint: () => void;
  onAddResident: (resident: Resident) => void;
  onUpdateTemplate: (updated: LetterTemplate) => void;
  onResetDemo: () => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: string }[] = [
  { id: 'antrean', label: 'Antrean Masuk', icon: 'inbox' },
  { id: 'riwayat', label: 'Riwayat & Arsip Surat', icon: 'history' },
  { id: 'penduduk', label: 'Data Penduduk', icon: 'groups' },
  { id: 'templat', label: 'Templat Surat', icon: 'description' },
  { id: 'perangkat', label: 'Status Perangkat', icon: 'devices' },
];

export function AdminPortal({
  requests,
  printJobs,
  residents,
  templates,
  logs,
  pendingRequestsCount,
  printedTodayCount,
  failedTodayCount,
  pendingPrintCount,
  soundEnabled,
  onToggleSound,
  onApprove,
  onReject,
  onReprintJob,
  onTestPrint,
  onAddResident,
  onUpdateTemplate,
  onResetDemo,
}: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('antrean');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full gap-6">
      <div className="flex flex-col gap-6">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-1">
          <div className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined material-fill text-[20px]">
              account_balance
            </span>
          </div>
          <span className="text-[16px] font-bold text-admin-ink leading-tight">
            e-Anjungan Admin
          </span>
        </div>

        {/* Navigation */}
        <nav aria-label="Navigasi Utama Admin" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-[13px] cursor-pointer transition-colors text-left ${
                  active
                    ? 'bg-admin-primary-container text-admin-on-primary-container font-bold'
                    : 'text-admin-muted hover:bg-admin-subtle hover:text-admin-ink font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`material-symbols-outlined text-[18px] shrink-0 ${
                      active ? 'material-fill' : ''
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'antrean' && pendingRequestsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-admin-danger text-white text-[11px] font-bold tabular-nums shrink-0">
                    {pendingRequestsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Connection Status Card */}
      <div className="p-3 rounded-xl bg-admin-subtle border border-admin-outline-subtle flex flex-col gap-2.5 mb-14 lg:mb-12">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-admin-muted">Koneksi</span>
          <span className="px-2 py-0.5 rounded-full bg-success-badge text-on-success-badge text-[10px] font-semibold whitespace-nowrap">
            Mode: Hybrid Online
          </span>
        </div>

        <div className="pt-2 border-t border-admin-outline-subtle flex items-start gap-2">
          <span className="relative flex h-2.5 w-2.5 mt-1 shrink-0" aria-hidden="true">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
          </span>
          <span className="text-[12px] font-medium text-admin-on-subtle leading-snug">
            Print Agent: Anjungan Lobi &mdash; Siap Cetak
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full max-w-[1600px] mx-auto flex flex-col lg:flex-row bg-admin-surface text-admin-ink">
      {/* Mobile Admin Top Bar */}
      <div className="lg:hidden px-4 py-3 bg-white border-b border-admin-outline-subtle flex items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center">
            <span className="material-symbols-outlined material-fill text-[18px]">
              account_balance
            </span>
          </div>
          <span className="text-[15px] font-bold text-admin-ink">e-Anjungan Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((o) => !o)}
          className="px-3 py-1.5 rounded-lg bg-admin-subtle text-admin-ink text-[13px] font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">
            {mobileNavOpen ? 'close' : 'menu'}
          </span>
          <span>Menu</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-admin-ink/40 flex"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="w-[240px] max-w-[82vw] h-full bg-white p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Slim Sidebar (220px) */}
      <aside className="hidden lg:flex w-[228px] shrink-0 min-h-screen bg-white border-r border-admin-outline-subtle flex-col p-4 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Main Content */}
      {activeTab === 'antrean' && (
        <AdminVerificationView
          requests={requests}
          templates={templates}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onApprove={onApprove}
          onReject={onReject}
        />
      )}
      {activeTab === 'riwayat' && (
        <AdminArchiveView
          printJobs={printJobs}
          templates={templates}
          printedTodayCount={printedTodayCount}
          failedTodayCount={failedTodayCount}
          pendingPrintCount={pendingPrintCount}
          onReprintJob={onReprintJob}
          onTestPrint={onTestPrint}
        />
      )}
      {activeTab === 'penduduk' && (
        <AdminResidentsView residents={residents} onAddResident={onAddResident} />
      )}
      {activeTab === 'templat' && (
        <AdminTemplatesView templates={templates} onUpdateTemplate={onUpdateTemplate} />
      )}
      {activeTab === 'perangkat' && (
        <AdminDevicesView
          logs={logs}
          onTestPrint={onTestPrint}
          onResetDemo={onResetDemo}
        />
      )}
    </div>
  );
}
