"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./CursorCrewBuilder.module.css";

interface CrewMember {
  id: string;
  color: string;
}

const CREW: CrewMember[] = [
  { id: "c1", color: "#5B84FF" },
  { id: "c2", color: "#E5539B" },
  { id: "c3", color: "#7C5CFF" },
  { id: "c4", color: "#10A37F" },
  { id: "c5", color: "#F2711C" },
  { id: "c6", color: "#EAB308" },
];

type CursorShape = "arrow" | "crosshair" | "ibeam";
type DragCorner = "tl" | "tr" | "bl" | "br";

interface Point {
  x: number;
  y: number;
}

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

interface LoaderCursor {
  id: string;
  color: string;
  startX: number;
  startY: number;
  angle: number;
  radius: number;
  burstX: number;
  burstY: number;
}

interface PieceJob {
  id: string;
  el: HTMLElement;
  mode: "drag" | "type";
  dragCorner: DragCorner;
  crew: CrewMember;
  start: Point;
  cp1Bias: Point;
  cp2Bias: Point;
  exitDir: Point;
  delayMs: number;
  approachMs: number;
  settleMs: number;
  buildMs: number;
  fadeMs: number;
  exitMs: number;
  textNodes: TextSnapshot[];
  totalChars: number;
  charTimings: number[];
  startedAt: number;
  done: boolean;
}

