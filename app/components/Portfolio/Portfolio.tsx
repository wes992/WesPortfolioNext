"use client";

import React, { useEffect, useState } from "react";

import styles from "./Portfolio.module.css";
import { getProjects, Project } from "@/lib/firebase/projects";
import { ProjectCard } from "./ProjectCard";
import { Header } from "../Header";

const Portfolio = () => {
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
      <Header
        number={"03"}
        title="Portfolio"
        subtitle="What I have been building:"
      />
      <div className={styles.projects}>
        {projects.map((project) => {
          return (
            <ProjectCard key={project.id} project={project} />
          );
        })}
      </div>
    </div>
  );
};

export { Portfolio };
