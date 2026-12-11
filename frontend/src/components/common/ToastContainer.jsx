import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

export const ToastContainer = () => {
  const { toasts, dismissToast } = useNotifications();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isSuccess = toast.type === 'success';
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto rounded-xl surface-card p-3.5 shadow-elevated flex items-start gap-3"
            >
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                  isError
                    ? 'bg-rose-500/12 border-rose-500/30 text-rose-300'
                    : isSuccess
                    ? 'bg-emerald-500/12 border-emerald-400/30 text-emerald-300'
                    : 'bg-sky-500/12 border-sky-400/30 text-sky-300'
                }`}
              >
                {isError ? (
                  <AlertCircle className="h-4 w-4" />
                ) : isSuccess ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Bell className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                {toast.title && (
                  <p className="text-xs font-semibold text-[#F5F5F7] truncate">{toast.title}</p>
                )}
                {toast.message && (
                  <p className="mt-0.5 text-xs text-[#9A9AA8] line-clamp-2">{toast.message}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded p-1 text-[#777786] hover:bg-white/[0.06] hover:text-[#F5F5F7]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
