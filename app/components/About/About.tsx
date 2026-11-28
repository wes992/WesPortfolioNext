import React from "react";
import styles from "./About.module.css";
import { Header } from "../Header";

type AboutProps = {
  introduction?: string;
};

const About = ({ introduction = "" }: AboutProps) => {
  const paragraphs = introduction
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <div className={styles.container}>
      <Header number="01" title="About" />
      <div className={styles.copy}>
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
};

export { About };
