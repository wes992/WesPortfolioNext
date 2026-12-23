import { Project } from '@/lib/firebase/projects'
import React from 'react'
import Link from "next/link";

import styles from './OtherProjects.module.css'

interface OtherProjectsCardProps {
  project: Project
}
const OtherProjectsCard = ({ project }: OtherProjectsCardProps) => {
  const { title, url, description, overview } = project
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        {title}
      </div>
      <div className={styles.body}>{description}</div>
      <Link href={url || "#"}
        target={url ? "_blank" : undefined}
        rel={url ? "noopener noreferrer" : undefined} className={styles.link}>{`Visit ${title}`}</Link>
    </div>
  )
}

export { OtherProjectsCard }