"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { DrawCheckmark } from "./MotionIcons";
import styles from "./ToastProvider.module.css";

interface ToastState {
  id: number;
  message: string;
}

interface ToastContextValue {
  showToast: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ id: Date.now(), message });
    timerRef.current = setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ToastContext.Provider value={{ showToast }}>
        {children}

        <div
          className={styles.viewport}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.id}
                className={styles.toast}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                }}
                exit={{
                  opacity: 0,
                  y: 8,
                  scale: 0.97,
                  transition: { duration: 0.13, ease: [0.32, 0, 0.67, 0] },
                }}
              >
                <span className={styles.iconWrap}>
                  <DrawCheckmark size={15} strokeWidth={2.3} />
                </span>
                <span className={styles.text}>{toast.message}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ToastContext.Provider>
    </MotionConfig>
  );
}
