import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type PageScrollProgressRailProps = {
  /**
   * `sticky` — in-flow rail (dashboard detail views).
   * `fixed` — viewport rail for document/window scrolling (marketing pages).
   */
  variant?: "sticky" | "fixed";
};

/** Slim secondary progress rail matching the find-a-partner opportunity detail. */
export function PageScrollProgressRail({
  variant = "sticky",
}: PageScrollProgressRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      let node = el?.parentElement ?? null;
      while (node) {
        const { overflowY } = getComputedStyle(node);
        if (overflowY === "auto" || overflowY === "scroll") return node;
        node = node.parentElement;
      }
      return null;
    };

    const scrollParent = findScrollParent(railRef.current);

    const update = () => {
      if (scrollParent) {
        const max = scrollParent.scrollHeight - scrollParent.clientHeight;
        setVisible(max > 8);
        setProgress(max <= 0 ? 0 : Math.min(1, scrollParent.scrollTop / max));
        return;
      }

      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setVisible(max > 8);
      setProgress(max <= 0 ? 0 : Math.min(1, window.scrollY / max));
    };

    update();

    if (scrollParent) {
      scrollParent.addEventListener("scroll", update, { passive: true });
    } else {
      window.addEventListener("scroll", update, { passive: true });
    }
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(scrollParent ?? document.documentElement);

    return () => {
      if (scrollParent) {
        scrollParent.removeEventListener("scroll", update);
      } else {
        window.removeEventListener("scroll", update);
      }
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={railRef}
      className={cn(
        "hidden w-1.5 sm:block",
        variant === "fixed"
          ? "pointer-events-none fixed top-[5vh] right-3 z-50 h-[90vh] lg:right-5"
          : "sticky top-[5vh] -mr-1 h-[90vh] shrink-0 self-start sm:-mr-3 lg:-mr-5",
        !visible && "opacity-0",
      )}
      aria-hidden={!visible}
    >
      <div className="relative h-full w-full overflow-hidden rounded-full bg-secondary/20">
        <div
          className="absolute inset-x-0 top-0 rounded-full bg-secondary transition-[height] duration-150 ease-out"
          style={{ height: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}
