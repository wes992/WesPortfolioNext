"use client";

import React, { useState } from "react";
import styles from "./Nav.module.css";
import Link from "next/link";
import { Logo } from "../icons/Logo";
import { LinkedIn } from "../icons/LinkedIn";
import { GitHub } from "../icons/GitHub";

type NavProps = {
  linkedin?: string;
  github?: string;
  resumeUrl?: string;
};

const links = [
  // {
  //   id: "about",
  //   text: "About",
  //   route: "#about",
  // },
  {
    id: "work",
    text: "Work",
    route: "#work",
  },
  {
    id: "services",
    text: "Services",
    route: "#services",
  },
  // {
  //   id: "experience",
  //   text: "Experience",
  //   route: "#experience",
  // },
  {
    id: "contact",
    text: "Contact",
    route: "#contact",
  },
];

const Hamburger = ({ open = false, onClick = () => { } }) => {
  return (
    <div className={styles.hamburger} onClick={onClick}>
      <div className={`${styles.line} ${open && styles.open}`}></div>
      <div className={`${styles.line} ${open && styles.open}`}></div>
      <div className={`${styles.line} ${open && styles.open}`}></div>
    </div>
  );
};

const SocialLinks = ({ linkedin, github, resumeUrl }: NavProps) => {
  if (!linkedin && !github && !resumeUrl) return null;

  return (
    <div className={styles.social}>
      {linkedin && (
        <Link
          href={linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
        >
          <LinkedIn height="24px" width="24px" fill="currentColor" />
        </Link>
      )}
      {github && (
        <Link
          href={github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
        >
          <GitHub height="24px" width="24px" fill="currentColor" />
        </Link>
      )}
      {resumeUrl && (
        <Link
          className={styles.resume}
          href={resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Resume
        </Link>
      )}
    </div>
  );
};

const Nav = ({ linkedin, github, resumeUrl }: NavProps) => {
  const [open, setOpen] = useState(false);
  return (
    <nav className={styles.nav}>
      <Hamburger open={open} onClick={() => setOpen((prev) => !prev)} />
      <div className={styles.links}>
        {links.map((link) => (
          <Link key={link.id} href={link.route}>
            {link.text}
          </Link>
        ))}
      </div>
      <SocialLinks github={github} linkedin={linkedin} resumeUrl={resumeUrl} />

      <div className={`${styles.mobileLinks} ${open && styles.open}`}>
        {links.map((link) => (
          <Link key={link.id} href={link.route} onClick={() => setOpen(false)}>
            {link.text}
          </Link>
        ))}
      </div>
    </nav>
  );
};

export { Nav };
