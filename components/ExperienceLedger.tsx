"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Accordion } from "@base-ui/react/accordion";
import { Checkbox } from "@base-ui/react/checkbox";
import {
  CAPABILITY_GROUPS,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
} from "@/data/portfolio";
import { DrawCheckmark, ExpandArrow } from "./MotionIcons";
import styles from "./ExperienceLedger.module.css";

export default function ExperienceLedger() {
  const [checkedGroups, setCheckedGroups] = useState<string[]>(
    CAPABILITY_GROUPS.map((g) => g.id)
  );

  const handleCheckChange = (id: string, nextChecked: boolean) => {
    setCheckedGroups((prev) => {
      if (nextChecked) {
        return prev.includes(id) ? prev : [...prev, id];
      }
      return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
    });
  };

  const activeTools = CAPABILITY_GROUPS.filter((g) =>
    checkedGroups.includes(g.id)
  );

  return (
    <section
      className={styles.section}
      id="experience"
      aria-label="Field experience and capabilities"
    >
      <div className={`container ${styles.grid}`}>
        {/* Left Editorial Column: Heading, Hanging Pull Quote, Portrait & Education */}
        <div className={styles.leftCol}>
          <h2
            className={`disp ${styles.heading}`}
            data-build-piece="exp-heading"
            data-build-group="experience"
            data-build-mode="type"
          >
            Field <span className="g">experience</span>
          </h2>

          <blockquote
            className={`disp hanging-quote ${styles.quote}`}
            data-build-piece="exp-quote"
            data-build-group="experience"
            data-build-mode="type"
          >
            “{PROFILE.quote}”
          </blockquote>

          <div className={styles.bioCard}>
            <div
              className={styles.portraitWrap}
              data-build-piece="exp-portrait"
              data-build-group="experience"
              data-build-mode="drag"
            >
              <Image
                src={PROFILE.portrait}
                alt="Steven Lai"
                fill
                loading="lazy"
                sizes="112px"
                className={styles.portrait}
              />
            </div>

            <div className={styles.eduInfo}>
              <p
                className={styles.eduSchool}
                data-build-piece="exp-edu-school"
                data-build-group="experience"
                data-build-mode="type"
              >
                {EDUCATION.school}
              </p>
              <p
                className={styles.eduDegree}
                data-build-piece="exp-edu-degree"
                data-build-group="experience"
                data-build-mode="type"
              >
                {EDUCATION.degree}
              </p>
              <p
                className={`num ${styles.eduMeta}`}
                data-build-piece="exp-edu-meta"
                data-build-group="experience"
                data-build-mode="type"
              >
                {EDUCATION.graduation} · {EDUCATION.languages}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Base UI Accordion + Base UI Self-Drawing Checkboxes */}
        <div className={styles.rightCol}>
          <Accordion.Root
            defaultValue={[EXPERIENCES[0].id]}
            className={styles.accordionList}
          >
            {EXPERIENCES.map((exp) => (
              <Accordion.Item
                key={exp.id}
                value={exp.id}
                className={styles.expItem}
              >
                <Accordion.Header className={styles.expHeaderWrap}>
                  <Accordion.Trigger className={styles.expTrigger}>
                    <span className={styles.expMain}>
                      <span
                        className={styles.expCompany}
                        data-build-piece={`exp-company-${exp.id}`}
                        data-build-group="experience"
                        data-build-mode="type"
                      >
                        {exp.company}
                      </span>
                      <span
                        className={styles.expRole}
                        data-build-piece={`exp-role-${exp.id}`}
                        data-build-group="experience"
                        data-build-mode="type"
                      >
                        {exp.role}
                      </span>
                    </span>
                    <span className={styles.expRight}>
                      <span
                        className={`num ${styles.expPeriod}`}
                        data-build-piece={`exp-period-${exp.id}`}
                        data-build-group="experience"
                        data-build-mode="type"
                      >
                        {exp.period}
                      </span>
                      <span className={styles.plusIcon} aria-hidden="true">
                        +
                      </span>
                    </span>
                  </Accordion.Trigger>
                </Accordion.Header>

                <Accordion.Panel className={styles.expPanel}>
                  <div className={styles.expBody}>
                    <p
                      className={styles.expSummary}
                      data-build-piece={`exp-summary-${exp.id}`}
                      data-build-group="experience"
                      data-build-mode="type"
                    >
                      {exp.summary}
                    </p>
                    <ul className={styles.expBullets}>
                      {exp.highlights.map((item, bIdx) => (
                        <li
                          key={item}
                          className={styles.expBullet}
                          data-build-piece={`exp-bullet-${exp.id}-${bIdx}`}
                          data-build-group="experience"
                          data-build-mode="type"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                    {exp.relatedProjectId && (
                      <Link
                        href={`/projects/${exp.relatedProjectId}`}
                        className={`arrow-link ${styles.expCaseLink}`}
                        data-build-piece={`exp-link-${exp.id}`}
                        data-build-group="experience"
                        data-build-mode="drag"
                      >
                        <span>Inspect related case study</span>
                        <ExpandArrow size={15} />
                      </Link>
                    )}
                  </div>
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion.Root>

          {/* Interactive Technical Capabilities with Base UI Self-Drawing Checkboxes */}
          <div className={styles.capBlock}>
            <div className={styles.capHeader}>
              <h3
                className={`disp ${styles.capHeading}`}
                data-build-piece="cap-heading"
                data-build-group="experience"
                data-build-mode="type"
              >
                Technical <span className="g">stack</span>
              </h3>
              <p
                className={styles.capHint}
                data-build-piece="cap-hint"
                data-build-group="experience"
                data-build-mode="type"
              >
                Toggle disciplines to inspect tools shipped in production.
              </p>
            </div>

            <div
              className={styles.checkRow}
              role="group"
              aria-label="Filter technical capabilities"
              data-build-piece="cap-checks"
              data-build-group="experience"
              data-build-mode="drag"
            >
              {CAPABILITY_GROUPS.map((group) => {
                const checked = checkedGroups.includes(group.id);
                return (
                  <label
                    key={group.id}
                    className={`${styles.checkLabel} ${
                      checked ? styles.checkLabelChecked : ""
                    }`}
                  >
                    <Checkbox.Root
                      checked={checked}
                      onCheckedChange={(val) =>
                        handleCheckChange(group.id, Boolean(val))
                      }
                      className={styles.checkBox}
                    >
                      <Checkbox.Indicator className={styles.checkIndicator}>
                        <DrawCheckmark size={12} strokeWidth={2.5} />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <span>{group.label}</span>
                  </label>
                );
              })}
            </div>

            <div className={styles.capGrid}>
              {activeTools.map((group) => (
                <div key={group.id} className={styles.capEntry}>
                  <p
                    className={styles.capTitle}
                    data-build-piece={`cap-title-${group.id}`}
                    data-build-group="experience"
                    data-build-mode="type"
                  >
                    {group.label}
                  </p>
                  <p
                    className={`num ${styles.capTools}`}
                    data-build-piece={`cap-tools-${group.id}`}
                    data-build-group="experience"
                    data-build-mode="type"
                  >
                    {group.tools.join(" · ")}
                  </p>
                  <p
                    className={styles.capProof}
                    data-build-piece={`cap-proof-${group.id}`}
                    data-build-group="experience"
                    data-build-mode="type"
                  >
                    {group.proof}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
