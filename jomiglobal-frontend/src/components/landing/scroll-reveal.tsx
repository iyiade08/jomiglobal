"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export type ScrollRevealVariant = "up" | "left" | "right";

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  variant?: ScrollRevealVariant;
};

const hiddenByVariant: Record<ScrollRevealVariant, string> = {
  up: "translate-y-20 scale-[0.88] opacity-0 blur-[10px]",
  left: "-translate-x-[4.5rem] translate-y-10 scale-[0.9] -rotate-[1.5deg] opacity-0 blur-[10px]",
  right:
    "translate-x-[4.5rem] translate-y-10 scale-[0.9] rotate-[1.5deg] opacity-0 blur-[10px]",
};

const visibleByVariant: Record<ScrollRevealVariant, string> = {
  up: "scroll-reveal--in-up",
  left: "scroll-reveal--in-left",
  right: "scroll-reveal--in-right",
};

/**
 * Dramatic scroll entrance: blur, scale, and directional slide. Respects reduced motion.
 */
export function ScrollReveal({
  children,
  className,
  variant = "up",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = window.requestAnimationFrame(() => {
        setVisible(true);
      });

      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -6% 0px",
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "will-change-[transform,opacity,filter]",
        !visible && hiddenByVariant[variant],
        visible && visibleByVariant[variant],
        className,
      )}
    >
      {children}
    </div>
  );
}
