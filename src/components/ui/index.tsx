import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { User, WifiOff, RefreshCw, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'alert' | 'teal' | 'ghost';
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const base =
    'min-h-[44px] px-5 rounded-full font-semibold text-[14px] inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-[var(--primary)] text-[#221C18] shadow-xs',
    secondary: 'bg-[var(--surface-subtle)] text-[var(--text)]',
    outline:
      'bg-[var(--surface)] text-[var(--text)] border border-[var(--border-strong)]',
    alert: 'bg-[var(--alert)] text-white',
    teal: 'bg-[var(--teal)] text-white',
    ghost: 'bg-transparent text-[var(--text)] px-3',
  };
  return (
    <button
      className={`${base} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: 'surface' | 'primary' | 'ghost';
}

export function IconButton({
  tone = 'surface',
  className = '',
  children,
  ...rest
}: IconButtonProps) {
  const tones = {
    surface: 'bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]',
    primary: 'bg-[var(--primary)] text-[#221C18]',
    ghost: 'bg-transparent text-[var(--text)]',
  };
  return (
    <button
      className={`w-[44px] h-[44px] rounded-full inline-flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${tones[tone]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', id, ...rest }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[14px] font-semibold text-[var(--text)]"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`min-h-[48px] w-full rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-[14px] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] ${className}`}
          {...rest}
        />
        {error && (
          <span className="text-[12px] text-[var(--alert)] font-medium">
            {error}
          </span>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export function extractIndianDigits(val: string): string {
  const trimmed = val.trim();
  if (trimmed.startsWith('+91')) {
    return trimmed.slice(3).replace(/\D/g, '').slice(0, 10);
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length > 10) {
    return digits.slice(2, 12);
  }
  if (digits.startsWith('0') && digits.length > 10) {
    return digits.slice(1, 11);
  }
  return digits.slice(0, 10);
}

export function PhoneInput({
  label,
  value,
  onChangePhone,
  placeholder = '10-digit mobile number',
  disabled = false,
  required = false,
}: {
  label?: string;
  value: string;
  onChangePhone: (fullE164: string, digits10: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
}) {
  const digits10 = extractIndianDigits(value);
  const inputId = label?.toLowerCase().replace(/\s+/g, '-') || 'phone-input';

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="text-[14px] font-semibold text-[var(--text)]"
        >
          {label}
        </label>
      )}
      <div className="flex items-center min-h-[48px] w-full rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] overflow-hidden focus-within:ring-2 focus-within:ring-[var(--primary)]">
        <span className="px-3.5 h-full flex items-center font-semibold text-[14px] text-[var(--text)] bg-[var(--surface-subtle)] border-r border-[var(--border-strong)] select-none">
          +91
        </span>
        <input
          id={inputId}
          type="tel"
          inputMode="numeric"
          maxLength={10}
          disabled={disabled}
          required={required}
          value={digits10}
          onChange={(e) => {
            const raw = e.target.value;
            const clean = raw.startsWith('+91')
              ? raw.slice(3).replace(/\D/g, '').slice(0, 10)
              : raw.replace(/\D/g, '').slice(0, 10);
            onChangePhone(clean ? `+91${clean}` : '', clean);
          }}
          placeholder={placeholder}
          className="flex-1 min-h-[48px] px-3.5 text-[15px] bg-transparent text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
        />
      </div>
    </div>
  );
}

export function Chip({
  active = false,
  children,
  onClick,
  className = '',
}: {
  active?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[44px] px-4 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
        active
          ? 'bg-[var(--primary)] text-[#221C18]'
          : 'bg-[var(--surface)] text-[var(--text)] border border-[var(--border-strong)]'
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function Avatar({
  src,
  alt,
  size = 40,
  bgColor = 'var(--surface-subtle)',
}: {
  src?: string;
  alt: string;
  size?: number;
  bgColor?: string;
}) {
  return (
    <div
      style={{ width: size, height: size, backgroundColor: bgColor }}
      className="rounded-full overflow-hidden shrink-0 flex items-center justify-center border border-[var(--border)]"
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      ) : (
        <User
          size={Math.max(16, Math.round(size * 0.5))}
          className="text-[var(--muted)]"
          aria-label={alt}
        />
      )}
    </div>
  );
}

export function StoryRing({
  src,
  label,
  viewed = false,
  isAdd = false,
  onClick,
}: {
  src?: string;
  label: string;
  viewed?: boolean;
  isAdd?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group"
    >
      {isAdd ? (
        <div className="w-[62px] h-[62px] rounded-full border-2 border-dashed border-[var(--muted)] flex items-center justify-center text-[22px] text-[var(--text)] bg-[var(--surface)] group-active:scale-95 transition-transform">
          +
        </div>
      ) : (
        <div
          className={`w-[62px] h-[62px] rounded-full p-[3px] transition-transform group-active:scale-95 ${
            viewed
              ? 'border-2 border-[var(--border-strong)]'
              : 'border-[3px] border-[var(--primary)]'
          }`}
        >
          <Avatar src={src} alt={label} size={50} />
        </div>
      )}
      <span className="text-[12px] text-[var(--text)] max-w-[66px] truncate">
        {label}
      </span>
    </button>
  );
}

export function BottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="relative w-full max-w-[430px] bg-[var(--surface)] text-[var(--text)] rounded-t-[24px] p-4 pb-8 max-h-[85vh] overflow-y-auto shadow-2xl"
          >
            <div className="w-10 h-1 bg-[var(--border-strong)] rounded-full mx-auto mb-3" />
            {title && (
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading font-extrabold text-[18px]">
                  {title}
                </h3>
                <IconButton
                  tone="ghost"
                  aria-label="Close"
                  onClick={onClose}
                >
                  <X size={20} />
                </IconButton>
              </div>
            )}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-[var(--surface-subtle)] rounded-[16px] ${className}`}
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="bg-[var(--surface)] rounded-[16px] p-6 text-center flex flex-col items-center gap-3 border border-[var(--border)]">
      {icon && (
        <div className="w-12 h-12 rounded-full bg-[var(--surface-subtle)] flex items-center justify-center text-[var(--primary-text)]">
          {icon}
        </div>
      )}
      <h3 className="font-heading font-extrabold text-[18px]">{title}</h3>
      <p className="text-[14px] text-[var(--muted)] max-w-[260px]">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ListStateGate({
  loading = false,
  error = false,
  onRetry,
  empty = false,
  emptyProps,
  children,
}: {
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  empty?: boolean;
  emptyProps: {
    icon?: React.ReactNode;
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
  };
  children: React.ReactNode;
}) {
  const isOffline = useAppStore((s) => s.isOffline);
  const setOffline = useAppStore((s) => s.setOffline);

  if (isOffline) {
    return (
      <EmptyState
        icon={<WifiOff size={22} />}
        title="You are offline"
        description="Check your connection to load the latest pet updates and nearby alerts."
        actionLabel="Reconnect"
        onAction={() => setOffline(false)}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-[220px] w-full" />
        <Skeleton className="h-[140px] w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={<RefreshCw size={22} />}
        title="Something went wrong"
        description="We could not load this section right now."
        actionLabel="Retry"
        onAction={onRetry}
      />
    );
  }

  if (empty) {
    return <EmptyState {...emptyProps} />;
  }

  return <>{children}</>;
}

export function ToastHost() {
  const toasts = useAppStore((s) => s.toasts);
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[70] flex flex-col gap-2 w-[90%] max-w-[380px] pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className={`px-4 py-3 rounded-[14px] text-[13px] font-semibold shadow-lg pointer-events-auto text-center ${
              t.tone === 'alert'
                ? 'bg-[var(--alert)] text-white'
                : t.tone === 'success'
                ? 'bg-[var(--success)] text-white'
                : 'bg-[#221C18] text-[#FFF9F3]'
            }`}
          >
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

