"use client";

import { useEffect, useRef, useState } from "react";

export function useRun(steps: number, { hold = 1400, rest = 2600, loops = 3 } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const resumeRef = useRef<() => void>(() => {});

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      const id = requestAnimationFrame(() => {
        setReduced(true);
        setActive(steps);
      });
      return () => cancelAnimationFrame(id);
    }
    let i = 0;
    let loop = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let visible = false;
    const tick = () => {
      if (!visible || document.hidden || pausedRef.current) return;
      if (i < steps) {
        i += 1;
        setActive(i);
        timer = setTimeout(tick, i === steps ? rest : hold);
      } else if (loop + 1 < loops) {
        loop += 1;
        i = 0;
        setActive(0);
        timer = setTimeout(tick, 700);
      }
    };
    const resume = () => {
      clearTimeout(timer);
      if (visible && !document.hidden && !pausedRef.current) timer = setTimeout(tick, i === 0 ? 500 : hold);
    };
    resumeRef.current = resume;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) resume();
      else clearTimeout(timer);
    }, { threshold: 0.35 });
    io.observe(el);
    document.addEventListener("visibilitychange", resume);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", resume);
      clearTimeout(timer);
    };
  }, [steps, hold, rest, loops]);

  const toggle = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    resumeRef.current();
  };

  return { ref, active, reduced, paused, toggle };
}
