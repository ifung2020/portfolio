"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./CursorCrewBuilder.module.css";

interface CrewMember {
  id: string;
  name: string;
  color: string;
}

const CREW: CrewMember[] = [
  { id: "steven", name: "Steven", color: "#5B84FF" },
  { id: "webar", name: "WebAR", color: "#E5539B" },
  { id: "unity", name: "Unity", color: "#7C5CFF" },
  { id: "ops", name: "Ops", color: "#10A37F" },
  { id: "ui", name: "UI", color: "#F2711C" },
  { id: "3d", name: "3D", color: "#EAB308" },
];

type CursorShape = "arrow" | "crosshair" | "ibeam";

interface ActiveBox {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
  labelW: number;
  labelH: number;
  opacity: number;
  showGuides: boolean;
  caretX?: number;
  caretY?: number;
  caretH?: number;
}

interface ActiveCursor {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
  shape: CursorShape;
  opacity: number;
}

interface TextSnapshot {
  node: Text;
  fullText: string;
}

interface PieceJob {
  id: string;
  el: HTMLElement;
  mode: "drag" | "type";
  crew: CrewMember;
  startX: number;
  startY: number;
  delayMs: number;
  approachMs: number;
  buildMs: number;
  fadeMs: number;
  textNodes: TextSnapshot[];
  totalChars: number;
  startedAt: number;
  done: boolean;
}

interface AmbientDrifter {
  crew: CrewMember;
  anchorXRatio: number;
  anchorYRatio: number;
  radiusX: number;
  radiusY: number;
  speedX: number;
  speedY: number;
  phase: number;
}

const AMBIENT_DRIFTERS: AmbientDrifter[] = [
  {
    crew: CREW[0],
    anchorXRatio: 0.09,
    anchorYRatio: 0.23,
    radiusX: 18,
    radiusY: 14,
    speedX: 0.42,
    speedY: 0.31,
    phase: 0.4,
  },
  {
    crew: CREW[1],
    anchorXRatio: 0.86,
    anchorYRatio: 0.23,
    radiusX: 20,
    radiusY: 16,
    speedX: 0.36,
    speedY: 0.46,
    phase: 2.1,
  },
  {
    crew: CREW[2],
    anchorXRatio: 0.83,
    anchorYRatio: 0.81,
    radiusX: 24,
    radiusY: 16,
    speedX: 0.33,
    speedY: 0.27,
    phase: 4.2,
  },
];

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

function easeInOutQuad(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 2 * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 2) / 2;
}

function collectTextNodes(el: HTMLElement): TextSnapshot[] {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const list: TextSnapshot[] = [];
  let current = walker.nextNode();
  while (current) {
    const textNode = current as Text;
    if (textNode.textContent && textNode.textContent.length > 0) {
      list.push({ node: textNode, fullText: textNode.textContent });
    }
    current = walker.nextNode();
  }
  return list;
}

function setTypedCharCount(
  snapshots: TextSnapshot[],
  count: number
): { caretX: number; caretY: number; caretH: number } | null {
  let remaining = count;
  let lastNode: Text | null = null;
  let lastOffset = 0;

  for (const snap of snapshots) {
    const len = snap.fullText.length;
    if (remaining >= len) {
      if (snap.node.textContent !== snap.fullText) {
        snap.node.textContent = snap.fullText;
      }
      remaining -= len;
      lastNode = snap.node;
      lastOffset = len;
    } else if (remaining > 0) {
      const slice = snap.fullText.slice(0, remaining);
      if (snap.node.textContent !== slice) {
        snap.node.textContent = slice;
      }
      lastNode = snap.node;
      lastOffset = remaining;
      remaining = 0;
    } else {
      if (snap.node.textContent !== "") {
        snap.node.textContent = "";
      }
    }
  }

  if (lastNode && lastOffset > 0) {
    try {
      const range = document.createRange();
      range.setStart(lastNode, Math.max(0, lastOffset - 1));
      range.setEnd(lastNode, lastOffset);
      const rects = range.getClientRects();
      const rect = rects[rects.length - 1];
      if (rect && rect.height > 0) {
        return {
          caretX: rect.right,
          caretY: rect.top,
          caretH: rect.height,
        };
      }
    } catch {
      return null;
    }
  }
  return null;
}

function restoreElement(job: PieceJob) {
  job.el.style.clipPath = "";
  job.el.style.opacity = "";
  job.el.style.minHeight = "";
  job.el.style.minWidth = "";
  for (const snap of job.textNodes) {
    if (snap.node.textContent !== snap.fullText) {
      snap.node.textContent = snap.fullText;
    }
  }
}

