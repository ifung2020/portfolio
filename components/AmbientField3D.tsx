"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import styles from "./AmbientField3D.module.css";

/**
 * Subtle warm architectural 3D contour terrain in Three.js.
 * Single-hue limestone + whisper botanical sage lines running smoothly at 60fps,
 * responding softly to pointer parallax and freezing cleanly under reduced motion.
 */
export default function AmbientField3D() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 2.9, 8.6);
    camera.lookAt(0, -0.2, 0);

    // Build layered sculptural topographic ribbon lines (single-hue stone + subtle sage)
    const lineCount = 26;
    const segments = 96;
    const width = 18;
    const depth = 9.5;

    const group = new THREE.Group();
    group.rotation.x = -0.14;
    group.position.y = -0.35;
    scene.add(group);

    interface RibbonLine {
      line: THREE.Line;
      geometry: THREE.BufferGeometry;
      material: THREE.LineBasicMaterial;
      zOffset: number;
      phase: number;
    }

    const ribbons: RibbonLine[] = [];

    for (let i = 0; i < lineCount; i++) {
      const t = i / (lineCount - 1);
      const z = (t - 0.5) * depth;
      const positions = new Float32Array(segments * 3);

      for (let s = 0; s < segments; s++) {
        const x = (s / (segments - 1) - 0.5) * width;
        positions[s * 3] = x;
        positions[s * 3 + 1] = 0;
        positions[s * 3 + 2] = z;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
      );

      // Crisp cool-neutral contours with subtle cobalt blue accent threads
      const isBrandAccent = i % 7 === 2;
      const edgeFade = Math.sin(t * Math.PI);
      const material = new THREE.LineBasicMaterial({
        color: isBrandAccent ? 0x5b84ff : 0xdcdcd6,
        transparent: true,
        opacity: (isBrandAccent ? 0.28 : 0.52) * (0.35 + edgeFade * 0.65),
      });

      const line = new THREE.Line(geometry, material);
      group.add(line);
      ribbons.push({
        line,
        geometry,
        material,
        zOffset: z,
        phase: t * Math.PI * 2.4,
      });
    }

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      targetPointer.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetPointer.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const resize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const updateWave = (elapsed: number) => {
      for (const ribbon of ribbons) {
        const attr = ribbon.geometry.getAttribute(
          "position"
        ) as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        const z = ribbon.zOffset;

        for (let s = 0; s < segments; s++) {
          const x = arr[s * 3];
          const primary =
            Math.sin(x * 0.34 + elapsed * 0.42 + ribbon.phase) * 0.52;
          const secondary =
            Math.cos(x * 0.19 - elapsed * 0.28 + z * 0.45) * 0.36;
          const swell =
            Math.sin((x + z) * 0.22 + elapsed * 0.18) * 0.24;
          arr[s * 3 + 1] = primary + secondary + swell;
        }
        attr.needsUpdate = true;
      }
    };

    resize();
    updateWave(1.2);
    renderer.render(scene, camera);

    let rafId = 0;
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = (now - start) * 0.001 + 1.2;

      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.04;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.04;

      group.rotation.y = currentPointer.x * 0.11;
      group.rotation.x = -0.14 + currentPointer.y * 0.05;

      updateWave(elapsed);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    if (!reducedMotion) {
      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      rafId = requestAnimationFrame(animate);
    }

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      for (const ribbon of ribbons) {
        ribbon.geometry.dispose();
        ribbon.material.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className={styles.field} aria-hidden="true">
      <div ref={hostRef} className={styles.canvasHost} />
      <div className={styles.edgeFade} />
    </div>
  );
}
