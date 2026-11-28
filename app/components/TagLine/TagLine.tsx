"use client";

import React, { useEffect, useState } from "react";
import styles from "./TagLine.module.css";
import { TypeWriter } from "../TypeWriter";

type TagLineProps = {
  name?: string;
  headline?: string;
  location?: string;
};

const SUBTITLE_DELAY = 2000;

const TagLine = ({ name = "", headline = "", location = "" }: TagLineProps) => {
  const [showSubtitle, setShowSubtitle] = useState(false);
  const displayName = name ? `I'm ${name.replace(/\.$/, "")}.` : "";

  useEffect(() => {
    if (!displayName) return;

    const timeout = setTimeout(() => setShowSubtitle(true), SUBTITLE_DELAY);
    return () => clearTimeout(timeout);
  }, [displayName]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>
          {displayName && (
            <TypeWriter text={displayName} delay={100} forceHideCursor />
          )}
        </h2>
      </div>
      <div className={styles.subtitle}>
        {showSubtitle && headline && <TypeWriter text={headline} />}
      </div>
      {location && <p className={styles.location}>{location}</p>}
    </div>
  );
};

export { TagLine };
