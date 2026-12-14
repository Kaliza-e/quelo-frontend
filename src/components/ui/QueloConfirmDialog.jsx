import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export const QueloConfirmDialog = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !busy) {
        onCancel?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#062E2B]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quelo-confirm-title"
    >
      <div className="bg-white rounded-2xl border border-[#E4ECE9] shadow-2xl w-full max-w-md p-6 space-y-4 quelo-auth-enter">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                destructive ? 'bg-rose-50 text-rose-600' : 'bg-[#E8F7F4] text-[#073B36]'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="quelo-confirm-title" className="text-base font-bold text-[#102D2A]">
                {title}
              </h3>
              {description && (
                <p className="text-xs text-[#71818A] mt-1 leading-relaxed">{description}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="w-8 h-8 rounded-lg text-[#71818A] hover:text-[#102D2A] hover:bg-[#F5F8F7] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="quelo-btn-secondary text-xs !py-2.5 !px-4"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`inline-flex items-center justify-center gap-2 font-semibold rounded-xl px-4 py-2.5 text-xs transition-colors disabled:opacity-50 ${
              destructive
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-[#073B36] hover:bg-[#062E2B] text-white'
            }`}
          >
            {busy ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QueloConfirmDialog;