interface WanderCursor {
  id: string;
  crew: CrewMember;
  zone: "topLeft" | "topRight" | "bottomRight";
  from: Point;
  to: Point;
  cp1: Point;
  cp2: Point;
  segStart: number;
  moveMs: number;
  pauseMs: number;
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function cubicBezier(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  t: number
): Point {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  return {
    x: uu * u * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + tt * t * p3.x,
    y: uu * u * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + tt * t * p3.y,
  };
}

function randomZonePoint(
  zone: WanderCursor["zone"],
  vw: number,
  vh: number
): Point {
  if (zone === "topLeft") {
    return { x: rand(vw * 0.04, vw * 0.16), y: rand(vh * 0.16, vh * 0.34) };
  }
  if (zone === "topRight") {
    return { x: rand(vw * 0.8, vw * 0.94), y: rand(vh * 0.16, vh * 0.36) };
  }
  return { x: rand(vw * 0.76, vw * 0.93), y: rand(vh * 0.7, vh * 0.88) };
}

function makeWanderSegment(
  from: Point,
  zone: WanderCursor["zone"],
  vw: number,
  vh: number,
  now: number
) {
  const to = randomZonePoint(zone, vw, vh);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const cp1 = {
    x: from.x + dx * rand(0.2, 0.45) + rand(-48, 48),
    y: from.y + dy * rand(0.2, 0.45) + rand(-42, 42),
  };
  const cp2 = {
    x: from.x + dx * rand(0.55, 0.85) + rand(-48, 48),
    y: from.y + dy * rand(0.55, 0.85) + rand(-42, 42),
  };
  return {
    from,
    to,
    cp1,
    cp2,
    segStart: now,
    moveMs: rand(2400, 4200),
    pauseMs: rand(650, 1900),
  };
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

function buildHumanCharTimings(snapshots: TextSnapshot[]): number[] {
  const full = snapshots.map((s) => s.fullText).join("");
  if (full.length === 0) return [];
  const weights: number[] = [];
  let sum = 0;
  for (let i = 0; i < full.length; i++) {
    const ch = full[i];
    let w = rand(0.55, 1.45);
    if (ch === " ") w *= rand(1.15, 1.9);
    else if (ch === "." || ch === "," || ch === "—" || ch === "·") {
      w *= rand(1.8, 2.8);
    }
    sum += w;
    weights.push(sum);
  }
  return weights.map((v) => v / sum);
}

function charsAtProgress(timings: number[], t: number): number {
  if (timings.length === 0) return 0;
  if (t >= 1) return timings.length;
  let lo = 0;
  let hi = timings.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (timings[mid] <= t) lo = mid + 1;
    else hi = mid;
  }
  return Math.max(1, lo);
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

function cornerCoords(
  rect: DOMRect,
  corner: DragCorner
): { start: Point; end: Point } {
  if (corner === "tr") {
    return {
      start: { x: rect.right, y: rect.top },
      end: { x: rect.left, y: rect.bottom },
    };
  }
  if (corner === "bl") {
    return {
      start: { x: rect.left, y: rect.bottom },
      end: { x: rect.right, y: rect.top },
    };
  }
  if (corner === "br") {
    return {
      start: { x: rect.right, y: rect.bottom },
      end: { x: rect.left, y: rect.top },
    };
  }
  return {
    start: { x: rect.left, y: rect.top },
    end: { x: rect.right, y: rect.bottom },
  };
}

function randomEntryPoint(rect: DOMRect, vw: number, vh: number): Point {
  const edge = Math.floor(Math.random() * 4);
  if (edge === 0) {
    return {
      x: -rand(28, 72),
      y: Math.max(20, Math.min(vh - 20, rect.top + rand(-220, 220))),
    };
  }
  if (edge === 1) {
    return {
      x: vw + rand(28, 72),
      y: Math.max(20, Math.min(vh - 20, rect.top + rand(-220, 220))),
    };
  }
  if (edge === 2) {
    return {
      x: Math.max(24, Math.min(vw - 24, rect.left + rand(-260, 260))),
      y: -rand(28, 64),
    };
  }
  return {
    x: Math.max(24, Math.min(vw - 24, rect.left + rand(-260, 260))),
    y: vh + rand(28, 64),
  };
}

function clearElementInline(el: HTMLElement) {
  el.style.clipPath = "";
  el.style.opacity = "";
  el.style.minHeight = "";
  el.style.minWidth = "";
}

function restoreElement(job: PieceJob) {
  clearElementInline(job.el);
  for (const snap of job.textNodes) {
    if (snap.node.textContent !== snap.fullText) {
      snap.node.textContent = snap.fullText;
    }
  }
}

export default function CursorCrewBuilder() {
  const [loaderPhase, setLoaderPhase] = useState<
    "scanning" | "converging" | "burst" | "done"
  >("scanning");
  const [cursors, setCursors] = useState<ActiveCursor[]>([]);
  const [boxes, setBoxes] = useState<ActiveBox[]>([]);

  const jobsRef = useRef<PieceJob[]>([]);
  const loaderCursorsRef = useRef<LoaderCursor[]>([]);
  const loaderStartRef = useRef<number>(0);
  const loaderActiveRef = useRef<boolean>(true);
  const builtElsRef = useRef<WeakSet<HTMLElement>>(new WeakSet());
  const primedElsRef = useRef<Set<HTMLElement>>(new Set());
  const crewCounterRef = useRef<number>(0);
  const lastCrewPosRef = useRef<Map<string, Point>>(new Map());
  const wandersRef = useRef<WanderCursor[]>([]);
  const ambientSinceRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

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
    for (const el of primedElsRef.current) {
      clearElementInline(el);
    }
    primedElsRef.current.clear();
    jobsRef.current = [];
    wandersRef.current = [];
    ambientSinceRef.current = null;
    setCursors([]);
    setBoxes([]);
  }, [stopLoop]);

