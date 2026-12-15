"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

interface ScrollOptions {
  maxWidth?: number;
}

export function scrollToResult(
  ref: RefObject<HTMLElement | null>,
  options?: ScrollOptions
) {
  if (typeof window === "undefined") return;
  if (options?.maxWidth && window.innerWidth >= options.maxWidth) {
    return;
  }

  window.setTimeout(() => {
    window.requestAnimationFrame(() => {
      if (!ref.current) return;
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      ref.current.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  }, 100);
}

export function useAutoScrollToResult<T extends HTMLElement = HTMLDivElement>() {
  const resultRef = useRef<T | null>(null);
  const [isHighlighted, setIsHighlighted] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerHighlight = useCallback(() => {
    setIsHighlighted(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setIsHighlighted(false);
      timerRef.current = null;
    }, 1000);
  }, []);

  const triggerScrollToResult = useCallback(
    (options?: ScrollOptions) => {
      scrollToResult(resultRef, options);
      triggerHighlight();
    },
    [triggerHighlight]
  );

  return {
    resultRef,
    isHighlighted,
    triggerScrollToResult,
  };
}
