"use client";
import styles from "./page.module.css";
import { useScrollEffect } from "./utils/eventListeners";
import { TagLine } from "./components/TagLine";
import { Skills } from "./components/Skills/Skills";
import { useEffect, useRef, useState } from "react";
import { Portfolio } from "./components/Portfolio";
import { Experience } from "./components/Experience";
import { Contact } from "./components/Contact";
import { Nav } from "./components/Nav";
import { About } from "./components/About";
import { getProfile, Profile } from "@/lib/firebase/profile";

export default function Home() {
  const landingRef = useRef(null);
  const skillsRef = useRef(null);
  const [profile, setProfile] = useState<Profile>();
  useScrollEffect(landingRef);
  useScrollEffect(skillsRef, 0.8);

  useEffect(() => {
    const fetchProfile = async () => {
      const data = await getProfile();
      if (data) setProfile(data);
    };

    fetchProfile();
  }, []);

  return (
    <>
      <Nav
        github={profile?.github}
        linkedin={profile?.linkedin}
        resumeUrl={profile?.resumeUrl}
      />
      <main className={styles.main}>
        <section
          className={`${styles.section} ${styles.landing}`}
          ref={landingRef}
          id="section1"
        >
          <div className={styles.overlay}>
            <TagLine
              headline={profile?.headline}
              location={profile?.location}
              name={profile?.name}
            />
          </div>
        </section>
        <section className={styles.section} id="about">
          <div className={styles.overlay}>
            <About introduction={profile?.introduction} />
          </div>
        </section>
        <section
          className={`${styles.section} ${styles.skills}`}
          id="skills"
          ref={skillsRef}
        >
          <div className={styles.overlay}>
            <Skills />
          </div>
        </section>
        <section className={styles.section} id="portfolio">
          <div className={styles.overlay}>
            <Portfolio />
          </div>
        </section>
        <section className={styles.section} id="experience">
          <div className={styles.overlay}>
            <Experience />
          </div>
        </section>
        <section className={`${styles.section} ${styles.contact}`} id="contact">
          <div className={styles.overlay}>
            <Contact />
          </div>
        </section>
      </main>
    </>
  );
}