  const startLoop = useCallback(() => {
    if (rafRef.current) return;

    const tick = (now: number) => {
      const nextCursors: ActiveCursor[] = [];
      const nextBoxes: ActiveBox[] = [];
      let anyJobAlive = false;

      // ---- Loading Screen Ring (cursors converge & orbit center SL icon, then burst out) ----
      if (loaderActiveRef.current) {
        const tMs = now - loaderStartRef.current;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const cx = vw * 0.5;
        const cy = vh * 0.5;

        const rushMs = 580;
        const orbitMs = 920;
        const burstMs = 440;

        for (const lc of loaderCursorsRef.current) {
          let x = lc.startX;
          let y = lc.startY;
          let opacity = 1;

          if (tMs < rushMs) {
            const p = easeOutCubic(tMs / rushMs);
            const targetX = cx + Math.cos(lc.angle) * lc.radius;
            const targetY = cy + Math.sin(lc.angle) * lc.radius;
            x = lc.startX + (targetX - lc.startX) * p;
            y = lc.startY + (targetY - lc.startY) * p;
          } else if (tMs < rushMs + orbitMs) {
            const op = (tMs - rushMs) / orbitMs;
            const spinAngle = lc.angle + op * Math.PI * 2.1;
            const pulseR = lc.radius * (0.94 + Math.sin(op * Math.PI) * 0.12);
            x = cx + Math.cos(spinAngle) * pulseR;
            y = cy + Math.sin(spinAngle) * pulseR;
          } else {
            const bp = easeOutCubic(
              Math.min(1, (tMs - rushMs - orbitMs) / burstMs)
            );
            const endAngle = lc.angle + Math.PI * 2.1;
            const fromX = cx + Math.cos(endAngle) * lc.radius;
            const fromY = cy + Math.sin(endAngle) * lc.radius;
            x = fromX + (lc.burstX - fromX) * bp;
            y = fromY + (lc.burstY - fromY) * bp;
            opacity = Math.max(0, 1 - bp * 1.15);
          }

          if (opacity > 0.02) {
            nextCursors.push({
              id: lc.id,
              color: lc.color,
              x,
              y,
              shape: "arrow",
              opacity,
            });
          }
        }

        if (tMs >= rushMs + orbitMs + burstMs) {
          loaderActiveRef.current = false;
          setLoaderPhase("done");
        }
      }

      // ---- Organic Slower Randomized Page Builder ----
      for (const job of jobsRef.current) {
        if (job.done) continue;

        if (!job.el.isConnected) {
          job.done = true;
          continue;
        }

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

        if (rect.bottom < -160 || rect.top > window.innerHeight + 280) {
          restoreElement(job);
          job.done = true;
          continue;
        }

        const totalEnd =
          job.approachMs + job.settleMs + job.buildMs + job.fadeMs + job.exitMs;

        if (elapsed >= totalEnd) {
          restoreElement(job);
          job.done = true;
          continue;
        }

        anyJobAlive = true;

        const corners = cornerCoords(rect, job.dragCorner);
        const targetStart =
          job.mode === "drag"
            ? corners.start
            : { x: rect.left + 2, y: rect.top + Math.min(22, rect.height * 0.45) };

        // Phase 1: Organic curved Bezier approach
        if (elapsed < job.approachMs) {
          const t = easeInOutCubic(elapsed / job.approachMs);
          const dx = targetStart.x - job.start.x;
          const dy = targetStart.y - job.start.y;
          const cp1 = {
            x: job.start.x + dx * 0.32 + job.cp1Bias.x,
            y: job.start.y + dy * 0.32 + job.cp1Bias.y,
          };
          const cp2 = {
            x: job.start.x + dx * 0.72 + job.cp2Bias.x,
            y: job.start.y + dy * 0.72 + job.cp2Bias.y,
          };
          const pos = cubicBezier(job.start, cp1, cp2, targetStart, t);
          lastCrewPosRef.current.set(job.crew.id, pos);

          nextCursors.push({
            id: job.id,
            color: job.crew.color,
            x: pos.x,
            y: pos.y,
            shape: "arrow",
            opacity: Math.min(1, t * 2.6),
          });
          continue;
        }

        // Phase 1b: Brief human settle beat before drawing/typing
        const afterApproach = elapsed - job.approachMs;
        if (afterApproach < job.settleMs) {
          lastCrewPosRef.current.set(job.crew.id, targetStart);
          nextCursors.push({
            id: job.id,
            color: job.crew.color,
            x: targetStart.x,
            y: targetStart.y,
            shape: job.mode === "drag" ? "crosshair" : "ibeam",
            opacity: 1,
          });
          continue;
        }

        // Phase 2: Building (multi-corner drag OR human-cadence typing)
        const buildElapsed = afterApproach - job.settleMs;
        if (buildElapsed <= job.buildMs) {
          const rawT = buildElapsed / job.buildMs;

          if (job.mode === "drag") {
            const p = easeInOutCubic(rawT);
            const curX = corners.start.x + (corners.end.x - corners.start.x) * p;
            const curY = corners.start.y + (corners.end.y - corners.start.y) * p;

            const boxLeft = Math.min(corners.start.x, curX);
            const boxTop = Math.min(corners.start.y, curY);
            const boxW = Math.max(4, Math.abs(curX - corners.start.x));
            const boxH = Math.max(4, Math.abs(curY - corners.start.y));

            const topInset = Math.max(0, ((boxTop - rect.top) / rect.height) * 100);
            const leftInset = Math.max(0, ((boxLeft - rect.left) / rect.width) * 100);
            const rightInset = Math.max(
              0,
              ((rect.right - (boxLeft + boxW)) / rect.width) * 100
            );
            const bottomInset = Math.max(
              0,
              ((rect.bottom - (boxTop + boxH)) / rect.height) * 100
            );

            job.el.style.opacity = "1";
            job.el.style.clipPath = `inset(${topInset.toFixed(2)}% ${rightInset.toFixed(2)}% ${bottomInset.toFixed(2)}% ${leftInset.toFixed(2)}%)`;

            lastCrewPosRef.current.set(job.crew.id, { x: curX, y: curY });

            nextBoxes.push({
              id: job.id,
              left: boxLeft,
              top: boxTop,
              width: boxW,
              height: boxH,
              labelW: Math.round(boxW),
              labelH: Math.round(boxH),
              opacity: 1,
              showGuides: true,
            });

            nextCursors.push({
              id: job.id,
              color: job.crew.color,
              x: curX,
              y: curY,
              shape: "crosshair",
              opacity: 1,
            });
          } else {
            job.el.style.opacity = "1";
            job.el.style.clipPath = "";
            const targetChars = charsAtProgress(job.charTimings, rawT);
            const caret = setTypedCharCount(job.textNodes, targetChars);
            const cx = caret ? caret.caretX + 3 : rect.left + 8;
            const cy = caret ? caret.caretY + caret.caretH * 0.5 : rect.top + 14;
            lastCrewPosRef.current.set(job.crew.id, { x: cx, y: cy });

            nextBoxes.push({
              id: job.id,
              left: rect.left - 4,
              top: rect.top - 2,
              width: rect.width + 8,
              height: rect.height + 4,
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
              color: job.crew.color,
              x: cx,
              y: cy,
              shape: "ibeam",
              opacity: 1,
            });
          }
          continue;
        }

        // Phase 3: Box fades out, cursor glides away in randomized direction
        restoreElement(job);
        const postElapsed = buildElapsed - job.buildMs;
        const boxOpacity = Math.max(0, 1 - postElapsed / job.fadeMs);
        const cursorOpacity =
          postElapsed < job.fadeMs
            ? 1
            : Math.max(0, 1 - (postElapsed - job.fadeMs) / job.exitMs);
        const drift = easeOutCubic(
          Math.min(1, postElapsed / (job.fadeMs + job.exitMs))
        );

        const releaseAnchor =
          job.mode === "drag"
            ? corners.end
            : { x: rect.right + 6, y: rect.bottom - 8 };
        const ex = releaseAnchor.x + job.exitDir.x * drift;
        const ey = releaseAnchor.y + job.exitDir.y * drift;
        lastCrewPosRef.current.set(job.crew.id, { x: ex, y: ey });

        if (boxOpacity > 0.01) {
          nextBoxes.push({
            id: job.id,
            left: job.mode === "type" ? rect.left - 4 : rect.left,
            top: job.mode === "type" ? rect.top - 2 : rect.top,
            width: job.mode === "type" ? rect.width + 8 : rect.width,
            height: job.mode === "type" ? rect.height + 4 : rect.height,
            labelW: Math.round(rect.width),
            labelH: Math.round(rect.height),
            opacity: boxOpacity,
            showGuides: false,
          });
        }

        if (cursorOpacity > 0.01) {
          nextCursors.push({
            id: job.id,
            color: job.crew.color,
            x: ex,
            y: ey,
            shape: "arrow",
            opacity: cursorOpacity,
          });
        }
      }

      if (!anyJobAlive && !loaderActiveRef.current) {
        jobsRef.current = [];
        const nearHero =
          window.scrollY < window.innerHeight * 0.55 && window.innerWidth >= 768;
        if (nearHero) {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          if (ambientSinceRef.current === null) {
            ambientSinceRef.current = now;
            const zones: WanderCursor["zone"][] = [
              "topLeft",
              "topRight",
              "bottomRight",
            ];
            wandersRef.current = zones.map((zone, i) => {
              const crew = CREW[i];
              const startPt = randomZonePoint(zone, vw, vh);
              const seg = makeWanderSegment(startPt, zone, vw, vh, now);
              return { id: `ambient-${crew.id}`, crew, zone, ...seg };
            });
          }

          const fadeIn = Math.min(1, (now - ambientSinceRef.current) / 700);
          const scrollFade = Math.max(0, 1 - window.scrollY / (vh * 0.48));

          for (const w of wandersRef.current) {
            const segElapsed = now - w.segStart;
            if (segElapsed >= w.moveMs + w.pauseMs) {
              const nextSeg = makeWanderSegment(w.to, w.zone, vw, vh, now);
              w.from = nextSeg.from;
              w.to = nextSeg.to;
              w.cp1 = nextSeg.cp1;
              w.cp2 = nextSeg.cp2;
              w.segStart = nextSeg.segStart;
              w.moveMs = nextSeg.moveMs;
              w.pauseMs = nextSeg.pauseMs;
            }
            const t = easeInOutCubic(Math.min(1, (now - w.segStart) / w.moveMs));
            const pos = cubicBezier(w.from, w.cp1, w.cp2, w.to, t);
            lastCrewPosRef.current.set(w.crew.id, pos);
            nextCursors.push({
              id: w.id,
              color: w.crew.color,
              x: pos.x,
              y: pos.y,
              shape: "arrow",
              opacity: fadeIn * scrollFade * 0.9,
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

  const launchElements = useCallback(
    (elements: HTMLElement[], baseGapMs: number, paceScale = 1, fromCenter = false) => {
      const valid = elements.filter((el) => {
        if (builtElsRef.current.has(el)) return false;
        const r = el.getBoundingClientRect();
        return r.width > 4 && r.height > 4;
      });
      if (valid.length === 0) return;

      const ordered = [...valid];
      if (ordered.length > 2) {
        for (let i = ordered.length - 1; i > 0; i--) {
          if (Math.random() < 0.55) {
            const j = Math.floor(Math.random() * (i + 1));
            [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
          }
        }
      }

      const now = performance.now();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dragCorners: readonly DragCorner[] = ["tl", "tr", "bl", "br"];

      let cumulativeDelay = 0;

      const newJobs: PieceJob[] = ordered.map((el, idx) => {
        builtElsRef.current.add(el);
        primedElsRef.current.delete(el);

        const crewIdx =
          crewCounterRef.current + Math.floor(rand(1, CREW.length));
        crewCounterRef.current = crewIdx;
        const crew = CREW[crewIdx % CREW.length];
        const id = el.dataset.buildPiece || `piece-${crewIdx}`;
        const rawMode = el.dataset.buildMode === "type" ? "type" : "drag";
        const rect = el.getBoundingClientRect();

        let start: Point;
        if (fromCenter) {
          const ang = (idx / Math.max(1, ordered.length)) * Math.PI * 2;
          start = {
            x: vw * 0.5 + Math.cos(ang) * 60,
            y: vh * 0.5 + Math.sin(ang) * 60,
          };
        } else {
          const prevPos = lastCrewPosRef.current.get(crew.id);
          const usePrev = prevPos && Math.random() < 0.45;
          start = usePrev ? prevPos : randomEntryPoint(rect, vw, vh);
        }

        const textNodes = rawMode === "type" ? collectTextNodes(el) : [];
        const totalChars = textNodes.reduce(
          (acc, n) => acc + n.fullText.length,
          0
        );
        const mode: "drag" | "type" =
          rawMode === "type" && totalChars > 0 ? "type" : "drag";
        const dragCorner: DragCorner =
          mode === "drag" ? pick(dragCorners) : "tl";

        if (mode === "drag") {
          el.style.clipPath = "inset(0 100% 100% 0)";
          el.style.opacity = "0";
        } else {
          el.style.minHeight = `${Math.ceil(rect.height)}px`;
          el.style.minWidth = `${Math.ceil(rect.width)}px`;
          setTypedCharCount(textNodes, 0);
          el.style.opacity = "1";
        }

        const charTimings = mode === "type" ? buildHumanCharTimings(textNodes) : [];

        if (idx > 0) {
          cumulativeDelay += rand(baseGapMs * 0.55, baseGapMs * 1.65);
        }

        const baseBuildMs =
          mode === "type"
            ? Math.min(1550, Math.max(760, totalChars * rand(19, 26)))
            : rand(760, 1180);

        const exitAngle = rand(0, Math.PI * 2);
        const exitDist = rand(28, 72);

        return {
          id: `${id}-${crewIdx}-${Math.round(now)}`,
          el,
          mode,
          dragCorner,
          crew,
          start,
          cp1Bias: { x: rand(-110, 110), y: rand(-90, 90) },
          cp2Bias: { x: rand(-95, 95), y: rand(-80, 80) },
          exitDir: {
            x: Math.cos(exitAngle) * exitDist,
            y: Math.sin(exitAngle) * exitDist,
          },
          delayMs: Math.min(cumulativeDelay, 980),
          approachMs: Math.round(rand(560, 940) * paceScale),
          settleMs: Math.round(rand(55, 140)),
          buildMs: Math.round(baseBuildMs * paceScale),
          fadeMs: Math.round(rand(260, 380)),
          exitMs: Math.round(rand(360, 560)),
          textNodes,
          totalChars,
          charTimings,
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
    if (reduced) {
      loaderActiveRef.current = false;
      const doneTimer = window.setTimeout(() => setLoaderPhase("done"), 0);
      return () => window.clearTimeout(doneTimer);
    }

    let cancelled = false;
    const timers: number[] = [];

    const observer = new IntersectionObserver(
      (entries) => {
        if (cancelled) return;
        const incoming: HTMLElement[] = [];
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            observer.unobserve(el);
            incoming.push(el);
          } else if (entry.boundingClientRect.bottom < 0) {
            observer.unobserve(el);
            builtElsRef.current.add(el);
            primedElsRef.current.delete(el);
            clearElementInline(el);
          }
        }
        if (incoming.length > 0) {
          launchElements(incoming, 140, 0.96, false);
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -24px 0px" }
    );

    const primeAndObserveScrollPieces = () => {
      const pieces = Array.from(
        document.querySelectorAll<HTMLElement>("[data-build-piece]")
      );
      for (const el of pieces) {
        if (el.dataset.buildGroup === "hero") continue;
        if (builtElsRef.current.has(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.9 && r.width > 4 && r.height > 4) {
          el.style.opacity = "0";
          primedElsRef.current.add(el);
        }
        observer.observe(el);
      }
    };

    const mutationObserver = new MutationObserver(() => {
      if (cancelled) return;
      const pieces = Array.from(
        document.querySelectorAll<HTMLElement>("[data-build-piece]")
      );
      const unbuiltVisible: HTMLElement[] = [];
      for (const el of pieces) {
        if (el.dataset.buildGroup === "hero" || builtElsRef.current.has(el)) {
          continue;
        }
        const r = el.getBoundingClientRect();
        if (
          r.width > 4 &&
          r.height > 4 &&
          r.top < window.innerHeight &&
          r.bottom > 0
        ) {
          unbuiltVisible.push(el);
        } else {
          observer.observe(el);
        }
      }
      if (unbuiltVisible.length > 0) {
        launchElements(unbuiltVisible, 120, 0.92, false);
      }
    });

    const startLoaderSequence = () => {
      if (cancelled) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const count = 14;

      loaderCursorsRef.current = Array.from({ length: count }, (_, i) => {
        const fromLeft = i % 2 === 0;
        const angle = (i / count) * Math.PI * 2;
        return {
          id: `loader-c-${i}`,
          color: CREW[i % CREW.length].color,
          startX: fromLeft ? -rand(30, 140) : vw + rand(30, 140),
          startY: rand(vh * 0.14, vh * 0.86),
          angle,
          radius: rand(56, 78),
          burstX: vw * 0.5 + Math.cos(angle) * (vw * 0.62),
          burstY: vh * 0.5 + Math.sin(angle) * (vh * 0.58),
        };
      });

      const heroPieces = Array.from(
        document.querySelectorAll<HTMLElement>(
          '[data-build-group="hero"][data-build-piece]'
        )
      );
      for (const el of heroPieces) {
        el.style.opacity = "0";
        primedElsRef.current.add(el);
      }
      primeAndObserveScrollPieces();

      loaderStartRef.current = performance.now();
      loaderActiveRef.current = true;
      setLoaderPhase("scanning");
      startLoop();

      timers.push(
        window.setTimeout(() => {
          if (!cancelled) setLoaderPhase("converging");
        }, 560)
      );

      timers.push(
        window.setTimeout(() => {
          if (cancelled) return;
          setLoaderPhase("burst");
          launchElements(heroPieces, 210, 1.05, true);
          mutationObserver.observe(document.body, {
            childList: true,
            subtree: true,
          });
        }, 1480)
      );
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startLoaderSequence).catch(startLoaderSequence);
    } else {
      startLoaderSequence();
    }

    const handleReplay = () => {
      for (const t of timers) window.clearTimeout(t);
      timers.length = 0;
      restoreAll();
      observer.disconnect();
      mutationObserver.disconnect();
      builtElsRef.current = new WeakSet<HTMLElement>();
      lastCrewPosRef.current.clear();
      crewCounterRef.current = 0;
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      timers.push(window.setTimeout(startLoaderSequence, 80));
    };

    window.addEventListener("replay-cursor-build", handleReplay);

    return () => {
      cancelled = true;
      for (const t of timers) window.clearTimeout(t);
      observer.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("replay-cursor-build", handleReplay);
      loaderActiveRef.current = false;
      builtElsRef.current = new WeakSet<HTMLElement>();
      restoreAll();
    };
  }, [launchElements, restoreAll, startLoop]);

  return (
    <>
      {/* Full-viewport Loading Page (SL badge + orbiting cursor ring, zero HUD bar) */}
      {loaderPhase !== "done" && (
        <div
          className={`${styles.loaderScreen} ${
            loaderPhase === "burst" ? styles.loaderBursting : ""
          }`}
          aria-hidden="true"
        >
          <div
            className={`${styles.loaderBadge} ${
              loaderPhase === "converging" ? styles.loaderBadgePulse : ""
            } ${loaderPhase === "burst" ? styles.loaderBadgeExit : ""}`}
          >
            <span className={`disp ${styles.loaderMonogram}`}>SL</span>
          </div>
        </div>
      )}

      {(cursors.length > 0 || boxes.length > 0) && (
        <div className={styles.overlay} aria-hidden="true">
          {/* Clean Soft-Blue Figma Selection Frames, Dashed Alignment Guides & Dimension Pills */}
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
                  <span
                    className={styles.guideH}
                    style={{ top: `${box.top}px` }}
                  />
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

          {/* Clean Nameless Multiplayer Vector Cursors */}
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
            </div>
          ))}
        </div>
      )}
    </>
  );
}
