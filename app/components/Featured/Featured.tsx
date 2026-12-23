"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./Featured.module.css";
import {
  getProjects,
  Project,
  selectFeaturedProject,
} from "@/lib/firebase/projects";

interface FeaturedProps { introduction: string }

const Featured = ({ introduction = '' }: FeaturedProps) => {
  const [project, setProject] = useState<Project>();

  useEffect(() => {
    const fetchProject = async () => {
      const items = await getProjects();
      setProject(selectFeaturedProject(items ?? []));
    };

    fetchProject();
  }, []);

  if (!project) return null;

  const context = [project.category, project.role].filter(Boolean).join(" · ");
  const { title: overviewTitle, steps, highlights } = project.overview;
  const showPipeline =
    overviewTitle !== "" || steps.length > 0 || highlights.length > 0;

  return (
    <div className={styles.container}>
      <div className={styles.introduction}>{introduction}</div>
      <article className={styles.feature} aria-labelledby={`featured-${project.id}`}>
        <div className={`${styles.grid} ${showPipeline ? "" : styles.copyOnly}`}>
          <div className={styles.copy}>
            <p className={styles.label}>Featured case study</p>
            <h2 id={`featured-${project.id}`} className={styles.title}>
              {project.title}
            </h2>
            {context && <p className={styles.context}>{context}</p>}
            {project.description && (
              <p className={styles.description}>{project.description}</p>
            )}
            {project.url && (
              <div className={styles.links}>
                <Link href={project.url} target="_blank" rel="noopener noreferrer">
                  Visit {project.title}
                </Link>
              </div>
            )}
          </div>
          {showPipeline && (
            <figure className={styles.pipeline}>
              {overviewTitle && <figcaption>{overviewTitle}</figcaption>}
              {steps.length > 0 && (
                <ol>
                  {steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              )}
              {highlights.length > 0 && (
                <dl className={styles.metrics}>
                  {highlights.map((highlight) => (
                    <div key={`${highlight.impact}-${highlight.value}`}>
                      <dt>{highlight.value}</dt>
                      <dd>{highlight.impact}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </figure>
          )}
        </div>
        {project.contributions.length > 0 && (
          <details className={styles.details}>
            <summary>See what I built</summary>
            <ul className={styles.built}>
              {project.contributions.map((contribution) => (
                <li key={`${contribution.title}-${contribution.value}`}>
                  {contribution.title && <h3>{contribution.title}</h3>}
                  <p>{contribution.value}</p>
                </li>
              ))}
            </ul>
          </details>
        )}
      </article>
    </div>
  );
};

export { Featured };
