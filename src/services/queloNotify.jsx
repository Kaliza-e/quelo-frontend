import { toast } from 'sonner';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const VARIANT_STYLES = {
  success: {
    icon: CheckCircle2,
    border: 'border-[#D5EAE4]',
    iconWrap: 'bg-[#E8F7F4] text-[#073B36]',
    iconColor: 'text-[#12BFAE]',
    accentBar: 'bg-[#12BFAE]',
    role: 'status',
  },
  error: {
    icon: AlertCircle,
    border: 'border-rose-200/90',
    iconWrap: 'bg-rose-50 text-rose-600',
    iconColor: 'text-rose-600',
    accentBar: 'bg-rose-500',
    role: 'alert',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-amber-200/90',
    iconWrap: 'bg-amber-50 text-amber-700',
    iconColor: 'text-amber-600',
    accentBar: 'bg-amber-500',
    role: 'status',
  },
  info: {
    icon: Info,
    border: 'border-[#D5EAE4]',
    iconWrap: 'bg-[#F0F7F5] text-[#073B36]',
    iconColor: 'text-[#073B36]',
    accentBar: 'bg-[#073B36]',
    role: 'status',
  },
};

function renderQueloToast(variant, { title, description, duration, persistent = false, id }) {
  const cfg = VARIANT_STYLES[variant] || VARIANT_STYLES.info;
  const Icon = cfg.icon;

  return toast.custom(
    (toastId) => (
      <div
        role={cfg.role}
        aria-live={variant === 'error' ? 'assertive' : 'polite'}
        className={`relative overflow-hidden w-full sm:w-[370px] bg-white rounded-2xl border ${cfg.border} shadow-[0_10px_30px_-8px_rgba(7,59,54,0.14)] p-3.5 pr-3 flex items-start gap-3 transition-all`}
      >
        <span className={`absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full ${cfg.accentBar}`} aria-hidden="true" />

        <div className={`w-9 h-9 rounded-xl ${cfg.iconWrap} flex items-center justify-center flex-shrink-0 ml-1`}>
          <Icon className={`w-[18px] h-[18px] ${cfg.iconColor}`} />
        </div>

        <div className="flex-1 min-w-0 pt-0.5">
          <p className="text-[13px] font-semibold text-[#102D2A] leading-snug">{title}</p>
          {description && (
            <p className="text-xs text-[#71818A] mt-0.5 leading-relaxed">{description}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => toast.dismiss(toastId)}
          aria-label="Dismiss notification"
          className="w-7 h-7 rounded-lg text-[#71818A] hover:text-[#102D2A] hover:bg-[#F5F8F7] flex items-center justify-center flex-shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12BFAE]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    ),
    {
      id,
      duration: persistent ? Infinity : duration ?? (variant === 'error' ? 6000 : 4200),
    }
  );
}

const normalizeArgs = (input, fallbackTitle) => {
  if (typeof input === 'string') {
    return { title: fallbackTitle || input, description: fallbackTitle ? input : undefined };
  }
  return input || { title: fallbackTitle || 'Update' };
};

export const queloNotify = {
  success: (input) => renderQueloToast('success', normalizeArgs(input)),
  error: (input) => renderQueloToast('error', normalizeArgs(input)),
  warning: (input) => renderQueloToast('warning', normalizeArgs(input)),
  info: (input) => renderQueloToast('info', normalizeArgs(input)),
  dismiss: (id) => toast.dismiss(id),
};

export default queloNotify;
