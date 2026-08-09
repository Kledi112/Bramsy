import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type BramsyLoaderProps = {
  /** Accessible status text (visually optional). */
  label?: string;
  /** Show the label under the mark. */
  showLabel?: boolean;
  className?: string;
  /** Compact mark for inline / content-area use. */
  size?: "sm" | "md" | "lg";
};

const SIZE = {
  sm: 40,
  md: 56,
  lg: 72,
} as const;

/** Animated Bramsy mark — two bars breathe and stagger like a soft heartbeat. */
export function BramsyLoader({
  label = "Loading",
  showLabel = false,
  className,
  size = "md",
}: BramsyLoaderProps) {
  const reduceMotion = useReducedMotion();
  const markSize = SIZE[size];

  return (
    <div
      className={cn("flex flex-col items-center justify-center", className)}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      <div className="relative flex items-center justify-center">
        {!reduceMotion && (
          <motion.span
            aria-hidden
            className="absolute inset-0 m-auto size-[140%] rounded-full bg-[radial-gradient(circle,rgba(6,163,151,0.18)_0%,transparent_68%)]"
            animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.92, 1.08, 0.92] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />
        )}

        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 500 500"
          width={markSize}
          height={markSize}
          fill="none"
          aria-hidden
          className="relative"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <g transform="translate(251 246) scale(2.25) translate(-251 -246)">
            <motion.polygon
              fill="#07A396"
              points="293,185.5 293,208 209,257.5 209,235"
              initial={reduceMotion ? false : { opacity: 0, x: -10 }}
              animate={
                reduceMotion
                  ? { opacity: 1 }
                  : {
                      opacity: [0.55, 1, 0.55],
                      x: [0, 0, 0],
                      y: [0, -3, 0],
                    }
              }
              transition={
                reduceMotion
                  ? undefined
                  : {
                      opacity: {
                        duration: 1.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                      },
                      y: {
                        duration: 1.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                      },
                      x: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                    }
              }
            />
            <motion.polygon
              fill="#07A396"
              points="293,234.5 293,257 209,306.5 209,284"
              initial={reduceMotion ? false : { opacity: 0, x: 10 }}
              animate={
                reduceMotion
                  ? { opacity: 1 }
                  : {
                      opacity: [1, 0.55, 1],
                      x: [0, 0, 0],
                      y: [0, 3, 0],
                    }
              }
              transition={
                reduceMotion
                  ? undefined
                  : {
                      opacity: {
                        duration: 1.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0.15,
                      },
                      y: {
                        duration: 1.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0.15,
                      },
                      x: {
                        duration: 0.4,
                        ease: [0.22, 1, 0.36, 1],
                        delay: 0.06,
                      },
                    }
              }
            />
          </g>
        </motion.svg>
      </div>

      {!reduceMotion && (
        <div className="mt-5 flex items-center gap-1.5" aria-hidden>
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="size-1.5 rounded-full bg-primary"
              animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1, 0.85] }}
              transition={{
                duration: 1.1,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.18,
              }}
            />
          ))}
        </div>
      )}

      {showLabel && (
        <p className="mt-5 text-xs font-medium tracking-wide text-muted-foreground">
          {label}
        </p>
      )}
    </div>
  );
}

type BramsyLoadingOverlayProps = {
  /** Cover the whole viewport vs. fill a positioned parent. */
  variant?: "fullscreen" | "contained";
  label?: string;
  className?: string;
};

/** Blocking overlay used for auth and dashboard section transitions. */
export function BramsyLoadingOverlay({
  variant = "fullscreen",
  label = "Loading",
  className,
}: BramsyLoadingOverlayProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(
        "z-50 flex items-center justify-center",
        variant === "fullscreen"
          ? "fixed inset-0"
          : "absolute inset-0 min-h-full",
        className,
      )}
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      role="alertdialog"
      aria-busy="true"
      aria-label={label}
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[#eceff3]/92 backdrop-blur-[2px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,163,151,0.12)_0%,transparent_55%)]"
      />
      <BramsyLoader size="lg" label={label} className="relative" />
    </motion.div>
  );
}