export default function CursorCrewBuilder() {
  const [cursors, setCursors] = useState<ActiveCursor[]>([]);
  const [boxes, setBoxes] = useState<ActiveBox[]>([]);

  const jobsRef = useRef<PieceJob[]>([]);
  const builtGroupsRef = useRef<Set<string>>(new Set());
  const rafRef = useRef<number>(0);
  const ambientSinceRef = useRef<number | null>(null);

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const restoreAll = useCallback(() => {
    stopLoop();
    for (const job of jobsRef.current) {
      restoreElement(job);
    }
    jobsRef.current = [];
    ambientSinceRef.current = null;
    setCursors([]);
    setBoxes([]);
  }, [stopLoop]);

  const startLoop = useCallback(() => {
    if (rafRef.current) return;

    const tick = (now: number) => {
      const activeJobs = jobsRef.current;
      const nextCursors: ActiveCursor[] = [];
      const nextBoxes: ActiveBox[] = [];
      let anyJobAlive = false;

      for (const job of activeJobs) {
        if (job.done) continue;

        const elapsed = now - job.startedAt - job.delayMs;
        if (elapsed < 0) {
          anyJobAlive = true;
          continue;
        }

        const rect = job.el.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) {
          restoreElement(job);
          job.done = true;
          continue;
        }

        const totalEnd = job.approachMs + job.buildMs + job.fadeMs + 340;

        if (elapsed >= totalEnd) {
          restoreElement(job);
          job.done = true;
          continue;
        }

        anyJobAlive = true;

        // Phase 1: Cursor approaches top-left of element
        if (elapsed < job.approachMs) {
          const p = easeOutCubic(elapsed / job.approachMs);
          const cx = job.startX + (rect.left - job.startX) * p;
          const cy =
            job.startY +
            (rect.top - job.startY) * p -
            Math.sin(p * Math.PI) * 28;

          nextCursors.push({
            id: job.id,
            name: job.crew.name,
            color: job.crew.color,
            x: cx,
            y: cy,
            shape: "arrow",
            opacity: Math.min(1, p * 2.4),
          });
          continue;
        }

        // Phase 2: Building (drag corner-to-corner OR type character-by-character)
        const buildElapsed = elapsed - job.approachMs;
        if (buildElapsed <= job.buildMs) {
          const rawT = buildElapsed / job.buildMs;
          const p = job.mode === "drag" ? easeInOutQuad(rawT) : rawT;

          if (job.mode === "drag") {
            const curW = Math.max(4, rect.width * p);
            const curH = Math.max(4, rect.height * p);
            const rightInset = Math.max(0, (1 - p) * 100);
            const bottomInset = Math.max(0, (1 - p) * 100);
            job.el.style.opacity = "1";
            job.el.style.clipPath = `inset(0 ${rightInset.toFixed(2)}% ${bottomInset.toFixed(2)}% 0)`;

            nextBoxes.push({
              id: job.id,
              left: rect.left,
              top: rect.top,
              width: curW,
              height: curH,
              labelW: Math.round(curW),
              labelH: Math.round(curH),
              opacity: 1,
              showGuides: true,
            });

            nextCursors.push({
              id: job.id,
              name: job.crew.name,
              color: job.crew.color,
              x: rect.left + curW,
              y: rect.top + curH,
              shape: "crosshair",
              opacity: 1,
            });
          } else {
            job.el.style.opacity = "1";
            job.el.style.clipPath = "";
            const targetChars = Math.max(
              1,
              Math.ceil(job.totalChars * easeOutCubic(Math.min(1, rawT * 1.03)))
            );
            const caret = setTypedCharCount(job.textNodes, targetChars);
            const cx = caret ? caret.caretX + 3 : rect.left + 8;
            const cy = caret ? caret.caretY + caret.caretH * 0.5 : rect.top + 16;

            nextBoxes.push({
              id: job.id,
              left: rect.left - 5,
              top: rect.top - 3,
              width: rect.width + 10,
              height: rect.height + 6,
              labelW: Math.round(rect.width),
              labelH: Math.round(rect.height),
              opacity: 1,
              showGuides: true,
              caretX: caret?.caretX,
              caretY: caret?.caretY,
              caretH: caret?.caretH,
            });

            nextCursors.push({
              id: job.id,
              name: job.crew.name,
              color: job.crew.color,
              x: cx,
              y: cy,
              shape: "ibeam",
              opacity: 1,
            });
          }
          continue;
        }

        // Phase 3: Finalized element — box fades out snappily, cursor releases smoothly
        restoreElement(job);
        const postElapsed = buildElapsed - job.buildMs;
        const boxOpacity = Math.max(0, 1 - postElapsed / job.fadeMs);
        const cursorOpacity =
          postElapsed < job.fadeMs
            ? 1
            : Math.max(0, 1 - (postElapsed - job.fadeMs) / 340);
        const drift = easeOutCubic(Math.min(1, postElapsed / (job.fadeMs + 340)));

        if (boxOpacity > 0.01) {
          nextBoxes.push({
            id: job.id,
            left: job.mode === "type" ? rect.left - 5 : rect.left,
            top: job.mode === "type" ? rect.top - 3 : rect.top,
            width: job.mode === "type" ? rect.width + 10 : rect.width,
            height: job.mode === "type" ? rect.height + 6 : rect.height,
            labelW: Math.round(rect.width),
            labelH: Math.round(rect.height),
            opacity: boxOpacity,
            showGuides: false,
          });
        }

        if (cursorOpacity > 0.01) {
          nextCursors.push({
            id: job.id,
            name: job.crew.name,
            color: job.crew.color,
            x: rect.right + 12 + drift * 26,
            y: rect.bottom + 8 + drift * 18,
            shape: "arrow",
            opacity: cursorOpacity,
          });
        }
      }

      if (!anyJobAlive) {
        jobsRef.current = [];
        // Ambient crew drift while visitor is on the hero viewport (top ~55% of first screen)
        const nearHero = window.scrollY < window.innerHeight * 0.55 && window.innerWidth >= 768;
        if (nearHero) {
          if (ambientSinceRef.current === null) {
            ambientSinceRef.current = now;
          }
          const t = (now - ambientSinceRef.current) * 0.001;
          const fadeIn = Math.min(1, t / 0.55);
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const scrollFade = Math.max(0, 1 - window.scrollY / (vh * 0.48));

          for (const d of AMBIENT_DRIFTERS) {
            nextCursors.push({
              id: `ambient-${d.crew.id}`,
              name: d.crew.name,
              color: d.crew.color,
              x: vw * d.anchorXRatio + Math.sin(t * d.speedX + d.phase) * d.radiusX,
              y: vh * d.anchorYRatio + Math.cos(t * d.speedY + d.phase) * d.radiusY,
              shape: "arrow",
              opacity: fadeIn * scrollFade * 0.92,
            });
          }
        }
      } else {
        ambientSinceRef.current = null;
      }

      setBoxes(nextBoxes);
      setCursors(nextCursors);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const triggerGroup = useCallback(
    (groupName: string) => {
      if (builtGroupsRef.current.has(groupName)) return;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reduced) {
        builtGroupsRef.current.add(groupName);
        return;
      }

      const elements = Array.from(
        document.querySelectorAll<HTMLElement>(
          `[data-build-group="${groupName}"][data-build-piece]`
        )
      ).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 4 && r.height > 4;
      });

      if (elements.length === 0) return;
      builtGroupsRef.current.add(groupName);

      const now = performance.now();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const newJobs: PieceJob[] = elements.map((el, idx) => {
        const id = el.dataset.buildPiece || `${groupName}-${idx}`;
        const mode: "drag" | "type" =
          el.dataset.buildMode === "type" ? "type" : "drag";
        const crew = CREW[idx % CREW.length];
        const rect = el.getBoundingClientRect();

        const fromLeft = idx % 2 === 0;
        const startX = fromLeft ? -40 : vw + 40;
        const startY = Math.max(
          28,
          Math.min(vh - 28, rect.top + ((idx % 3) - 1) * 96)
        );

        const textNodes = mode === "type" ? collectTextNodes(el) : [];
        const totalChars = textNodes.reduce(
          (acc, n) => acc + n.fullText.length,
          0
        );

        if (mode === "drag") {
          el.style.clipPath = "inset(0 100% 100% 0)";
          el.style.opacity = "0";
        } else if (totalChars > 0) {
          el.style.minHeight = `${Math.ceil(rect.height)}px`;
          el.style.minWidth = `${Math.ceil(rect.width)}px`;
          setTypedCharCount(textNodes, 0);
          el.style.opacity = "1";
        }

        return {
          id: `${groupName}-${id}-${Math.round(now)}`,
          el,
          mode: mode === "type" && totalChars > 0 ? "type" : "drag",
          crew,
          startX,
          startY,
          delayMs: idx * 175,
          approachMs: 440 + (idx % 3) * 55,
          buildMs:
            mode === "type"
              ? Math.min(1050, Math.max(620, totalChars * 18))
              : 620 + (idx % 2) * 90,
          fadeMs: 280,
          textNodes,
          totalChars,
          startedAt: now,
          done: false,
        };
      });

      jobsRef.current = [...jobsRef.current, ...newJobs];
      startLoop();
    },
    [startLoop]
  );

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    let cancelled = false;
    let initTimer: number | undefined;

    const kickHero = () => {
      if (cancelled) return;
      initTimer = window.setTimeout(() => {
        if (!cancelled) triggerGroup("hero");
      }, 180);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(kickHero).catch(kickHero);
    } else {
      kickHero();
    }

    const scrollGroups = ["work", "experience", "footer"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const grp = (entry.target as HTMLElement).dataset.buildTrigger;
            if (grp) {
              triggerGroup(grp);
              observer.unobserve(entry.target);
            }
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    const targets: HTMLElement[] = [];
    for (const grp of scrollGroups) {
      const anchor = document.querySelector<HTMLElement>(
        `[data-build-group="${grp}"]`
      );
      if (anchor) {
        anchor.dataset.buildTrigger = grp;
        observer.observe(anchor);
        targets.push(anchor);
      }
    }

    const handleReplay = () => {
      restoreAll();
      builtGroupsRef.current.clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.setTimeout(() => {
        triggerGroup("hero");
        for (const t of targets) {
          observer.observe(t);
        }
      }, 420);
    };

    window.addEventListener("replay-cursor-build", handleReplay);

    return () => {
      cancelled = true;
      if (initTimer !== undefined) window.clearTimeout(initTimer);
      observer.disconnect();
      window.removeEventListener("replay-cursor-build", handleReplay);
      builtGroupsRef.current.clear();
      restoreAll();
    };
  }, [triggerGroup, restoreAll]);

  if (cursors.length === 0 && boxes.length === 0) return null;

  return (
    <div className={styles.overlay} aria-hidden="true">
      {/* Figma-style Selection Frames, Dotted Alignment Guides & Pixel Dimension Badges */}
      {boxes.map((box) => (
        <div key={box.id} style={{ opacity: box.opacity }}>
          {box.showGuides && (
            <>
              <span
                className={styles.guideV}
                style={{ left: `${box.left}px` }}
              />
              <span
                className={styles.guideV}
                style={{ left: `${box.left + box.width}px` }}
              />
              <span className={styles.guideH} style={{ top: `${box.top}px` }} />
              <span
                className={styles.guideH}
                style={{ top: `${box.top + box.height}px` }}
              />
            </>
          )}

          <div
            className={styles.selectionBox}
            style={{
              transform: `translate3d(${box.left}px, ${box.top}px, 0)`,
              width: `${box.width}px`,
              height: `${box.height}px`,
            }}
          >
            <span className={`${styles.handle} ${styles.hTL}`} />
            <span className={`${styles.handle} ${styles.hTR}`} />
            <span className={`${styles.handle} ${styles.hBL}`} />
            <span className={`${styles.handle} ${styles.hBR}`} />

            <span className={`num ${styles.dimBadge}`}>
              {box.labelW} × {box.labelH}
            </span>
          </div>

          {typeof box.caretX === "number" &&
            typeof box.caretY === "number" &&
            typeof box.caretH === "number" && (
              <span
                className={styles.caret}
                style={{
                  transform: `translate3d(${box.caretX}px, ${box.caretY}px, 0)`,
                  height: `${box.caretH}px`,
                }}
              />
            )}
        </div>
      ))}

      {/* Multiplayer Animated Vector Cursors + Colored Name Tags */}
      {cursors.map((c) => (
        <div
          key={c.id}
          className={styles.cursorWrap}
          style={{
            transform: `translate3d(${c.x}px, ${c.y}px, 0)`,
            opacity: c.opacity,
          }}
        >
          {c.shape === "crosshair" ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              className={styles.crosshairIcon}
            >
              <path
                d="M10 2V18M2 10H18"
                stroke="#ffffff"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path
                d="M10 2V18M2 10H18"
                stroke={c.color}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          ) : c.shape === "ibeam" ? (
            <svg
              width="16"
              height="22"
              viewBox="0 0 16 22"
              fill="none"
              className={styles.ibeamIcon}
            >
              <path
                d="M4 3H12M4 19H12M8 3V19"
                stroke="#ffffff"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <path
                d="M4 3H12M4 19H12M8 3V19"
                stroke={c.color}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              className={styles.arrowIcon}
            >
              <path
                d="M3.5 2.5L17.8 9.8L11.1 11.8L8.4 18.4L3.5 2.5Z"
                fill={c.color}
                stroke="#ffffff"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            </svg>
          )}

          <span
            className={styles.nameTag}
            style={{ backgroundColor: c.color }}
          >
            {c.name}
          </span>
        </div>
      ))}
    </div>
  );
}
