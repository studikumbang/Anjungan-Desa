import { QrCodeSvg } from './QrCodeSvg';
import { formatNik, getIndonesianToday } from '../data/villageData';
import { LetterTemplate } from '../types/village';

interface OfficialLetterPreviewProps {
  id?: string;
  docNo: string;
  letterType: string;
  residentName: string;
  nik: string;
  address: string;
  purpose: string;
  queueCode: string;
  template?: LetterTemplate;
  feedbackText?: string | null;
}

export function OfficialLetterPreview({
  id,
  docNo,
  letterType,
  residentName,
  nik,
  address,
  purpose,
  queueCode,
  template,
  feedbackText,
}: OfficialLetterPreviewProps) {
  const bodyParagraph =
    template?.bodyParagraph ||
    'Berdasarkan data kependudukan dan pengamatan di lapangan, yang bersangkutan benar berdomisili di Desa Sukamaju dan mengajukan surat ini sesuai keperluan yang tercantum.';
  const closingParagraph =
    template?.closingParagraph ||
    'Demikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.';
  const signerTitle = template?.signerTitle || 'Kepala Desa Sukamaju';
  const signerName = template?.signerName || 'H. Ahmad Fauzi';

  return (
    <article
      id={id}
      aria-label="Pratinjau Kertas A4 Surat Resmi"
      className="w-full max-w-[660px] bg-white text-[#0F172A] border border-admin-outline shadow-md p-8 sm:p-10 flex flex-col justify-between gap-8"
      style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
    >
      {/* Kop Surat Resmi Desa */}
      <div className="flex flex-col gap-4">
        <div className="pb-4 border-b-2 border-[#0F172A] flex items-center gap-4 text-center">
          <div className="w-14 h-14 rounded-full border-2 border-[#0F172A] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
              assured_workload
            </span>
          </div>
          <div className="flex-1 flex flex-col leading-snug">
            <span className="text-[13px] sm:text-[14px] font-bold tracking-wide">
              PEMERINTAH KABUPATEN KULON PROGO
            </span>
            <span className="text-[13px] sm:text-[14px] font-bold">
              KECAMATAN SENTOLO &bull; PEMERINTAH DESA SUKAMAJU
            </span>
            <span
              className="text-[11px] sm:text-[12px] text-admin-muted mt-0.5"
              style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
            >
              Jl. Balai Desa No. 01, Sukamaju, Sentolo 55664
            </span>
          </div>
        </div>

        {/* Judul & Nomor Surat */}
        <div className="text-center flex flex-col gap-1 pt-2">
          <h3 className="text-[16px] sm:text-[17px] font-bold underline underline-offset-4 tracking-wide">
            {letterType.toUpperCase()}
          </h3>
          <span className="text-[13px] tabular-nums">Nomor: {docNo || '-'}</span>
        </div>

        {/* Isi Surat */}
        <div className="text-[13px] leading-relaxed flex flex-col gap-3 pt-2">
          <p>
            Yang bertanda tangan di bawah ini {signerTitle} menerangkan dengan sebenarnya bahwa:
          </p>
          <div className="pl-4 sm:pl-6 grid grid-cols-[120px_1fr] sm:grid-cols-[140px_1fr] gap-y-1.5">
            <span>Nama Lengkap</span>
            <span className="font-bold">: {residentName}</span>
            <span>NIK</span>
            <span className="tabular-nums">: {formatNik(nik)}</span>
            <span>Alamat</span>
            <span>: {address}</span>
            <span>Keperluan</span>
            <span className="font-bold">: {purpose || '-'}</span>
          </div>
          <p className="pt-2">
            {bodyParagraph} {closingParagraph}
          </p>
        </div>
      </div>

      {/* Tanda Tangan & QR Code Verifikasi */}
      <div className="pt-4 flex flex-wrap items-end justify-between gap-6">
        <div
          className="flex flex-col gap-1"
          style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
        >
          <span className="text-[11px] text-admin-muted">
            Diverifikasi melalui e-Anjungan Desa
          </span>
          {feedbackText && (
            <span className="text-[12px] font-semibold text-primary">
              {feedbackText}
            </span>
          )}
        </div>

        <div className="flex items-end gap-5 ml-auto">
          <div className="text-center text-[13px] flex flex-col gap-12">
            <div className="leading-snug">
              <div>Sukamaju, {getIndonesianToday()}</div>
              <div>{signerTitle}</div>
            </div>
            <div className="font-bold underline underline-offset-4">{signerName}</div>
          </div>

          <div className="p-1.5 border border-admin-outline bg-white rounded-sm flex flex-col items-center">
            <QrCodeSvg value={`${queueCode}-${docNo}`} className="w-14 h-14 text-[#0F172A]" />
          </div>
        </div>
      </div>
    </article>
  );
}
