"use client";

import { PROFILE } from "@/data/portfolio";
import AmbientField3D from "./AmbientField3D";
import styles from "./HeroStage.module.css";

export default function HeroStage() {
  return (
    <section className={styles.hero} aria-label="Introduction">
      <AmbientField3D />

      <div className={`container ${styles.centerWrap}`}>
        <h1
          className={`disp ${styles.headline}`}
          data-build-piece="hero-h1"
          data-build-group="hero"
          data-build-mode="type"
        >
          <span>{PROFILE.headlineLines[0]}</span>
          <br />
          <span className="g">{PROFILE.headlineLines[1]}</span>
        </h1>

        <p
          className={styles.lead}
          data-build-piece="hero-lead"
          data-build-group="hero"
          data-build-mode="type"
        >
          {PROFILE.lead}
        </p>
      </div>
    </section>
  );
}
