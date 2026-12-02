type Burst = {
  x: number;
  y: number;
  drift: number;
  launch: number;
  flight: number;
  speed: number;
  color: string;
  innerColor: string;
};

type Spark = {
  velocityX: number;
  velocityY: number;
  lifetime: number;
  radius: number;
  phase: number;
  color: string;
};

const bursts: Burst[] = [
  { x: 0.24, y: 0.33, drift: 0.09, launch: 0, flight: 0.44, speed: 405, color: "#ffb52e", innerColor: "#fff0ab" },
  { x: 0.76, y: 0.30, drift: -0.07, launch: 0.16, flight: 0.43, speed: 385, color: "#ff62b7", innerColor: "#ffc1ec" },
  { x: 0.39, y: 0.23, drift: -0.05, launch: 0.43, flight: 0.49, speed: 400, color: "#39dfff", innerColor: "#befbff" },
  { x: 0.63, y: 0.42, drift: 0.07, launch: 0.61, flight: 0.46, speed: 455, color: "#aa87ff", innerColor: "#ffd592" },
];

const drag = 2.45;
const gravity = 145;
const maxSparkLifetime = 1.36;
const tailDuration = 0.15;
const tailSegments = 5;

function makeSparks(burst: Burst): Spark[] {
  const outerCount = 44;
  const innerCount = 20;

  return Array.from({ length: outerCount + innerCount }, (_, index) => {
    const outer = index < outerCount;
    const count = outer ? outerCount : innerCount;
    const angle = ((index + 0.7 * Math.random()) / count) * 2 * Math.PI;
    const speed = burst.speed * (outer ? 0.68 + Math.random() * 0.36 : 0.36 + Math.random() * 0.21);
    return {
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      lifetime: 0.74 + Math.random() * (maxSparkLifetime - 0.74),
      radius: 1.1 + Math.random() * 0.95,
      phase: Math.random() * 2 * Math.PI,
      color: outer ? burst.color : burst.innerColor,
    };
  });
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fill();
}

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  dot(ctx, x, y, radius);
}

function drawRocket(
  ctx: CanvasRenderingContext2D,
  burst: Burst,
  age: number,
  width: number,
  height: number,
  scale: number,
) {
  const x = burst.x * width;
  const y = burst.y * height;
  const startY = 0.88 * height;
  const progress = age / burst.flight;
  const travel = 1 - (1 - progress) ** 2;
  const headX = x + burst.drift * width * (1 - travel) ** 2;
  const headY = startY + (y - startY) * travel;

  ctx.fillStyle = burst.color;
  for (let index = 14; index > 0; index--) {
    const tailProgress = Math.max(0, progress - index * 0.024);
    const tailTravel = 1 - (1 - tailProgress) ** 2;
    const tailX = x + burst.drift * width * (1 - tailTravel) ** 2;
    const tailY = startY + (y - startY) * tailTravel;
    const brightness = 1 - index / 15;
    ctx.globalAlpha = brightness * Math.min(1, progress * 12) * 0.7;
    dot(ctx, tailX, tailY, (0.6 + 2.2 * brightness) * scale);
  }

  ctx.globalAlpha = 1;
  glow(ctx, headX, headY, 13 * scale, burst.color);
  ctx.fillStyle = "#fff8dd";
  dot(ctx, headX, headY, 3 * scale);
}

function drawSpark(
  ctx: CanvasRenderingContext2D,
  spark: Spark,
  x: number,
  y: number,
  age: number,
  scale: number,
) {
  const progress = age / spark.lifetime;
  if (progress >= 1) return;

  const travel = (1 - Math.exp(-age * drag)) / drag;
  const headX = x + spark.velocityX * travel * scale;
  const headY = y + (spark.velocityY * travel + gravity * age ** 2 / 2) * scale;
  const fade = (1 - progress) ** 0.85;
  const twinkle = 0.8 + 0.2 * Math.sin(spark.phase + age * 26);
  const radius = spark.radius * scale * (1 - 0.55 * progress);

  ctx.strokeStyle = spark.color;
  let nextX = headX;
  let nextY = headY;
  for (let segment = 1; segment <= tailSegments; segment++) {
    const taper = 1 - segment / (tailSegments + 1);
    const tailAge = Math.max(0, age - segment / tailSegments * tailDuration);
    const tailTravel = (1 - Math.exp(-tailAge * drag)) / drag;
    const tailX = x + spark.velocityX * tailTravel * scale;
    const tailY = y + (spark.velocityY * tailTravel + gravity * tailAge ** 2 / 2) * scale;
    ctx.globalAlpha = fade * taper ** 2;
    ctx.lineWidth = Math.max(0.35, 2 * radius * taper);
    ctx.beginPath();
    ctx.moveTo(nextX, nextY);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();
    nextX = tailX;
    nextY = tailY;
  }

  ctx.fillStyle = spark.color;
  ctx.globalAlpha = fade * 0.17;
  dot(ctx, headX, headY, 3.4 * radius);
  ctx.globalAlpha = fade * 0.8;
  dot(ctx, headX, headY, 1.48 * radius);
  ctx.fillStyle = "#fff9e9";
  ctx.globalAlpha = fade * twinkle;
  dot(ctx, headX, headY, radius);
}

export function playFireworks(zIndex: number): () => void {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = `position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:${zIndex}`;
  document.body.append(canvas);

  const fireworks = bursts.map((burst) => ({ burst, sparks: makeSparks(burst) }));
  const duration = Math.max(...bursts.map(({ launch, flight }) => launch + flight)) + maxSparkLifetime;
  const start = performance.now();
  let frame: number;

  function stop() {
    window.cancelAnimationFrame(frame);
    canvas.remove();
  }

  const render = (now: number) => {
    const time = (now - start) / 1000;
    if (time >= duration) {
      stop();
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * pixelRatio);
    const pixelHeight = Math.round(height * pixelRatio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";

    const scale = Math.max(0.54, Math.min(1.25, Math.min(width, height) / 680));
    for (const { burst, sparks } of fireworks) {
      const age = time - burst.launch;
      if (age < 0) continue;
      const sparkAge = age - burst.flight;
      if (sparkAge < 0) {
        drawRocket(ctx, burst, age, width, height, scale);
        continue;
      }

      const x = width * burst.x;
      const y = height * burst.y;
      const flash = Math.max(0, 1 - sparkAge / 0.17);
      if (flash > 0) {
        ctx.globalAlpha = flash * 0.48;
        glow(ctx, x, y, (10 + 140 * sparkAge) * scale, burst.color);
        ctx.globalAlpha = flash;
        ctx.fillStyle = "#fff9e9";
        dot(ctx, x, y, 7 * flash * scale);
      }
      for (const spark of sparks) drawSpark(ctx, spark, x, y, sparkAge, scale);
    }

    frame = window.requestAnimationFrame(render);
  };

  frame = window.requestAnimationFrame(render);
  return stop;
}
