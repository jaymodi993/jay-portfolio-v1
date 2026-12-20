"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

export default function Effects() {
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = glow.current;
    if (!el || reduce || window.matchMedia("(pointer: coarse)").matches) return;
    const move = (e: PointerEvent) => {
      el.style.background = `radial-gradient(460px circle at ${e.clientX}px ${e.clientY}px, rgba(52,211,153,0.09), transparent 60%)`;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [reduce]);

  return (
    <>
      <motion.div
        style={{ scaleX }}
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-emerald-400"
        aria-hidden="true"
      />
      <div ref={glow} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10" />
    </>
  );
}
