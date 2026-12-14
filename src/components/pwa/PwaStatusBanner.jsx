import { WifiOff, RefreshCw, Download, X } from 'lucide-react';
import { usePwa } from '../../contexts/PwaContext';

export const PwaStatusBanner = () => {
  const { isOnline, canInstall, installDismissed, promptInstall, dismissInstallBanner } = usePwa() || {};

  return (
    <>
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-2xl bg-[#073B36] text-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/10 text-[#12BFAE] flex items-center justify-center flex-shrink-0">
              <WifiOff className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">You&apos;re currently offline</p>
              <p className="text-[11px] text-teal-100/80 mt-0.5">
                Live queue positions, ticket joining, and Lost &amp; Found submissions require an internet connection.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white self-start sm:self-center flex-shrink-0 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#12BFAE]" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {isOnline && canInstall && !installDismissed && (
        <div className="mb-4 rounded-2xl bg-white border border-[#D5EAE4] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#E8F7F4] text-[#073B36] flex items-center justify-center flex-shrink-0">
              <Download className="w-4 h-4 text-[#12BFAE]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#102D2A] truncate">Install Quelo on your device</p>
              <p className="text-[11px] text-[#71818A] truncate">
                Faster launch, standalone view, and offline shell access.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => void promptInstall()}
              className="px-3 py-1.5 rounded-xl bg-[#073B36] hover:bg-[#062E2B] text-white text-xs font-semibold transition-colors"
            >
              Install
            </button>
            <button
              type="button"
              onClick={dismissInstallBanner}
              aria-label="Dismiss install prompt"
              className="w-7 h-7 rounded-lg text-[#71818A] hover:text-[#102D2A] hover:bg-[#F5F8F7] flex items-center justify-center"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default PwaStatusBanner;
