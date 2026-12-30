"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "@base-ui/react/menu";
import { PROFILE } from "@/data/portfolio";
import { DrawCheckmark, ExternalArrow } from "./MotionIcons";
import { useToast } from "./ToastProvider";
import styles from "./SiteHeader.module.css";

interface SiteHeaderProps {
  compact?: boolean;
}

const LIVE_LINKS = [
  {
    label: "Run With Us 2026 WebAR",
    meta: "Live mobile AR app",
    href: "https://run-with-us-2026-ar-hk.web.app/",
  },
  {
    label: "WebAR Interactive Test Kit",
    meta: "12ft backdrop + QR standee",
    href: "https://run-with-us-2026-ar-hk.web.app/test-kit.html",
  },
  {
    label: "Offline Image Converter",
    meta: "Zero-upload React PWA",
    href: "https://ifung2020.github.io/ifungconvertor/",
  },
  {
    label: "GitHub Profile",
    meta: "github.com/ifung2020",
    href: PROFILE.github,
  },
];

export default function SiteHeader({ compact = false }: SiteHeaderProps) {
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

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        {/* Left tilted brand pill */}
        <Link
          href="/"
          className={styles.brandPill}
          data-build-piece="nav-brand"
          data-build-group="hero"
          data-build-mode="drag"
        >
          <span className={`disp ${styles.monogram}`}>SL</span>
          <span className={styles.brandName}>{PROFILE.name}</span>
        </Link>

        {/* Center crisp pill nav */}
        <nav
          className={styles.navPill}
          aria-label="Primary navigation"
          data-build-piece="nav-links"
          data-build-group="hero"
          data-build-mode="drag"
        >
          <Link href={compact ? "/#work" : "#work"} className={styles.navLink}>
            Work
          </Link>
          <Link
            href={compact ? "/#experience" : "#experience"}
            className={styles.navLink}
          >
            Experience
          </Link>
          <Link
            href={compact ? "/#contact" : "#contact"}
            className={styles.navLink}
          >
            Contact
          </Link>

          <Menu.Root>
            <Menu.Trigger className={styles.menuTrigger}>
              <span>Live demos</span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
                className={styles.chevron}
              >
                <path
                  d="M2.5 4.5L6 8L9.5 4.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Menu.Trigger>

            <Menu.Portal>
              <Menu.Positioner
                align="center"
                sideOffset={12}
                className={styles.positioner}
              >
                <Menu.Popup className={styles.menuPopup}>
                  {LIVE_LINKS.map((item) => (
                    <Menu.LinkItem
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.menuItem}
                    >
                      <span className={styles.menuItemCopy}>
                        <span className={styles.menuItemLabel}>{item.label}</span>
                        <span className={styles.menuItemMeta}>{item.meta}</span>
                      </span>
                      <ExternalArrow size={13} />
                    </Menu.LinkItem>
                  ))}
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </nav>

        {/* Right tilted action pill with tactile cobalt Copy button */}
        <div
          className={styles.actionPill}
          data-build-piece="nav-actions"
          data-build-group="hero"
          data-build-mode="drag"
        >
          <a
            href={PROFILE.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.resumeLink}
          >
            <span>Resume</span>
            <ExternalArrow size={12} />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className={`${styles.copyChip} ${copied ? styles.copyChipOk : ""}`}
            aria-label={`Copy ${PROFILE.email}`}
          >
            {copied ? (
              <>
                <DrawCheckmark size={13} strokeWidth={2.5} />
                <span>Copied</span>
              </>
            ) : (
              <span>Copy email</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
