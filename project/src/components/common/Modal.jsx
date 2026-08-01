import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

/**
 * Reusable modal. Renders title, children, and an optional footer via props.
 * Closes on overlay click and Escape.
 */
export default function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  children,
  footer,
  closeOnOverlay = true,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-secondary-900/50 backdrop-blur-sm animate-fade-in"
        onClick={() => closeOnOverlay && onClose?.()}
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative z-10 w-full ${SIZES[size] || SIZES.md} animate-scale-in`}
      >
        <div className="card max-h-[92vh] overflow-hidden">
          <div className="flex items-start justify-between gap-4 border-b border-secondary-200 px-5 py-4">
            <div>
              <h3 className="text-lg font-semibold text-secondary-800">{title}</h3>
              {description && (
                <p className="mt-0.5 text-sm text-secondary-500">{description}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-secondary-400 transition hover:bg-secondary-100 hover:text-secondary-600"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="max-h-[70vh] overflow-y-auto scrollbar-thin px-5 py-4">
            {children}
          </div>
          {footer && (
            <div className="flex items-center justify-end gap-3 border-t border-secondary-200 bg-secondary-50/60 px-5 py-3.5">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
