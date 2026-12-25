import { useState } from 'react';
import { formatNik } from '../../data/villageData';
import { DeviceLog, LetterTemplate, Resident } from '../../types/village';

interface ResidentsViewProps {
  residents: Resident[];
  onAddResident: (resident: Resident) => void;
}

export function AdminResidentsView({ residents, onAddResident }: ResidentsViewProps) {
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [nik, setNik] = useState('');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'L' | 'P'>('L');
  const [dusun, setDusun] = useState('Krajan');
  const [rtRw, setRtRw] = useState('RT 01 / RW 01');
  const [occupation, setOccupation] = useState('Wiraswasta');

  const filtered = residents.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.nik.includes(search) ||
      r.dusun.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = () => {
    const cleanNik = nik.replace(/\D/g, '');
    if (cleanNik.length !== 16 || !name.trim()) return;
    onAddResident({
      nik: cleanNik,
      name: name.trim(),
      gender,
      dusun: dusun.trim() || 'Krajan',
      rtRw: rtRw.trim() || 'RT 01 / RW 01',
      address: `Dusun ${dusun.trim() || 'Krajan'}, ${rtRw.trim() || 'RT 01 / RW 01'}`,
      birthPlaceDate: 'Kulon Progo, 01 Januari 1990',
      occupation: occupation.trim() || 'Wiraswasta',
    });
    setNik('');
    setName('');
    setShowAdd(false);
  };

  return (
    <main className="flex-1 p-5 sm:p-6 pb-24 flex flex-col gap-5 bg-admin-surface min-w-0">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-bold text-admin-ink">Data Penduduk</h1>
          <p className="text-[13px] text-admin-muted">
            Basis data warga Desa Sukamaju yang terhubung dengan pengisian otomatis NIK Anjungan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-[13px] font-bold cursor-pointer hover:bg-admin-primary-hover"
        >
          <span className="material-symbols-outlined text-[18px]">person_add</span>
          <span>Tambah Warga</span>
        </button>
      </header>

      <section className="bg-white border border-admin-outline-subtle rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-admin-outline-subtle">
          <div className="relative max-w-md">
            <span className="material-symbols-outlined text-[18px] text-admin-muted absolute left-3 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, NIK, atau dusun..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-admin-surface border border-admin-outline text-[13px] text-admin-ink focus:border-primary focus:outline-none"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-admin-subtle border-b border-admin-outline-subtle text-[12px] font-semibold text-admin-muted">
                <th className="px-4 py-3">NIK</th>
                <th className="px-4 py-3">Nama Lengkap</th>
                <th className="px-4 py-3">L/P</th>
                <th className="px-4 py-3">Alamat Dusun</th>
                <th className="px-4 py-3">Pekerjaan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-outline-subtle text-[13px]">
              {filtered.map((r) => (
                <tr key={r.nik} className="hover:bg-admin-subtle/60">
                  <td className="px-4 py-3 font-bold tabular-nums text-admin-ink">
                    {formatNik(r.nik)}
                  </td>
                  <td className="px-4 py-3 font-bold text-admin-ink">{r.name}</td>
                  <td className="px-4 py-3 text-admin-muted">{r.gender}</td>
                  <td className="px-4 py-3 text-admin-ink">{r.address}</td>
                  <td className="px-4 py-3 text-admin-muted">{r.occupation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {showAdd && (
        <div
          className="fixed inset-0 z-50 bg-admin-ink/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl p-6 max-w-md w-full flex flex-col gap-3 shadow-2xl border border-admin-outline">
            <h2 className="text-[17px] font-bold text-admin-ink">Tambah Data Warga</h2>
            <input
              type="text"
              maxLength={16}
              value={nik}
              onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
              placeholder="NIK 16 digit"
              className="px-3 py-2 rounded-lg border border-admin-outline text-[13px] tabular-nums"
            />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Lengkap"
              className="px-3 py-2 rounded-lg border border-admin-outline text-[13px]"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'L' | 'P')}
                className="px-3 py-2 rounded-lg border border-admin-outline text-[13px]"
              >
                <option value="L">Laki-laki (L)</option>
                <option value="P">Perempuan (P)</option>
              </select>
              <input
                type="text"
                value={dusun}
                onChange={(e) => setDusun(e.target.value)}
                placeholder="Dusun"
                className="px-3 py-2 rounded-lg border border-admin-outline text-[13px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={rtRw}
                onChange={(e) => setRtRw(e.target.value)}
                placeholder="RT / RW"
                className="px-3 py-2 rounded-lg border border-admin-outline text-[13px]"
              />
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="Pekerjaan"
                className="px-3 py-2 rounded-lg border border-admin-outline text-[13px]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-lg bg-admin-subtle text-admin-ink text-[13px] font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 rounded-lg bg-primary text-white text-[13px] font-bold cursor-pointer"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

interface TemplatesViewProps {
  templates: LetterTemplate[];
  onUpdateTemplate: (updated: LetterTemplate) => void;
}

export function AdminTemplatesView({ templates, onUpdateTemplate }: TemplatesViewProps) {
  const [selectedId, setSelectedId] = useState(templates[0]?.id);
  const [savedNotice, setSavedNotice] = useState(false);
  const current = templates.find((t) => t.id === selectedId) || templates[0];

  const handleField = (field: keyof LetterTemplate, value: string) => {
    onUpdateTemplate({ ...current, [field]: value });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <main className="flex-1 p-5 sm:p-6 pb-24 flex flex-col gap-5 bg-admin-surface min-w-0">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-bold text-admin-ink">Templat Surat</h1>
          <p className="text-[13px] text-admin-muted">
            Perubahan redaksi akan langsung tampil pada pratinjau dokumen A4 verifikasi dan cetak PDF.
          </p>
        </div>
        {savedNotice && (
          <span className="px-3 py-1 rounded-full bg-success-badge text-on-success-badge text-[12px] font-semibold">
            Templat tersimpan otomatis
          </span>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-5">
        <div className="flex flex-col gap-2">
          {templates.map((tpl) => {
            const active = tpl.id === current.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedId(tpl.id)}
                className={`text-left p-3.5 rounded-xl bg-white cursor-pointer transition-all ${
                  active
                    ? 'border-2 border-primary shadow-sm'
                    : 'border border-admin-outline-subtle hover:border-primary'
                }`}
              >
                <div className="text-[14px] font-bold text-admin-ink">{tpl.letterType}</div>
                <div className="text-[12px] text-admin-muted tabular-nums">
                  Kode Klasifikasi: {tpl.codePrefix}
                </div>
              </button>
            );
          })}
        </div>

        <section className="bg-white border border-admin-outline-subtle rounded-xl p-5 flex flex-col gap-4 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-admin-muted">Kode Nomor Surat</span>
              <input
                type="text"
                value={current.codePrefix}
                onChange={(e) => handleField('codePrefix', e.target.value)}
                className="px-3 py-2 rounded-lg bg-admin-surface border border-admin-outline text-[13px] tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-admin-muted">Nama Pejabat TTD</span>
              <input
                type="text"
                value={current.signerName}
                onChange={(e) => handleField('signerName', e.target.value)}
                className="px-3 py-2 rounded-lg bg-admin-surface border border-admin-outline text-[13px]"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-admin-muted">Paragraf Isi Utama</span>
            <textarea
              rows={4}
              value={current.bodyParagraph}
              onChange={(e) => handleField('bodyParagraph', e.target.value)}
              className="px-3 py-2 rounded-lg bg-admin-surface border border-admin-outline text-[13px] leading-relaxed"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-admin-muted">Paragraf Penutup</span>
            <textarea
              rows={2}
              value={current.closingParagraph}
              onChange={(e) => handleField('closingParagraph', e.target.value)}
              className="px-3 py-2 rounded-lg bg-admin-surface border border-admin-outline text-[13px]"
            />
          </label>
        </section>
      </div>
    </main>
  );
}

interface DevicesViewProps {
  logs: DeviceLog[];
  onTestPrint: () => void;
  onResetDemo: () => void;
}

export function AdminDevicesView({ logs, onTestPrint, onResetDemo }: DevicesViewProps) {
  return (
    <main className="flex-1 p-5 sm:p-6 pb-24 flex flex-col gap-5 bg-admin-surface min-w-0">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-bold text-admin-ink">
            Status Perangkat &amp; Log Print Agent
          </h1>
          <p className="text-[13px] text-admin-muted">
            Diagnostik koneksi LAN lokal, printer anjungan, dan aktivitas cetak terbaru.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetDemo}
            className="px-3.5 py-2 rounded-lg border border-admin-outline bg-white text-admin-ink text-[13px] font-bold cursor-pointer hover:bg-admin-subtle"
          >
            Reset Data Awal
          </button>
          <button
            type="button"
            onClick={onTestPrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-[13px] font-bold cursor-pointer hover:bg-admin-primary-hover"
          >
            <span className="material-symbols-outlined text-[18px]">print</span>
            <span>Kirim Tes Cetak</span>
          </button>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-admin-outline-subtle rounded-xl p-5 flex flex-col gap-2 shadow-sm">
          <span className="text-[12px] font-semibold text-admin-muted">Printer Utama Anjungan</span>
          <span className="text-[17px] font-bold text-admin-ink">Epson L3210 Series (USB-LAN)</span>
          <span className="text-[13px] text-on-success-badge font-semibold">
            Siap Cetak &bull; Kertas A4 80gsm Tersedia
          </span>
        </div>
        <div className="bg-white border border-admin-outline-subtle rounded-xl p-5 flex flex-col gap-2 shadow-sm">
          <span className="text-[12px] font-semibold text-admin-muted">Koneksi Hybrid Online</span>
          <span className="text-[17px] font-bold text-admin-ink">Cloudflare Tunnel &amp; LAN Lokal</span>
          <span className="text-[13px] text-primary font-semibold">
            Tersinkronisasi dengan Portal HP &amp; Kiosk Lobi
          </span>
        </div>
      </section>

      <section className="bg-white border border-admin-outline-subtle rounded-xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-admin-outline-subtle font-bold text-[14px] text-admin-ink">
          Catatan Aktivitas Perangkat Terbaru
        </div>
        <div className="divide-y divide-admin-outline-subtle">
          {logs.map((log) => (
            <div key={log.id} className="px-4 py-3 flex items-start justify-between gap-4 text-[13px]">
              <span
                className={
                  log.level === 'error'
                    ? 'text-admin-danger font-semibold'
                    : log.level === 'success'
                      ? 'text-on-success-badge font-medium'
                      : 'text-admin-ink'
                }
              >
                {log.event}
              </span>
              <span className="text-[12px] text-admin-muted tabular-nums whitespace-nowrap shrink-0">
                {log.time}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
