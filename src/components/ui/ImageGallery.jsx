import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X, Package } from 'lucide-react';
import { resolveAssetUrl } from '../../services/queloApi';

export const ImageGallery = ({
  images = [],
  title = 'Item image',
  fallbackIcon: FallbackIcon = Package,
}) => {
  const validImages = (images || []).filter(Boolean).map(resolveAssetUrl);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState('');

  const safeIdx = activeIdx < validImages.length ? activeIdx : 0;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight' && validImages.length > 1) {
        setActiveIdx((i) => (i + 1) % validImages.length);
      }
      if (e.key === 'ArrowLeft' && validImages.length > 1) {
        setActiveIdx((i) => (i - 1 + validImages.length) % validImages.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, validImages.length]);

  if (validImages.length === 0) {
    return (
      <div className="aspect-[16/10] w-full rounded-2xl bg-[#F5F8F7] border border-[#E4ECE9] flex flex-col items-center justify-center gap-2 text-[#71818A]">
        <div className="w-12 h-12 rounded-2xl bg-white border border-[#E4ECE9] flex items-center justify-center">
          <FallbackIcon className="w-6 h-6 text-[#12BFAE]" />
        </div>
        <span className="text-xs font-medium">No photographs attached</span>
      </div>
    );
  }

  const currentSrc = validImages[safeIdx] || validImages[0];
  const isLoaded = loadedSrc === currentSrc;

  return (
    <div className="space-y-2.5">
      {/* Main Interactive Frame */}
      <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#F5F8F7] border border-[#E4ECE9] group">
        {!isLoaded && <div className="absolute inset-0 bg-[#E4ECE9]/60 animate-pulse" />}
        <img
          src={currentSrc}
          alt={`${title} — photo ${safeIdx + 1}`}
          onLoad={() => setLoadedSrc(currentSrc)}
          onClick={() => setLightboxOpen(true)}
          className={`w-full h-full object-cover cursor-zoom-in transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Expand image"
          className="absolute bottom-3 right-3 px-2.5 py-1.5 rounded-xl bg-[#073B36]/80 hover:bg-[#073B36] text-white text-[11px] font-semibold inline-flex items-center gap-1.5 backdrop-blur-xs transition-colors"
        >
          <Expand className="w-3.5 h-3.5 text-[#12BFAE]" />
          <span>Expand</span>
        </button>

        {validImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActiveIdx((i) => (i - 1 + validImages.length) % validImages.length)}
              aria-label="Previous photo"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#102D2A] flex items-center justify-center shadow"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIdx((i) => (i + 1) % validImages.length)}
              aria-label="Next photo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#102D2A] flex items-center justify-center shadow"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {validImages.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {validImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`w-14 h-14 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                idx === activeIdx ? 'border-[#12BFAE] ring-2 ring-[#12BFAE]/25' : 'border-[#E4ECE9] opacity-75 hover:opacity-100'
              }`}
            >
              <img src={src} alt={`Thumbnail ${idx + 1}`} loading="lazy" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#062E2B]/92 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Expanded image viewer"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image viewer"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>

          <img
            src={currentSrc}
            alt={`${title} enlarged`}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};

export default ImageGallery;
