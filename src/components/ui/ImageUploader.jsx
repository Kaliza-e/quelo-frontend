import { useRef, useState } from 'react';
import { UploadCloud, Camera, X, ImagePlus, Loader2, AlertCircle, RotateCcw } from 'lucide-react';
import { queloUploadsAPI, resolveAssetUrl } from '../../services/queloApi';
import { queloNotify } from '../../services/queloNotify';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export const ImageUploader = ({
  value = [], // array of uploaded URL strings
  onChange,
  maxFiles = 5,
  label = 'Photographs',
  helperText = 'Upload up to 5 photos (JPG, PNG, WebP, GIF · max 5 MB each)',
}) => {
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFiles = async (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    setErrorMsg('');

    const remainingSlots = maxFiles - value.length;
    if (remainingSlots <= 0) {
      setErrorMsg(`You can attach up to ${maxFiles} photos.`);
      return;
    }

    const selected = incoming.slice(0, remainingSlots);
    for (const file of selected) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        const msg = `"${file.name}" is not a supported image format (use JPG, PNG, WebP, or GIF).`;
        setErrorMsg(msg);
        queloNotify.error({ title: 'Unsupported image format', description: msg });
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        const msg = `"${file.name}" exceeds the 5 MB file limit.`;
        setErrorMsg(msg);
        queloNotify.error({ title: 'Image too large', description: msg });
        return;
      }
    }

    setUploading(true);
    setProgress(10);
    try {
      const uploaded = await queloUploadsAPI.uploadImages(selected, (pct) => setProgress(pct));
      const newUrls = uploaded.map((u) => u.url);
      onChange?.([...value, ...newUrls]);
      queloNotify.success({
        title: selected.length === 1 ? 'Photo attached' : `${selected.length} photos attached`,
        description: 'Ready to include with your report.',
      });
    } catch (err) {
      const msg = err?.response?.data?.message || 'Upload failed. Please check your connection and try again.';
      setErrorMsg(msg);
      queloNotify.error({ title: 'Image upload failed', description: msg });
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  const handleRemove = (idx) => {
    const next = value.filter((_, i) => i !== idx);
    onChange?.(next);
  };

  const handleReplace = async (idx, fileList) => {
    const file = Array.from(fileList || [])[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE) {
      queloNotify.error({
        title: 'Invalid image',
        description: 'Use JPG, PNG, WebP, or GIF under 5 MB.',
      });
      return;
    }
    setUploading(true);
    setProgress(15);
    try {
      const uploaded = await queloUploadsAPI.uploadImages([file], (pct) => setProgress(pct));
      if (uploaded[0]?.url) {
        const next = [...value];
        next[idx] = uploaded[0].url;
        onChange?.(next);
      }
    } catch {
      queloNotify.error({ title: 'Replace failed', description: 'Could not replace that photograph.' });
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-[#102D2A]">{label}</label>
        <span className="text-[11px] font-medium text-[#71818A]">
          {value.length}/{maxFiles} attached
        </span>
      </div>

      {/* Desktop Drag-and-Drop & Mobile Tap Upload Surface */}
      {value.length < maxFiles && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={`rounded-2xl border-2 border-dashed p-4 sm:p-5 text-center transition-all ${
            dragging
              ? 'border-[#12BFAE] bg-[#E8F7F4]/70'
              : 'border-[#D5E2DE] bg-[#F5F8F7]/70 hover:border-[#12BFAE]/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple={maxFiles > 1}
            className="hidden"
            onChange={(e) => void handleFiles(e.target.files)}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => void handleFiles(e.target.files)}
          />

          {uploading ? (
            <div className="py-2 space-y-2.5">
              <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#073B36]">
                <Loader2 className="w-4 h-4 animate-spin text-[#12BFAE]" />
                <span>Uploading photo… {progress}%</span>
              </div>
              <div className="w-48 max-w-full h-1.5 bg-[#E4ECE9] rounded-full mx-auto overflow-hidden">
                <div
                  className="h-full bg-[#12BFAE] rounded-full transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E4ECE9] text-[#12BFAE] flex items-center justify-center mx-auto shadow-2xs">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#102D2A]">
                  Drag &amp; drop photos here, or choose from device
                </p>
                <p className="text-[11px] text-[#71818A] mt-0.5">{helperText}</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E4ECE9] hover:border-[#12BFAE] text-xs font-semibold text-[#102D2A] transition-colors"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#12BFAE]" />
                  <span>Choose Photos</span>
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8F7F4] hover:bg-[#D4F1EA] text-xs font-semibold text-[#073B36] transition-colors"
                >
                  <Camera className="w-3.5 h-3.5 text-[#12BFAE]" />
                  <span>Take Photo</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="flex items-start gap-2 text-xs text-rose-600 font-medium">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Selected Image Thumbnails with Replace & Remove */}
      {value.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
          {value.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative aspect-square rounded-xl overflow-hidden border border-[#E4ECE9] bg-[#F5F8F7]"
            >
              <img
                src={resolveAssetUrl(url)}
                alt={`Uploaded preview ${idx + 1}`}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              {idx === 0 && (
                <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#073B36]/85 text-[9px] font-bold text-white">
                  Cover
                </span>
              )}
              <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                <label
                  title="Replace photo"
                  className="w-6 h-6 rounded-lg bg-white/90 hover:bg-white text-[#102D2A] flex items-center justify-center shadow cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => void handleReplace(idx, e.target.files)}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove photo ${idx + 1}`}
                  className="w-6 h-6 rounded-lg bg-white/90 hover:bg-rose-600 hover:text-white text-[#102D2A] flex items-center justify-center shadow transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
