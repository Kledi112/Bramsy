import { useMemo, useRef, useSyncExternalStore } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

type NodeDef = {
  id: string;
  label: string;
  x: number;
  y: number;
  role?: "hub" | "brand" | "competitor" | "waiting";
  hint?: string;
  emoji?: string;
};

/** Matches Tailwind `lg` — used for desktop-only layout tweaks. */
function useIsDesktop() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(min-width: 1024px)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => false,
  );
}

type EdgeDef = {
  from: string;
  to: string;
  kind: "partnership" | "platform" | "blocked";
};

const CX = 400;
const CY = 270;
const RING = 185;

/** SVG angles: 0° = East, clockwise-positive via cos/sin with y-down. */
function ringNode(
  id: string,
  label: string,
  angleDeg: number,
  radius = RING,
  role?: NodeDef["role"],
): NodeDef {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    id,
    label,
    x: CX + Math.cos(rad) * radius,
    y: CY + Math.sin(rad) * radius,
    role,
  };
}

const COATS_HINT = "Don't worry —\nwe'll find you a partner!";

const BASE_NODES: NodeDef[] = [
  { id: "bramsy", label: "Bramsy", x: CX, y: CY, role: "hub" },
  // Positions rotated 180° from the original compass layout
  ringNode("skincare", "Beach\nskincare", 0), // E
  ringNode("swimwear", "Swimwear", 45), // SE
  ringNode("tours", "Tours &\nActivities App", 135), // SW
  ringNode("sunglasses", "Sunglasses", 225), // NW
  ringNode("jewelry", "Waterproof\njewelry", 315), // NE
  // Outside the complementary ring
  ringNode("competitor", "Jewelry\ncompetitor", 270, RING + 55, "competitor"), // N
];

function coatsNode(isDesktop: boolean): NodeDef {
  return {
    // Mobile: south · Desktop: far west, outside the ring
    ...(isDesktop
      ? ringNode("coats", "Coats Brand", 180, RING + 125, "waiting")
      : ringNode("coats", "Coats Brand", 90, RING + 55, "waiting")),
    hint: COATS_HINT,
  };
}

function buildNodes(isDesktop: boolean): NodeDef[] {
  return [...BASE_NODES, coatsNode(isDesktop)];
}

const EDGES: EdgeDef[] = [
  // Hinted spokes to Bramsy
  { from: "bramsy", to: "jewelry", kind: "platform" },
  { from: "bramsy", to: "swimwear", kind: "platform" },
  { from: "bramsy", to: "skincare", kind: "platform" },
  { from: "bramsy", to: "tours", kind: "platform" },
  { from: "bramsy", to: "sunglasses", kind: "platform" },
  { from: "bramsy", to: "competitor", kind: "platform" },
  { from: "bramsy", to: "coats", kind: "platform" },
  // Successful partnerships
  { from: "jewelry", to: "swimwear", kind: "partnership" },
  { from: "jewelry", to: "skincare", kind: "partnership" },
  { from: "jewelry", to: "tours", kind: "partnership" },
  { from: "swimwear", to: "skincare", kind: "partnership" },
  { from: "tours", to: "skincare", kind: "partnership" },
  { from: "tours", to: "swimwear", kind: "partnership" },
  { from: "sunglasses", to: "jewelry", kind: "partnership" },
  { from: "sunglasses", to: "swimwear", kind: "partnership" },
  { from: "sunglasses", to: "skincare", kind: "partnership" },
  { from: "sunglasses", to: "competitor", kind: "partnership" },
  // Not successful
  { from: "jewelry", to: "competitor", kind: "blocked" },
  { from: "sunglasses", to: "tours", kind: "blocked" },
];

const EDGE_BEND: Record<string, number> = {
  "jewelry-competitor": 0.12,
  "jewelry-tours": 0.22,
  "sunglasses-tours": -0.1,
  "sunglasses-competitor": 0.06,
  "sunglasses-jewelry": 0.08,
  "sunglasses-swimwear": -0.14,
  "sunglasses-skincare": 0.12,
  "tours-skincare": 0.1,
  "tours-swimwear": -0.06,
};

function nodeById(nodes: NodeDef[], id: string) {
  return nodes.find((n) => n.id === id)!;
}

