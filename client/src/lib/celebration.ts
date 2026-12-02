import confetti from "canvas-confetti";
import { playFireworks } from "@/lib/fireworks";
import { prefersReducedMotion } from "@/lib/motion";

type StopCelebration = () => void;
type Burst = { options: confetti.Options; delay?: number };

const celebrationZIndex = 1000;

function playConfetti(colors: string[]): StopCelebration {
  const bursts: Burst[] = [
    { options: { particleCount: 80, angle: 60, spread: 55, origin: { x: 0, y: 0.6 } } },
    { options: { particleCount: 80, angle: 120, spread: 55, origin: { x: 1, y: 0.6 } } },
    {
      delay: 250,
      options: { particleCount: 50, spread: 360, startVelocity: 20, origin: { x: 0.5, y: 0.4 } },
    },
  ];
  const timers: number[] = [];

  for (const { options, delay } of bursts) {
    const launch = () => confetti({ colors, zIndex: celebrationZIndex, ...options });
    if (delay === undefined) {
      launch();
    } else {
      timers.push(window.setTimeout(launch, delay));
    }
  }

  return () => {
    timers.forEach((timer) => window.clearTimeout(timer));
    confetti.reset();
  };
}

function playShootingStars(colors: string[]): StopCelebration {
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = `position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:${celebrationZIndex}`;
  document.body.append(layer);

  const trajectories = [
    { x: -0.04, y: 0.11, distance: 0.57, drop: 0.23, delay: 0 },
    { x: 0.24, y: 0.31, distance: 0.56, drop: 0.28, delay: 45 },
    { x: 0.50, y: 0.51, distance: 0.53, drop: 0.25, delay: 95 },
    { x: 0.05, y: 0.76, distance: 0.60, drop: 0.24, delay: 150 },
    { x: 0.58, y: 0.18, distance: 0.48, drop: 0.22, delay: 205 },
    { x: 0.06, y: 0.46, distance: 0.64, drop: 0.26, delay: 490 },
    { x: 0.39, y: 0.78, distance: 0.61, drop: 0.25, delay: 545 },
    { x: -0.06, y: 0.19, distance: 0.60, drop: 0.24, delay: 605 },
    { x: 0.56, y: -0.01, distance: 0.49, drop: 0.30, delay: 665 },
    { x: 0.26, y: 0.62, distance: 0.64, drop: 0.29, delay: 730 },
    { x: 0.14, y: 0.31, distance: 0.63, drop: 0.28, delay: 990 },
    { x: 0.42, y: -0.03, distance: 0.60, drop: 0.28, delay: 1040 },
    { x: -0.04, y: 0.60, distance: 0.58, drop: 0.24, delay: 1100 },
    { x: 0.24, y: 0.41, distance: 0.65, drop: 0.27, delay: 1155 },
    { x: 0.55, y: 0.75, distance: 0.52, drop: 0.29, delay: 1220 },
  ];
  const { clientWidth: width, clientHeight: height } = layer;
  const animations = trajectories.map(({ x, y, distance, drop, delay }, index) => {
    const streak = document.createElement("span");
    const color = colors[index % colors.length];
    streak.style.cssText = `
      position:absolute;
      width:clamp(104px, 24vw, 260px);
      height:clamp(5px, 0.6vw, 8px);
      border-radius:50%;
      transform-origin:right center;
      background:linear-gradient(90deg, transparent, ${color} 45%, ${color} 68%, #fff 96%);
      filter:drop-shadow(0 0 2px ${color}) drop-shadow(0 0 9px ${color});
      top:0;
      right:100%;
      opacity:0;
    `;
    const head = document.createElement("span");
    head.style.cssText = `
      position:absolute;
      top:50%;
      right:0;
      height:125%;
      aspect-ratio:1;
      border-radius:50%;
      transform:translate(25%, -50%);
      background:#fff;
      box-shadow:0 0 0 1px ${color}, 0 0 12px 3px ${color};
    `;
    streak.append(head);
    layer.append(streak);

    const angle = Math.atan2(drop * height, distance * width);
    const start = `translate(${x * width}px, ${y * height}px) rotate(${angle}rad)`;
    const end = `translate(${(x + distance) * width}px, ${(y + drop) * height}px) rotate(${angle}rad)`;

    return streak.animate(
      [
        { transform: start, opacity: 0, offset: 0 },
        { opacity: 1, offset: 0.17 },
        { opacity: 1, offset: 0.62 },
        { transform: end, opacity: 0, offset: 1 },
      ],
      { duration: 720, delay },
    );
  });

  void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => layer.remove());

  return () => {
    for (const animation of animations) {
      animation.cancel();
    }
    layer.remove();
  };
}

const celebrations = [playConfetti, () => playFireworks(celebrationZIndex), playShootingStars] as const;

export function playRandomCelebration(): StopCelebration | null {
  if (prefersReducedMotion()) {
    return null;
  }

  const palette = getComputedStyle(document.documentElement);
  const colors = ["--primary", "--accent", "--foreground", "--confetti-cool", "--confetti-warm"]
    .map((token) => palette.getPropertyValue(token).trim());

  const celebrate = celebrations[Math.floor(Math.random() * celebrations.length)];
  return celebrate(colors);
}
