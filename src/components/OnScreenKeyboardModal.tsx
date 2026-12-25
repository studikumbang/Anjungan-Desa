interface OnScreenKeyboardModalProps {
  open: boolean;
  value: string;
  onChange: (next: string) => void;
  onClose: () => void;
}

const ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.'],
];

export function OnScreenKeyboardModal({
  open,
  value,
  onChange,
  onClose,
}: OnScreenKeyboardModalProps) {
  if (!open) return null;

  const append = (ch: string) => {
    onChange(value + ch);
  };

  const backspace = () => {
    onChange(value.slice(0, -1));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/50 flex items-end justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Papan Ketik Layar Sentuh"
    >
      <div className="w-full max-w-[980px] bg-surface-card border-2 border-primary rounded-2xl p-5 sm:p-6 shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-primary-container text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">keyboard</span>
            </span>
            <h3 className="text-[20px] font-bold text-on-surface">
              Papan Ketik Layar Sentuh
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-6 rounded-xl bg-primary text-on-primary font-bold text-[16px] hover:bg-primary-hover cursor-pointer"
          >
            Selesai
          </button>
        </div>

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Ketik catatan atau keperluan surat Anda..."
          className="w-full min-h-[60px] px-5 rounded-xl bg-surface-container-low border-2 border-primary text-[20px] font-semibold text-on-surface focus:outline-none"
        />

        <div className="flex flex-col gap-2">
          {ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex justify-center gap-1.5 sm:gap-2">
              {row.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => append(key)}
                  className="flex-1 max-w-[78px] min-h-[54px] rounded-xl bg-surface-container-low border-2 border-outline-variant hover:border-primary hover:bg-primary-container active:scale-[0.96] text-[20px] font-bold text-on-surface cursor-pointer transition-colors"
                >
                  {key}
                </button>
              ))}
            </div>
          ))}

          <div className="flex justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-6 min-h-[54px] rounded-xl bg-surface-container border-2 border-outline-variant hover:bg-outline-variant text-[16px] font-bold text-on-surface cursor-pointer"
            >
              Bersihkan
            </button>
            <button
              type="button"
              onClick={() => append(' ')}
              className="flex-1 max-w-[420px] min-h-[54px] rounded-xl bg-surface-container-low border-2 border-outline-variant hover:border-primary hover:bg-primary-container text-[16px] font-bold text-on-surface cursor-pointer"
            >
              SPASI
            </button>
            <button
              type="button"
              onClick={backspace}
              className="px-6 min-h-[54px] rounded-xl bg-danger text-on-danger hover:opacity-90 flex items-center gap-2 text-[16px] font-bold cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">backspace</span>
              <span>Hapus</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
