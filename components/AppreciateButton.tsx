"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { useToast } from "./ToastProvider";
import styles from "./AppreciateButton.module.css";

interface AppreciateButtonProps {
  projectId: string;
  projectTitle: string;
}

const LIKE_EVENT = "steven-portfolio-like-change";

function subscribeLike(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LIKE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LIKE_EVENT, callback);
  };
}

export default function AppreciateButton({
  projectId,
  projectTitle,
}: AppreciateButtonProps) {
  const storageKey = `steven-portfolio-like:${projectId}`;
  const getSnapshot = useCallback(() => {
    try {
      return window.localStorage.getItem(storageKey) === "1";
    } catch {
      return false;
    }
  }, [storageKey]);

  const liked = useSyncExternalStore(subscribeLike, getSnapshot, () => false);
  const [burstKey, setBurstKey] = useState(0);
  const { showToast } = useToast();

  const toggleLike = () => {
    const next = !liked;
    if (next) {
      setBurstKey((k) => k + 1);
      showToast(`Appreciated ${projectTitle}`);
    }
    try {
      if (next) {
        window.localStorage.setItem(storageKey, "1");
      } else {
        window.localStorage.removeItem(storageKey);
      }
      window.dispatchEvent(new Event(LIKE_EVENT));
    } catch {
      // ignore storage failure
    }
  };

  return (
    <motion.button
      type="button"
      onClick={toggleLike}
      aria-pressed={liked}
      aria-label={liked ? `Remove appreciation for ${projectTitle}` : `Appreciate ${projectTitle}`}
      className={`${styles.btn} ${liked ? styles.btnLiked : ""}`}
      whileTap={{ scale: 0.94 }}
      transition={{ type: "spring", stiffness: 520, damping: 28 }}
    >
      <span className={styles.iconWrap}>
        {liked && (
          <motion.span
            key={burstKey}
            className={styles.ring}
            aria-hidden="true"
            initial={{ scale: 0.5, opacity: 0.7 }}
            animate={{ scale: 2.1, opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
        <motion.svg
          width="15"
          height="15"
          viewBox="0 0 20 20"
          fill={liked ? "currentColor" : "none"}
          aria-hidden="true"
          animate={liked ? { scale: [1, 1.32, 0.94, 1] } : { scale: 1 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        >
          <path
            d="M10 17.2s-6.4-4.1-6.4-8.8A3.6 3.6 0 0 1 10 5.9a3.6 3.6 0 0 1 6.4 2.5c0 4.7-6.4 8.8-6.4 8.8Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </span>
      <span>{liked ? "Appreciated" : "Appreciate"}</span>
    </motion.button>
  );
}
