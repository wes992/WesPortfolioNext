import React from 'react'

import styles from "./Portfolio.module.css";
import Image from "next/image";
import Link from "next/link";
import { Project } from '@/lib/firebase/projects';


interface ProjectCardProps {
  project: Project
}
const hostname = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};
const ProjectCard = ({ project }: ProjectCardProps) => {
  const image = project.images[0];
  return (
    <Link
      key={project.id}
      href={project.url || "#"}
      className={`${styles.project} ${project.featured ? styles.featured : ""}`}
      target={project.url ? "_blank" : undefined}
      rel={project.url ? "noopener noreferrer" : undefined}
    >
      {image && (
        <div className={styles.imageWrap}>
          <Image
            alt={image.alt || project.title}
            src={image.src}
            fill
            sizes="(max-width: 700px) 100vw, 50vw"
            style={{ objectFit: "cover" }}
          />
        </div>
      )}
      <div className={styles.body}>
        <div className={styles.meta}>
          {project.category && (
            <span className={styles.category}>{project.category}</span>
          )}
          {project.featured && (
            <span className={styles.badge}>Featured</span>
          )}
        </div>
        <h3 className={styles.title}>{project.title}</h3>
        {project.role && <p className={styles.role}>{project.role}</p>}
        {project.description && (
          <p className={styles.description}>{project.description}</p>
        )}
        {project.technologies.length > 0 && (
          <ul className={styles.technologies}>
            {project.technologies.map((technology) => (
              <li key={technology}>{technology}</li>
            ))}
          </ul>
        )}
        {project.contributions.length > 0 && (
          <ul className={styles.contributions}>
            {project.contributions.map((contribution) => (
              <li key={`${contribution.title}-${contribution.value}`}>
                {contribution.title && (
                  <span className={styles.contributionTitle}>
                    {contribution.title}
                  </span>
                )}
                {contribution.value}
              </li>
            ))}
          </ul>
        )}
        {project.url && (
          <span className={styles.host}>{hostname(project.url)}</span>
        )}
      </div>
    </Link>
  )
}

export { ProjectCard }