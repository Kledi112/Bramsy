import { useRef, useState, type ComponentProps } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/utils";

const defaultTitleClass =
  "text-2xl md:text-3xl font-semibold mb-2 text-foreground font-display";
const defaultDescriptionClass =
  "text-base md:text-lg font-medium mb-2 text-muted-foreground max-w-[400px] leading-[130%]";

export interface ItemContent {
  title: string;
  description: string;
}

interface Props extends ComponentProps<"div"> {
  items: ItemContent[];
  titleClass?: string;
  descriptionClass?: string;
}

function getThresholds(count: number, index: number) {
  const size = 1 / count;
  return {
    thresholdStart: index * size,
    thresholdEnd: (index + 1) * size,
  };
}

export default function ScrollRevealContentA({
  items,
  titleClass = defaultTitleClass,
  descriptionClass = defaultDescriptionClass,
  className,
  ...props
}: Props) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const ref0 = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref0,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setScrollProgress(latest);
  });

  const scrollHeightVh = Math.max(items.length, 1) * 100;

  return (
    <div className={cn("bg-background", className)} ref={ref0} {...props}>
      <div className="relative z-20 mx-auto flex w-full max-w-[90vw]">
        <div className="sticky top-20 flex h-[calc(100vh-5rem)] w-full items-center justify-center md:top-24 md:h-[calc(100vh-6rem)]">
          <div className="mx-auto flex h-auto max-h-full w-full max-w-xl flex-col justify-center gap-5 overflow-hidden md:gap-6">
            {items.map((item, index) => {
              const { thresholdStart, thresholdEnd } = getThresholds(
                items.length,
                index,
              );
              return (
                <PointItem
                  key={item.title}
                  number={String(index + 1).padStart(2, "0")}
                  title={item.title}
                  description={item.description}
                  thresholdStart={thresholdStart}
                  thresholdEnd={thresholdEnd}
                  scrollProgress={scrollProgress}
                  titleClass={titleClass}
                  descriptionClass={descriptionClass}
                />
              );
            })}
          </div>
        </div>
        <div aria-hidden className="w-0 shrink-0" style={{ height: `${scrollHeightVh}vh` }} />
      </div>
    </div>
  );
}

function getBarPercentageHeight(
  scrollProgress: number,
  thresholdStart: number,
  thresholdEnd: number,
) {
  if (scrollProgress < thresholdStart) return 0;
  if (scrollProgress > thresholdEnd) return 100;
  return (
    ((scrollProgress - thresholdStart) / (thresholdEnd - thresholdStart)) * 100
  );
}

function PointItem({
  number,
  title,
  description,
  thresholdStart,
  thresholdEnd,
  scrollProgress,
  titleClass,
  descriptionClass,
}: {
  number: string;
  title: string;
  description: string;
  thresholdStart: number;
  thresholdEnd: number;
  scrollProgress: number;
  titleClass: string;
  descriptionClass: string;
}) {
  const barHeightPercentage = getBarPercentageHeight(
    scrollProgress,
    thresholdStart,
    thresholdEnd,
  );
  const isReached = scrollProgress >= thresholdStart;
  const isCurrent =
    scrollProgress >= thresholdStart &&
    (scrollProgress < thresholdEnd || thresholdEnd >= 1);

  const paragraphs = description.split("\n").filter(Boolean);

  return (
    <div className="flex w-full flex-col">
      <div className="w-full">
        <h3
          className={cn(
            titleClass,
            "mb-2 ml-5 text-base md:text-lg",
            isReached ? "opacity-100" : "opacity-40",
          )}
        >
          {number}
        </h3>
      </div>
      <div className="relative left-4 flex w-full">
        <div className="relative flex w-12 shrink-0 items-start justify-center md:w-[70px]">
          <div className="absolute top-0 left-1/2 h-full w-[2px] -translate-x-1/2 bg-foreground/10" />
          <div
            className="absolute top-0 left-1/2 w-[2px] -translate-x-1/2 bg-secondary"
            style={{ height: `${barHeightPercentage}%` }}
          />
        </div>
        <div className="min-w-0 flex-1 pl-3 md:pl-4">
          <div className="flex flex-col gap-1">
            <h3
              className={cn(
                titleClass,
                "mb-0 text-base md:text-xl",
                isReached ? "opacity-100" : "opacity-40",
              )}
            >
              {title}
            </h3>
            <div
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-300",
                isCurrent
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <div
                  className={cn(
                    descriptionClass,
                    "mb-0 flex max-w-[280px] flex-col gap-2 text-sm leading-snug md:max-w-[340px] md:text-base md:leading-[130%]",
                  )}
                >
                  {paragraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 48)} className="m-0">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
