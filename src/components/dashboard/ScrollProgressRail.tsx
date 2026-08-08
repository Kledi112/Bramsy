import { useEffect, useRef, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";

/** Slim progress rail that tracks scroll through a content block. */
export function ScrollProgressRail({
  trackRef,
}: {
  trackRef: RefObject<HTMLElement | null>;
}) {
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

    const track = trackRef.current;
    const scrollParent = findScrollParent(railRef.current);
    if (!track || !scrollParent) return;

    const update = () => {
      const parentRect = scrollParent.getBoundingClientRect();
      const trackRect = track.getBoundingClientRect();
      const trackTop =
        trackRect.top - parentRect.top + scrollParent.scrollTop;
      const trackHeight = track.offsetHeight;
      const viewHeight = scrollParent.clientHeight;
      const pageMax = scrollParent.scrollHeight - viewHeight;
      const start = trackTop;
      const end = trackTop + trackHeight - viewHeight;
      const range = end - start;

      setVisible(pageMax > 8 && trackHeight > 0);

      if (range <= 0) {
        setProgress(scrollParent.scrollTop >= start ? 1 : 0);
        return;
      }
      setProgress(
        Math.min(
          1,
          Math.max(0, (scrollParent.scrollTop - start) / range),
        ),
      );
    };

    update();
    scrollParent.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(scrollParent);
    observer.observe(track);

    return () => {
      scrollParent.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, [trackRef]);

  return (
    <div
      ref={railRef}
      className={cn(
        "pointer-events-none absolute inset-y-0 right-0 hidden w-1.5 sm:block sm:-right-1 lg:-right-2",
        !visible && "opacity-0",
      )}
      aria-hidden={!visible}
    >
      <div className="relative h-full w-full overflow-hidden rounded-full bg-[#111827]/15">
        <div
          className="absolute inset-x-0 top-0 rounded-full bg-[#111827] transition-[height] duration-150 ease-out"
          style={{ height: `${Math.max(progress * 100, visible ? 4 : 0)}%` }}
        />
      </div>
    </div>
  );
}
