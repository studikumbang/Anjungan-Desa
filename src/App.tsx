import { useState } from 'react';
import { AdminPortal } from './components/admin/AdminPortal';
import { KioskPortal } from './components/kiosk/KioskPortal';
import { MobilePortal } from './components/mobile/MobilePortal';
import { useVillageStore } from './hooks/useVillageStore';
import { AppMode } from './types/village';

export default function App() {
  const [mode, setMode] = useState<AppMode>('kiosk');
  const store = useVillageStore();

  return (
    <div className="min-h-screen w-full flex flex-col">
      {/* Compact top switcher bar so every portal's footer & sticky actions remain fully unobstructed */}
      <nav
        aria-label="Pilih Tampilan Portal e-Anjungan Desa"
        className="w-full print:hidden bg-[#0F172A] text-white px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10"
      >
        <span className="text-[12px] font-semibold text-white/75 hidden sm:inline whitespace-nowrap">
          e-Anjungan Desa Sukamaju
        </span>

        <div className="flex items-center gap-1 mx-auto sm:mx-0">
          <button
            type="button"
            onClick={() => setMode('kiosk')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              mode === 'kiosk'
                ? 'bg-primary text-white'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">touch_app</span>
            <span>Anjungan Kiosk</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('mobile')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              mode === 'mobile'
                ? 'bg-primary text-white'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">smartphone</span>
            <span>Mobile Warga</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('admin')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              mode === 'admin'
                ? 'bg-primary text-white'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">admin_panel_settings</span>
            <span>Admin Desa</span>
            {store.pendingRequestsCount > 0 && (
              <span className="ml-0.5 px-1.5 rounded-full bg-admin-danger text-white text-[11px] font-bold tabular-nums leading-tight">
                {store.pendingRequestsCount}
              </span>
            )}
          </button>
        </div>

        <span className="text-[11px] text-white/60 hidden md:inline whitespace-nowrap">
          Data tersinkronisasi lokal
        </span>
      </nav>

      <div className="flex-1 w-full">
        {mode === 'kiosk' && (
          <KioskPortal
            activeBanner={store.activeBanner}
            residents={store.residents}
            findOrCreateResidentByNik={store.findOrCreateResidentByNik}
            onSubmitRequest={store.submitKioskRequest}
            onReleaseHoldPrint={store.releaseHoldPrintByCode}
          />
        )}

        {mode === 'mobile' && (
          <MobilePortal
            requests={store.requests}
            printJobs={store.printJobs}
            activeTicketCode={store.activeMobileTicketCode}
            onSubmitMobile={store.submitMobileRequest}
            onSelectTicketCode={store.setActiveMobileTicketCode}
          />
        )}

        {mode === 'admin' && (
          <AdminPortal
            requests={store.requests}
            printJobs={store.printJobs}
            residents={store.residents}
            templates={store.templates}
            logs={store.logs}
            pendingRequestsCount={store.pendingRequestsCount}
            printedTodayCount={store.printedTodayCount}
            failedTodayCount={store.failedTodayCount}
            pendingPrintCount={store.pendingPrintCount}
            soundEnabled={store.soundEnabled}
            onToggleSound={store.toggleSound}
            onApprove={store.approveRequest}
            onReject={store.rejectRequest}
            onReprintJob={store.reprintJob}
            onTestPrint={store.triggerTestPrint}
            onAddResident={store.addResident}
            onUpdateTemplate={store.updateTemplate}
            onResetDemo={store.resetDemoData}
          />
        )}
      </div>
    </div>
  );
}
