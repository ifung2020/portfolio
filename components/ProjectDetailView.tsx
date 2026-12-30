"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { ProjectItem } from "@/data/portfolio";
import SiteHeader from "./SiteHeader";
import EditorialFooter from "./EditorialFooter";
import AppreciateButton from "./AppreciateButton";
import { ExpandArrow, ExternalArrow } from "./MotionIcons";
import styles from "./ProjectDetailView.module.css";

interface ProjectDetailViewProps {
  project: ProjectItem;
  index: number;
  total: number;
  prevProject: ProjectItem;
  nextProject: ProjectItem;
}

export default function ProjectDetailView({
  project,
  prevProject,
  nextProject,
}: ProjectDetailViewProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const images = project.images;
  const safeScene = images.length > 0 ? sceneIdx % images.length : 0;

  return (
    <div className={styles.page}>
      <SiteHeader compact />

      <main className={`container ${styles.main}`}>
        {/* Quiet Breadcrumb Return */}
        <div className={styles.backRow}>
          <Link href="/#work" className={`arrow-link ${styles.backLink}`}>
            <span>← All selected work</span>
          </Link>
          <span className={`num ${styles.metaStamp}`}>
            {project.client} · {project.year}
          </span>
        </div>

        {/* Editorial Hero Header */}
        <header className={styles.heroGrid}>
          <h1 className={`disp ${styles.title}`}>{project.title}</h1>

          <div className={styles.heroAside}>
            <p className={styles.tagline}>{project.tagline}</p>
            <p className={styles.role}>{project.role}</p>

            <div className={styles.ctaRow}>
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary arrow-link"
                >
                  <span>{project.demoLabel || "Launch live app"}</span>
                  <ExternalArrow size={14} />
                </a>
              )}
              {project.secondaryUrl && (
                <a
                  href={project.secondaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tonal arrow-link"
                >
                  <span>{project.secondaryLabel || "Test Kit"}</span>
                  <ExternalArrow size={14} />
                </a>
              )}
              <AppreciateButton
                projectId={project.id}
                projectTitle={project.short}
              />
            </div>
          </div>
        </header>

        {/* Tonal Specification Strip (slashed-zero tabular numerals, zero 1px borders) */}
        <section className={styles.metricsRow} aria-label="Project specifications">
          {project.metrics.map((metric) => (
            <div key={metric.label} className={styles.metricTile}>
              <span className={styles.metricLabel}>{metric.label}</span>
              <span className={`num ${styles.metricValue}`}>{metric.value}</span>
            </div>
          ))}
        </section>

        {/* Main Visual Stage + Thumbnails */}
        <section className={styles.visualSection} aria-label="Project visuals">
          <div className={styles.stageMat}>
            <div className={styles.stageFrame}>
            {images.length > 0 ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={images[safeScene]}
                  className={styles.stageInner}
                  initial={{ opacity: 0, scale: 1.015 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                  }}
                  exit={{
                    opacity: 0,
                    transition: { duration: 0.14, ease: [0.32, 0, 0.67, 0] },
                  }}
                >
                  <Image
                    src={images[safeScene]}
                    alt={`${project.title} — view ${safeScene + 1}`}
                    fill
                    priority
                    sizes="(max-width: 1360px) 94vw, 1280px"
                    className={
                      project.imageFit === "contain"
                        ? styles.imgContain
                        : styles.imgCover
                    }
                  />
                </motion.div>
              </AnimatePresence>
            ) : (
              <div className={styles.specimenStage}>
                <span className={`disp ${styles.specimenHeadline}`}>
                  {project.short}
                </span>
                <p className={styles.specimenSub}>
                  {project.tags.join(" · ")}
                </p>
              </div>
            )}
          </div>
          </div>

          {images.length > 1 && (
            <div className={styles.thumbRow} aria-label="Gallery thumbnails">
              {images.map((img, idx) => {
                const active = idx === safeScene;
                return (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setSceneIdx(idx)}
                    aria-label={`View frame ${idx + 1}`}
                    aria-current={active ? "true" : undefined}
                    className={`${styles.thumbBtn} ${
                      active ? styles.thumbBtnActive : ""
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${project.title} thumbnail ${idx + 1}`}
                      fill
                      loading="lazy"
                      sizes="136px"
                      className={styles.imgCover}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Narrative Overview + Split Challenge & Architecture */}
        <section className={styles.editorialSection} aria-label="Project architecture">
          <p className={styles.overview}>{project.overview}</p>

          <div className={styles.splitColumns}>
            <div className={styles.narrativeCol}>
              <h2 className={`disp ${styles.colHeading}`}>
                The <span className="g">bottleneck</span>
              </h2>
              <p className={styles.colBody}>{project.challenge}</p>
            </div>

            <div className={styles.narrativeCol}>
              <h2 className={`disp ${styles.colHeading}`}>
                The <span className="g">architecture</span>
              </h2>
              <p className={styles.colBody}>{project.solution}</p>
            </div>
          </div>
        </section>

        {/* Deliverables Grid */}
        <section className={styles.deliverablesSection} aria-label="What was built">
          <div className={styles.deliverablesHead}>
            <h2 className={`disp ${styles.sectionHeading}`}>
              What was <span className="g">built</span>
            </h2>
            <p className={`num ${styles.stackLine}`}>
              {project.tags.join(" · ")}
            </p>
          </div>

          <div className={styles.featuresGrid}>
            {project.features.map((feat) => (
              <article key={feat.title} className={styles.featureTile}>
                <h3 className={styles.featureTitle}>{feat.title}</h3>
                <p className={styles.featureDetail}>{feat.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Previous / Next Navigation */}
        <nav className={styles.pager} aria-label="Adjacent case studies">
          <Link
            href={`/projects/${prevProject.id}`}
            className={styles.pagerLink}
          >
            <span className={styles.pagerDir}>Previous case</span>
            <span className={`disp ${styles.pagerName}`}>
              {prevProject.short}
            </span>
          </Link>

          <Link
            href={`/projects/${nextProject.id}`}
            className={`${styles.pagerLink} ${styles.pagerLinkRight}`}
          >
            <span className={styles.pagerDir}>
              Next case <ExpandArrow size={14} />
            </span>
            <span className={`disp ${styles.pagerName}`}>
              {nextProject.short}
            </span>
          </Link>
        </nav>
      </main>

      <EditorialFooter surface="white" />
    </div>
  );
}
