"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { Tabs } from "@base-ui/react/tabs";
import { AnimatePresence, motion } from "framer-motion";
import { PROJECTS, type ProjectCategory, type ProjectItem } from "@/data/portfolio";
import AppreciateButton from "./AppreciateButton";
import { ExpandArrow, ExternalArrow } from "./MotionIcons";
import styles from "./WorkShowcase.module.css";

type FilterId = "all" | ProjectCategory;

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "vr", label: "WebAR & VR" },
  { id: "automation", label: "Automation" },
  { id: "web", label: "Web" },
];

const matchesFilter = (project: ProjectItem, filter: FilterId) =>
  filter === "all" ||
  project.category === filter ||
  project.secondaryCategory === filter;

export default function WorkShowcase() {
  const [filter, setFilter] = useState<FilterId>("all");
  const [activeId, setActiveId] = useState<string>(PROJECTS[0].id);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  const visibleProjects = PROJECTS.filter((p) => matchesFilter(p, filter));
  const activeProject =
    visibleProjects.find((p) => p.id === activeId) ??
    visibleProjects[0] ??
    PROJECTS[0];

  const handleSelectProject = (projectId: string) => {
    if (projectId === activeId) return;
    setActiveId(projectId);
    setSceneIdx(0);
  };

  const handleFilterChange = (nextVal: string) => {
    const next = nextVal as FilterId;
    setFilter(next);
    setSceneIdx(0);
    const list = PROJECTS.filter((p) => matchesFilter(p, next));
    if (list.length > 0 && !list.some((p) => p.id === activeId)) {
      setActiveId(list[0].id);
    }
  };

  useEffect(() => {
    const onSelectCase = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (!custom.detail) return;
      const found = PROJECTS.find((p) => p.id === custom.detail);
      if (found) {
        setFilter("all");
        setActiveId(found.id);
        setSceneIdx(0);
      }
    };
    window.addEventListener("select-case", onSelectCase);
    return () => window.removeEventListener("select-case", onSelectCase);
  }, []);

  const images = activeProject.images;
  const imageCount = images.length;
  const safeScene = imageCount > 0 ? sceneIdx % imageCount : 0;

  const stepLightbox = useCallback(
    (dir: 1 | -1) => {
      if (imageCount <= 1) return;
      setLightboxIdx((prev) => (prev + dir + imageCount) % imageCount);
    },
    [imageCount]
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") stepLightbox(1);
      if (e.key === "ArrowLeft") stepLightbox(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, stepLightbox]);

  return (
    <section className={styles.section} id="work" aria-label="Selected work">
      <div className="container">
        {/* Heading + Base UI Tabs with Gliding Sage Underline */}
        <div className={styles.headerRow}>
          <h2
            className={`disp ${styles.heading}`}
            data-build-piece="work-heading"
            data-build-group="work"
            data-build-mode="type"
          >
            Selected <span className="g">work</span>
          </h2>

          <Tabs.Root value={filter} onValueChange={handleFilterChange}>
            <Tabs.List
              className={styles.tabs}
              aria-label="Filter projects by discipline"
              data-build-piece="work-tabs"
              data-build-group="work"
              data-build-mode="drag"
            >
              {FILTERS.map((tab) => (
                <Tabs.Tab
                  key={tab.id}
                  value={tab.id}
                  className={styles.tabBtn}
                >
                  {tab.label}
                </Tabs.Tab>
              ))}
              <Tabs.Indicator className={styles.tabIndicator} />
            </Tabs.List>
          </Tabs.Root>
        </div>

        {/* Asymmetric 12-Col Editorial Index + Sticky Preview */}
        <div className={styles.splitGrid}>
          <ul className={styles.projectList} aria-label="Projects">
            {visibleProjects.map((project) => {
              const isActive = project.id === activeProject.id;
              return (
                <li
                  key={project.id}
                  className={`${styles.row} ${isActive ? styles.rowActive : ""}`}
                  onMouseEnter={() => handleSelectProject(project.id)}
                >
                  <div className={styles.rowHeader}>
                    <h3
                      className={styles.rowTitle}
                      data-build-piece={`work-title-${project.id}`}
                      data-build-group="work"
                      data-build-mode="type"
                    >
                      <Link
                        href={`/projects/${project.id}`}
                        className={styles.rowTitleLink}
                        onFocus={() => handleSelectProject(project.id)}
                      >
                        {project.title}
                      </Link>
                    </h3>
                    <span
                      className={`num ${styles.rowMeta}`}
                      data-build-piece={`work-meta-${project.id}`}
                      data-build-group="work"
                      data-build-mode="type"
                    >
                      {project.client} · {project.year}
                    </span>
                  </div>

                  <p
                    className={styles.rowTagline}
                    data-build-piece={`work-tagline-${project.id}`}
                    data-build-group="work"
                    data-build-mode="type"
                  >
                    {project.tagline}
                  </p>

                  <div
                    className={styles.rowActions}
                    data-build-piece={`work-actions-${project.id}`}
                    data-build-group="work"
                    data-build-mode="drag"
                  >
                    <Link
                      href={`/projects/${project.id}`}
                      className={`arrow-link ${styles.caseLink}`}
                      onFocus={() => handleSelectProject(project.id)}
                    >
                      <span>Read case study</span>
                      <ExpandArrow size={15} />
                    </Link>

                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`arrow-link ${styles.extLink}`}
                      >
                        <span>{project.demoLabel || "Live app"}</span>
                        <ExternalArrow size={13} />
                      </a>
                    )}

                    {project.secondaryUrl && (
                      <a
                        href={project.secondaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`arrow-link ${styles.extLink}`}
                      >
                        <span>{project.secondaryLabel || "Test Kit"}</span>
                        <ExternalArrow size={13} />
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Sticky Live Preview Column */}
          <aside className={styles.previewCol} aria-label="Project preview">
            <div className={styles.stickyWrap}>
              <div
                className={styles.previewMat}
                data-build-piece="work-preview"
                data-build-group="work"
                data-build-mode="drag"
              >
                <div className={styles.previewFrame}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${activeProject.id}-${safeScene}`}
                    className={styles.previewInner}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.99,
                      transition: { duration: 0.14, ease: [0.32, 0, 0.67, 0] },
                    }}
                  >
                    {images.length > 0 ? (
                      <Image
                        src={images[safeScene]}
                        alt={`${activeProject.title} preview ${safeScene + 1}`}
                        fill
                        loading="lazy"
                        sizes="(max-width: 960px) 100vw, 40vw"
                        className={
                          activeProject.imageFit === "contain"
                            ? styles.imgContain
                            : styles.imgCover
                        }
                      />
                    ) : (
                      <div className={styles.specimenCard}>
                        <span className={`disp ${styles.specimenTitle}`}>
                          {activeProject.short}
                        </span>
                        <p className={styles.specimenNote}>
                          {activeProject.role}
                        </p>
                        <p className={`num ${styles.specimenTags}`}>
                          {activeProject.tags.join(" · ")}
                        </p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
              </div>

              {/* Preview Controls & Specs */}
              <div
                className={styles.previewMeta}
                data-build-piece="work-preview-meta"
                data-build-group="work"
                data-build-mode="drag"
              >
                <div className={styles.previewMetaTop}>
                  <span className={styles.previewDiscipline}>
                    {activeProject.categoryLabel}
                  </span>

                  {images.length > 0 && (
                    <div className={styles.previewControls}>
                      {images.length > 1 && (
                        <>
                          <button
                            type="button"
                            className={styles.ctrlBtn}
                            onClick={() =>
                              setSceneIdx(
                                (i) => (i - 1 + images.length) % images.length
                              )
                            }
                            aria-label="Previous preview frame"
                          >
                            Prev
                          </button>
                          <span className={`num ${styles.frameCount}`}>
                            {safeScene + 1}/{images.length}
                          </span>
                          <button
                            type="button"
                            className={styles.ctrlBtn}
                            onClick={() =>
                              setSceneIdx((i) => (i + 1) % images.length)
                            }
                            aria-label="Next preview frame"
                          >
                            Next
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        className={styles.ctrlBtn}
                        onClick={() => {
                          setLightboxIdx(safeScene);
                          setLightboxOpen(true);
                        }}
                      >
                        Zoom
                      </button>
                    </div>
                  )}
                </div>

                <p className={`num ${styles.previewMetric}`}>
                  {activeProject.metrics[0]?.value}
                </p>

                <div className={styles.previewFootRow}>
                  <p className={styles.previewStack}>
                    {activeProject.tags.join(" · ")}
                  </p>
                  <AppreciateButton
                    projectId={activeProject.id}
                    projectTitle={activeProject.short}
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Base UI Fullscreen Lightbox Dialog */}
      <Dialog.Root open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className={styles.modalBackdrop} />
          <Dialog.Viewport className={styles.modalViewport}>
            <Dialog.Popup className={styles.modalBox}>
              <div className={styles.modalHead}>
                <div>
                  <Dialog.Title className={`disp ${styles.modalTitle}`}>
                    {activeProject.title}
                  </Dialog.Title>
                  <p className={`num ${styles.modalCount}`}>
                    Frame {lightboxIdx + 1} of {Math.max(1, images.length)}
                  </p>
                </div>
                <Dialog.Close className={styles.modalBtn}>Close</Dialog.Close>
              </div>

              {images.length > 0 && (
                <div className={styles.modalStage}>
                  <Image
                    src={images[lightboxIdx % images.length]}
                    alt={`${activeProject.title} frame ${lightboxIdx + 1}`}
                    fill
                    sizes="92vw"
                    className={styles.modalImg}
                  />
                </div>
              )}

              {images.length > 1 && (
                <div className={styles.modalNav}>
                  <button
                    type="button"
                    className={styles.modalBtn}
                    onClick={() => stepLightbox(-1)}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className={styles.modalBtn}
                    onClick={() => stepLightbox(1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