function edgePath(from: NodeDef, to: NodeDef, bend = 0.12) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const cx = mx - dy * bend;
  const cy = my + dx * bend;
  return `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;
}

function bendFor(edge: EdgeDef, index: number) {
  const key = `${edge.from}-${edge.to}`;
  if (key in EDGE_BEND) return EDGE_BEND[key];
  if (edge.kind === "partnership") return 0.06 + (index % 3) * 0.02;
  return 0.02;
}

/** Point on the same quadratic used by edgePath. */
function pointOnEdge(from: NodeDef, to: NodeDef, bend: number, t: number) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const cx = mx - dy * bend;
  const cy = my + dx * bend;
  const u = 1 - t;
  return {
    x: u * u * from.x + 2 * u * t * cx + t * t * to.x,
    y: u * u * from.y + 2 * u * t * cy + t * t * to.y,
  };
}

/**
 * Per-edge stop-ball + label placement.
 * `stopT` is progress along the edge (0 = from, 1 = to). Prefer explicit dx/dy
 * when the chord-perpendicular lands on the dashed path.
 */
const BLOCKED_EDGE: Record<
  string,
  { stopT?: number; side?: 1 | -1; dist?: number; dx?: number; dy?: number }
> = {
  "sunglasses-tours": { stopT: 0.5, side: 1, dist: 46 },
  // Closer to jewelry (right); label pinned left of the ball
  "jewelry-competitor": { stopT: 0.38, dx: -52, dy: -6 },
};

/** Place labels just outside the orange “stop” ball. */
function blockedLabelPos(
  from: NodeDef,
  to: NodeDef,
  bend: number,
  edgeKey: string,
) {
  const cfg = BLOCKED_EDGE[edgeKey] ?? {};
  const p = pointOnEdge(from, to, bend, cfg.stopT ?? 0.5);

  if (cfg.dx != null || cfg.dy != null) {
    return { x: p.x + (cfg.dx ?? 0), y: p.y + (cfg.dy ?? 0) };
  }

  const { side = 1, dist = 46 } = cfg;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const ox = side * (-dy / len) * dist;
  const oy = side * (dx / len) * dist;
  return { x: p.x + ox, y: p.y + oy };
}

const HUB_R = 52;
const LOGO_W = 78;
const LOGO_H = 22;

function buildEdgeRender(nodes: NodeDef[]) {
  return EDGES.map((edge, i) => ({
    edge,
    index: i,
    id: `eco-edge-${edge.from}-${edge.to}`,
    d: edgePath(
      nodeById(nodes, edge.from),
      nodeById(nodes, edge.to),
      bendFor(edge, i),
    ),
  }));
}

export function EcosystemDiagram() {
  const reduceMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  // Observe a stable HTML element — whileInView on SVG paths/groups often
  // never fires on iOS Safari (especially inside overflow-x clipping parents).
  const containerRef = useRef<HTMLElement>(null);
  const isInView = useInView(containerRef, {
    once: true,
    amount: 0.15,
    margin: "0px 0px -32px 0px",
  });
  const shouldAnimate = Boolean(reduceMotion || isInView);
  const nodes = useMemo(() => buildNodes(isDesktop), [isDesktop]);
  const edgeRender = useMemo(() => buildEdgeRender(nodes), [nodes]);
  const pulseEdges = useMemo(
    () =>
      edgeRender.filter(
        ({ edge }) => edge.kind === "partnership" || edge.kind === "blocked",
      ),
    [edgeRender],
  );

  return (
    <figure
      ref={containerRef}
      className="relative mx-auto w-full max-w-4xl lg:max-w-[42rem]"
    >
      <svg
        viewBox={isDesktop ? "40 0 620 510" : "155 0 490 575"}
        role="img"
        aria-labelledby="ecosystem-title ecosystem-desc"
        className="relative h-auto w-full overflow-visible"
      >
        <title id="ecosystem-title">Bramsy complementary brand ecosystem</title>
        <desc id="ecosystem-desc">
          Bramsy at the center with complementary brands arranged in a circle:
          swimwear southeast, beach skincare east, waterproof jewelry northeast,
          sunglasses northwest, and tours and activities app southwest. Jewelry
          competitor sits outside the ring to the north. Coats Brand sits outside
          the ring waiting for a partner, with a hinted connection to Bramsy.
        </desc>

        <defs>
          <filter id="node-shadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow
              dx="0"
              dy="6"
              stdDeviation="8"
              floodColor="rgb(17 24 39)"
              floodOpacity="0.1"
            />
          </filter>
          {/* Canonical edge geometry — pulses mpath to these exact paths */}
          {edgeRender.map(({ id, d }) => (
            <path key={id} id={id} d={d} fill="none" />
          ))}
        </defs>

        <g>
          {edgeRender.map(({ edge, index, id, d }) => {
            const from = nodeById(nodes, edge.from);
            const to = nodeById(nodes, edge.to);

            if (edge.kind === "blocked") {
              const bend = bendFor(edge, index);
              const label = blockedLabelPos(from, to, bend, `${edge.from}-${edge.to}`);
              return (
                <g key={id}>
                  <path
                    d={d}
                    fill="none"
                    stroke="#ff6b35"
                    strokeWidth="2"
                    strokeDasharray="5 7"
                    opacity="0.85"
                  />
                  <text
                    x={label.x}
                    y={label.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#ff6b35"
                    fontSize={10}
                    fontFamily="DM Sans, sans-serif"
                    fontWeight="600"
                    opacity="0.9"
                  >
                    not matched
                  </text>
                </g>
              );
            }

            const isPartnership = edge.kind === "partnership";

            return (
              <motion.path
                key={id}
                d={d}
                fill="none"
                stroke={isPartnership ? "#06a397" : "rgba(6,163,151,0.22)"}
                strokeWidth={isPartnership ? 2.25 : 1.25}
                strokeLinecap="round"
                initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={
                  shouldAnimate
                    ? { pathLength: 1, opacity: 1 }
                    : { pathLength: 0, opacity: 0 }
                }
                transition={{
                  duration: reduceMotion ? 0 : isPartnership ? 0.9 : 0.55,
                  delay: reduceMotion ? 0 : 0.15 + index * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            );
          })}
        </g>

        {!reduceMotion && shouldAnimate && (
          <g aria-hidden>
            {pulseEdges.map(({ edge, id }, pulseIndex) => {
              const isBlocked = edge.kind === "blocked";
              const edgeKey = `${edge.from}-${edge.to}`;
              const stopT = BLOCKED_EDGE[edgeKey]?.stopT ?? 0.5;

              return (
                <circle
                  key={`pulse-${id}`}
                  r="3.5"
                  fill={isBlocked ? "#ff6b35" : "#06a397"}
                  opacity={isBlocked ? 0.95 : 0.85}
                >
                  {isBlocked ? (
                    <>
                      {/* Travel toward midpoint, then stop — unsuccessful connection */}
                      <animateMotion
                        dur="1.6s"
                        begin={`${0.4 + pulseIndex * 0.25}s`}
                        fill="freeze"
                        repeatCount="1"
                        keyPoints={`0;${stopT}`}
                        keyTimes="0;1"
                        calcMode="linear"
                      >
                        <mpath href={`#${id}`} xlinkHref={`#${id}`} />
                      </animateMotion>
                      <animate
                        attributeName="opacity"
                        values="0.95;0.45;0.95"
                        dur="1.8s"
                        begin={`${2 + pulseIndex * 0.25}s`}
                        repeatCount="indefinite"
                      />
                    </>
                  ) : (
                    <animateMotion
                      dur={`${4.4 + (pulseIndex % 4) * 0.35}s`}
                      begin={`${pulseIndex * 0.35}s`}
                      repeatCount="indefinite"
                    >
                      <mpath href={`#${id}`} xlinkHref={`#${id}`} />
                    </animateMotion>
                  )}
                </circle>
              );
            })}
          </g>
        )}

        {nodes.map((node, i) => {
          const lines = node.label.split("\n");
          const isHub = node.role === "hub";
          const isWaiting = node.role === "waiting";
          const width = lines.some((l) => l.length > 12) ? 118 : 104;
          const height = lines.length > 1 ? 48 : 36;

          return (
            <motion.g
              key={node.id}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={
                shouldAnimate
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 10 }
              }
              transition={{
                duration: 0.5,
                delay: reduceMotion ? 0 : 0.35 + i * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {isHub ? (
                <>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={HUB_R}
                    fill="#111827"
                    filter="url(#node-shadow)"
                  />
                  <image
                    href="/dark-logo.png"
                    xlinkHref="/dark-logo.png"
                    x={node.x - LOGO_W / 2}
                    y={node.y - LOGO_H / 2}
                    width={LOGO_W}
                    height={LOGO_H}
                    preserveAspectRatio="xMidYMid meet"
                  />
                </>
              ) : (
                <>
                  {node.emoji && (
                    <text
                      x={node.x}
                      y={node.y - height / 2 - 10}
                      textAnchor="middle"
                      fontSize={20}
                    >
                      {node.emoji}
                    </text>
                  )}
                  <rect
                    x={node.x - width / 2}
                    y={node.y - height / 2}
                    width={width}
                    height={height}
                    rx={10}
                    fill="#ffffff"
                    stroke={
                      isWaiting
                        ? "rgba(255,107,53,0.9)"
                        : "rgba(6,163,151,0.28)"
                    }
                    strokeWidth={isWaiting ? 2 : 1.5}
                    strokeDasharray={isWaiting ? "5 4" : undefined}
                    filter="url(#node-shadow)"
                  />
                  {lines.map((line, lineIndex) => (
                    <text
                      key={line}
                      x={node.x}
                      y={
                        node.y +
                        (lines.length === 1
                          ? 5
                          : lineIndex === 0
                            ? -4
                            : 12)
                      }
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={600}
                      fontFamily="DM Sans, sans-serif"
                      fill="#111827"
                    >
                      {line}
                    </text>
                  ))}
                  {node.hint &&
                    node.hint.split("\n").map((line, hintIndex) => (
                      <text
                        key={line}
                        x={node.x}
                        y={node.y + height / 2 + 16 + hintIndex * 14}
                        textAnchor="middle"
                        fontSize={11}
                        fontWeight={600}
                        fontFamily="DM Sans, sans-serif"
                        fill="#ff6b35"
                      >
                        {line}
                      </text>
                    ))}
                </>
              )}
            </motion.g>
          );
        })}
      </svg>

      <figcaption className="mt-3 text-center">
        <p className="font-display text-base font-semibold text-foreground sm:text-lg">
          Complementary brands grow together through strategic connections.
        </p>
        <p className="mx-auto mt-1 max-w-xl text-sm text-muted-foreground">
          Complementary brands connect across categories. Same-category
          competitors and weak-fit pairs stay unmatched.
        </p>
      </figcaption>
    </figure>
  );
}
