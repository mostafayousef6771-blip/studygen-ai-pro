import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface ModalOptions {
  title: string;
  content: React.ReactNode;
  onConfirm?: () => void | Promise<void>;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
}

interface ModalContextType {
  openModal: (options: ModalOptions) => void;
  closeModal: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [activeModal, setActiveModal] = useState<ModalOptions | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const closeModal = useCallback(() => {
    setActiveModal(null);
    setIsConfirming(false);
  }, []);

  const openModal = useCallback((options: ModalOptions) => {
    setActiveModal(options);
  }, []);

  // Keyboard handler for Accessibility
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeModal) {
        closeModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeModal, closeModal]);

  const handleConfirm = async () => {
    if (activeModal?.onConfirm) {
      setIsConfirming(true);
      try {
        await activeModal.onConfirm();
      } catch (error) {
        console.error("Modal confirmation error", error);
      } finally {
        setIsConfirming(false);
        closeModal();
      }
    } else {
      closeModal();
    }
  };

  return (
    <ModalContext.Provider value={{ openModal, closeModal }}>
      {children}

      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Modal Body container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
              className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden focus:outline-hidden z-10"
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-title"
            >
              {/* Close Button */}
              <button
                onClick={closeModal}
                className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Title */}
              <h3
                id="modal-title"
                className="font-display font-bold text-lg text-slate-900 dark:text-white mb-3 text-start"
              >
                {activeModal.title}
              </h3>

              {/* Scrollable Content wrapper */}
              <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6 text-start max-h-[60vh] overflow-y-auto pr-1">
                {activeModal.content}
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-850 pt-4">
                <button
                  onClick={closeModal}
                  disabled={isConfirming}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 disabled:opacity-50 transition-all"
                >
                  {activeModal.cancelText || "Cancel"}
                </button>
                
                {activeModal.onConfirm && (
                  <button
                    onClick={handleConfirm}
                    disabled={isConfirming}
                    className={`px-4 py-2 text-xs font-semibold rounded-xl text-white shadow-sm flex items-center gap-1.5 transition-all
                      ${
                        activeModal.isDanger
                          ? "bg-rose-600 hover:bg-rose-500 shadow-rose-600/15"
                          : "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/15"
                      }`}
                  >
                    {isConfirming ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : null}
                    <span>{activeModal.confirmText || "Confirm"}</span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
}
