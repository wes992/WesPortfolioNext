import { getProjects, Project } from '@/lib/firebase/projects';
import React, { useEffect, useState } from 'react'
import styles from './OtherProjects.module.css'
import { OtherProjectsCard } from './';


export const OtherProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    const fetchItems = async () => {
      const items = await getProjects();
      setProjects(items?.filter((item) => item.show && !item.featured) ?? []);
    };

    fetchItems();
  }, []);
  return (
    <div className={styles.container}>
      <div className={styles.header}>More Selected Work</div>
      <div className={styles.cardsContainer}>
        {projects.map((project) =>
          <OtherProjectsCard key={project.id} project={project} />)}
      </div>
    </div>
  )
}
