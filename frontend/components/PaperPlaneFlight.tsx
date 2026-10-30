/**
 * Ambient hero decoration: a line-art paper plane that enters from the left,
 * loops once, passes behind the create card and exits on the right, leaving a
 * short glowing trail along a faint dotted route.
 *
 * Pure SVG/SMIL — no JS, no layout cost. `slice` scaling keeps the plane
 * undistorted while the route always spans the full viewport width. Hidden on
 * small screens (the card covers the route) and for reduced-motion users,
 * since SMIL ignores the prefers-reduced-motion media query on its own.
 */

// Enters left, loop-de-loop beside the hero, dives behind the card, waves out to the right.
const ROUTE =
  "M -80 580 C 30 560, 90 470, 150 430 C 220 386, 290 320, 250 260 C 210 205, 120 235, 140 310 C 160 385, 300 380, 440 335 C 640 275, 820 300, 960 330 C 1090 358, 1150 300, 1210 240 C 1270 180, 1340 150, 1400 160 C 1460 170, 1500 130, 1540 90";

const DURATION = "13s";
// Fly for the first 75% of the cycle, then rest off-screen before the next pass.
const KEY_TIMES = "0;0.75;1";

export function PaperPlaneFlight() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 760"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full text-violet md:block motion-reduce:hidden"
    >
      <defs>
        <linearGradient id="plane-trail" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--violet)" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* The faint route, always visible like a pencilled flight plan. */}
      <path
        d={ROUTE}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.5"
        strokeDasharray="2 9"
        strokeLinecap="round"
      />

      {/* A short bright segment that chases the plane. pathLength normalises the
          dash maths so it stays in sync with animateMotion's distance-paced travel. */}
      <path
        d={ROUTE}
        pathLength={1000}
        fill="none"
        stroke="url(#plane-trail)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="90 1100"
      >
        <animate
          attributeName="stroke-dashoffset"
          // Visible dash spans [1000p - 90, 1000p]: it ends exactly at the plane.
          values="90;-910;-910"
          keyTimes={KEY_TIMES}
          dur={DURATION}
          repeatCount="indefinite"
        />
      </path>

      <g>
        <animateMotion
          path={ROUTE}
          rotate="auto"
          keyPoints="0;1;1"
          keyTimes={KEY_TIMES}
          calcMode="linear"
          dur={DURATION}
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0;1;1;0;0"
          keyTimes="0;0.04;0.7;0.75;1"
          dur={DURATION}
          repeatCount="indefinite"
        />
        {/* Paper plane, nose pointing +x so rotate="auto" aligns it with the route. */}
        <g
          fill="var(--card)"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d="M -18 -12 L 20 0 L -18 12 L -10 0 Z" />
          <path d="M -10 0 L 20 0" />
          <path d="M -10 0 L -14 8" fill="none" />
        </g>
      </g>
    </svg>
  );
}
