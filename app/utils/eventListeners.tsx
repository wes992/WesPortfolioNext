"use client";

import { RefObject, useEffect } from "react";

const DEFAULT_SCALE = 0.7;
const DEFAULT_OPTIONS = {
  root: null,
  rootMargin: "0px",
  threshold: 0,
  offset: 0,
};

export const useScrollEffect = (
  containerRef: RefObject<HTMLElement>,
  scale = DEFAULT_SCALE,
  _options: Partial<typeof DEFAULT_OPTIONS> = DEFAULT_OPTIONS
) => {
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    let listening = false;
    const onScroll = () => {
      const shift = window.scrollY - element.offsetTop;
      element.style.backgroundPositionY = `${shift * scale}px`;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          if (!listening) {
            window.addEventListener("scroll", onScroll);
            listening = true;
          }
          onScroll();
        } else if (listening) {
          window.removeEventListener("scroll", onScroll);
          listening = false;
        }
      },
      { root: null, rootMargin: "0px", threshold: 0 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [containerRef, scale]);
};
