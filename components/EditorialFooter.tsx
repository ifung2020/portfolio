"use client";

import { useState } from "react";
import Link from "next/link";
import { PROFILE, PROJECTS } from "@/data/portfolio";
import { DrawCheckmark, ExpandArrow, ExternalArrow } from "./MotionIcons";
import { useToast } from "./ToastProvider";
import styles from "./EditorialFooter.module.css";

export default function EditorialFooter({
  surface = "muted",
}: {
  surface?: "muted" | "white";
}) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      showToast(`Copied ${PROFILE.email}`);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      className={styles.footerOuter}
      style={{ backgroundColor: surface === "white" ? "var(--bg)" : "var(--p1)" }}
    >
      <footer className={styles.footer} id="contact" aria-label="Contact and links">
        <div className="container">
          <div className={styles.topRow}>
            <div className={styles.headlineCol}>
              <h2
                className={`disp ${styles.headline}`}
                data-build-piece="footer-headline"
                data-build-group="footer"
                data-build-mode="type"
              >
                Available for engineering,
                <br />
                <span className={styles.headlineSoft}>
                  XR, and operations roles.
                </span>
              </h2>
              <p
                className={styles.subcopy}
                data-build-piece="footer-subcopy"
                data-build-group="footer"
                data-build-mode="type"
              >
                Based in Hong Kong. Happy to walk through any WebAR, Unity VR,
                or automation pipeline live.
              </p>
            </div>

            <div
              className={styles.topBtns}
              data-build-piece="footer-topbtns"
              data-build-group="footer"
              data-build-mode="drag"
            >
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("replay-cursor-build"))
                }
                className={styles.topBtn}
              >
                Replay build ↻
              </button>
              <button
                type="button"
                onClick={scrollToTop}
                className={styles.topBtn}
              >
                Back to top ↑
              </button>
            </div>
          </div>

          <div
            className={styles.actionRow}
            data-build-piece="footer-actions"
            data-build-group="footer"
            data-build-mode="drag"
          >
            <a
              href={`mailto:${PROFILE.email}`}
              className={`sticker-pill arrow-link ${styles.limeSticker}`}
            >
              <span>Email Steven</span>
              <ExpandArrow size={15} />
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className={`sticker-pill ${copied ? styles.copiedSticker : ""}`}
              aria-label={`Copy ${PROFILE.email}`}
            >
              {copied ? (
                <>
                  <DrawCheckmark size={14} strokeWidth={2.5} />
                  <span>Copied address</span>
                </>
              ) : (
                <span>Copy {PROFILE.email}</span>
              )}
            </button>

            <a
              href={PROFILE.cvPath}
              target="_blank"
              rel="noopener noreferrer"
              className="sticker-pill arrow-link"
            >
              <span>Resume PDF</span>
              <ExternalArrow size={13} />
            </a>

            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="sticker-pill arrow-link"
            >
              <span>GitHub</span>
              <ExternalArrow size={13} />
            </a>

            <a
              href="https://run-with-us-2026-ar-hk.web.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="sticker-pill arrow-link"
            >
              <span>Run With Us WebAR</span>
              <ExternalArrow size={13} />
            </a>
          </div>

          <div className={styles.colophon}>
            <span
              className={styles.colLeft}
              data-build-piece="footer-col-left"
              data-build-group="footer"
              data-build-mode="type"
            >
              {PROFILE.name} — {PROFILE.location}
            </span>

            <nav
              className={styles.colCases}
              aria-label="Case study index"
              data-build-piece="footer-col-cases"
              data-build-group="footer"
              data-build-mode="drag"
            >
              {PROJECTS.slice(0, 4).map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className={styles.colLink}
                >
                  {project.short}
                </Link>
              ))}
            </nav>

            <span
              className={`num ${styles.colRight}`}
              data-build-piece="footer-col-year"
              data-build-group="footer"
              data-build-mode="type"
            >
              2026
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
