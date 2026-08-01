import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-primary-600 text-white hover:bg-primary-700 focus-visible:ring-primary-500/30 shadow-sm',
  secondary:
    'bg-secondary-800 text-white hover:bg-secondary-900 focus-visible:ring-secondary-500/30 shadow-sm',
  outline:
    'border border-secondary-300 bg-white text-secondary-700 hover:bg-secondary-50 focus-visible:ring-secondary-500/30',
  ghost: 'text-secondary-600 hover:bg-secondary-100 focus-visible:ring-secondary-500/30',
  danger:
    'bg-danger-500 text-white hover:bg-danger-600 focus-visible:ring-danger-500/30 shadow-sm',
  success:
    'bg-success-500 text-white hover:bg-success-600 focus-visible:ring-success-500/30 shadow-sm',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
  icon: 'h-10 w-10 justify-center',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center rounded-lg font-medium transition',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
        'disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className,
      ].join(' ')}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
