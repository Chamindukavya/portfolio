import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

interface GameModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function GameModalShell({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-4xl',
  children,
}: GameModalShellProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-heading-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
            className={`relative z-10 w-full ${maxWidthClass} max-h-[90vh] flex flex-col bg-white border-2 border-black shadow-[6px_6px_0px_#000000]`}
          >
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: 0.03, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-start justify-between gap-4 border-b-2 border-black bg-white px-5 py-4 sm:px-6"
            >
              <div className="min-w-0">
                {subtitle && (
                  <p className="font-mono-tabular text-xs font-medium text-black/70 truncate">
                    {subtitle}
                  </p>
                )}
                <h2
                  id="modal-heading-title"
                  className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-black"
                >
                  {title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog (ESC)"
                className="ink-btn shrink-0 inline-flex items-center justify-center gap-1.5 bg-white px-3 py-2 text-xs font-bold text-black hover:bg-black hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline font-mono-tabular">ESC</span>
              </button>
            </motion.div>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
