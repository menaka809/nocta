"use client";

import { useEffect, useRef } from "react";
import {
  edgeLight,
  HINGE_GOLD,
  lensStops,
  RIM_FACTOR,
  rimStops,
  tintHex,
  tipColor,
  type LensLook,
} from "@/lib/frameArt";
import { prefersReducedMotion } from "@/lib/useMediaQuery";
import type { ProductColor, Rim, Shape } from "@/lib/products";
import { useGsap } from "./useGsap";

type Look = { shape: Shape; rim: Rim; color: ProductColor; look: LensLook };

/** A flattering three-quarter view, used as the still for reduced motion. */
const STILL_ANGLE = -0.35;

/**
 * Apple-style scroll-scrubbed 360° product rotation, rendered on a 2D canvas.
 *
 * Rather than a pre-baked image sequence (which would need real render assets),
 * the frame is drawn procedurally with a faux-3D turn about the vertical axis:
 * the lens plane scales by cos(θ) (edge-on at 90°/270°) while the temples swing
 * out by sin(θ). Scroll position maps to θ: no WebGL, works on touch.
 * GSAP loads only when the section nears the viewport. With reduced motion
 * the section shrinks to one screen and shows a still three-quarter view.
 */
export default function ProductRotator({
  shape,
  rim,
  color,
  look,
  name,
}: Look & { name: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0);
  const lookRef = useRef<Look>({ shape, rim, color, look });
  // The canvas sits below the first screen, so it is only drawn once it
  // comes near the viewport: no drawing work during the initial page load.
  const nearRef = useRef(false);

  const paint = () => {
    if (canvasRef.current && nearRef.current) {
      draw(canvasRef.current, lookRef.current, angleRef.current);
    }
  };

  // Keep the drawing in step with the chosen variant.
  useEffect(() => {
    lookRef.current = { shape, rim, color, look };
    if (canvasRef.current && nearRef.current) {
      draw(canvasRef.current, lookRef.current, angleRef.current);
    }
  }, [shape, rim, color, look]);

  // First draw when the section nears the viewport, then on resize.
  useEffect(() => {
    if (prefersReducedMotion()) angleRef.current = STILL_ANGLE;
    const redraw = () => {
      if (canvasRef.current && nearRef.current) {
        draw(canvasRef.current, lookRef.current, angleRef.current);
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        nearRef.current = true;
        redraw();
      },
      { rootMargin: "300px 0px" }
    );
    if (wrapRef.current) io.observe(wrapRef.current);
    window.addEventListener("resize", redraw);
    return () => {
      io.disconnect();
      window.removeEventListener("resize", redraw);
    };
  }, []);

  useGsap(wrapRef, ({ ScrollTrigger }, wrap) => {
    // scrub as a NUMBER eases progress toward the scroll position each frame,
    // so a single slow wheel step still produces a smooth multi-frame turn.
    const st = ScrollTrigger.create({
      trigger: wrap,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.7,
      onUpdate: (self) => {
        angleRef.current = self.progress * Math.PI * 2; // full 360°
        paint();
      },
    });
    return () => st.kill();
  });

  return (
    <section
      ref={wrapRef}
      aria-label={`${name}, turned through 360 degrees`}
      className="relative h-[240vh] motion-reduce:h-auto"
    >
      <div className="scene-vignette sticky top-0 flex h-svh items-center justify-center overflow-hidden motion-reduce:static motion-reduce:h-[85svh]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${name} in ${color.name}, drawn in rotation`}
          className="h-[52vh] w-full max-w-[900px] sm:h-[70vh]"
        />
        <span className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] uppercase tracking-editorial text-muted sm:bottom-10 sm:text-xs">
          <span className="motion-reduce:hidden">Scroll to turn</span>
          <span className="hidden motion-reduce:inline">Three-quarter view</span>
        </span>
      </div>
    </section>
  );
}

function draw(canvas: HTMLCanvasElement, v: Look, theta: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const { frame, lens } = v.color;
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const fine = v.rim === "fine";
  const stops = lensStops(v.look, lens);
  const edge = edgeLight(frame);

  /** Rim shading lit from above, matching the SVG frames. */
  const rimGrad = (top: number, bottom: number) => {
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    for (const [o, col] of rimStops(frame, v.rim)) g.addColorStop(o, col);
    return g;
  };
  /** Stroke the current path, with the edge light under near-black frames. */
  const strokeRim = (style: string | CanvasGradient, width: number) => {
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width + 2;
      ctx.stroke();
    }
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  /** A white specular line fading down from the top of the current path. */
  const specular = (top: number, span: number, width: number) => {
    const g = ctx.createLinearGradient(0, top, 0, top + span);
    g.addColorStop(0, `rgba(255,255,255,${edge ? 0.6 : 0.5})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = g;
    ctx.lineWidth = width;
    ctx.stroke();
  };

  // Spotlight
  const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.55);
  glow.addColorStop(0, "rgba(176,141,87,0.14)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const unit = Math.min(w, h) / 5.2; // overall scale
  const lensR = unit * 0.9;
  const gap = unit * 1.15; // half-distance between lens centres
  const templeLen = unit * 2.2;
  const lineW = Math.max(2, unit * 0.09 * RIM_FACTOR[v.rim]);
  const outer = lensR * OUTER_EDGE[v.shape]; // where the temples hinge
  const hingeY = -lensR * 0.35;

  // ---- Contact shadow, as wide as the frame looks at this angle ----
  const span = (gap + outer) * Math.max(Math.abs(c), 0.3) + templeLen * Math.abs(s) * 0.55;
  ctx.save();
  ctx.translate(cx, cy + lensR * 1.55);
  ctx.scale(1, 0.07);
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, span);
  shadow.addColorStop(0, "rgba(0,0,0,0.5)");
  shadow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.arc(0, 0, span, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ---- Temples (drawn first so the lenses sit in front) ----
  ctx.lineCap = "round";
  for (const sign of [-1, 1]) {
    const x0 = cx + sign * (gap + outer) * c;
    const y0 = cy + hingeY;
    const x1 = x0 - templeLen * 0.55 * s;
    const x2 = x0 - templeLen * s;
    const y2 = y0 + templeLen * 0.16;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x1, y0, x2, y2);
    strokeRim(shade(frame, 0.82), lineW);
    // darker temple tip over the last fifth of the arm
    const t = 0.8;
    const tx = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t * t * x2;
    const ty = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y0 + t * t * y2;
    if (Math.hypot(x2 - tx, y2 - ty) > 1) {
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = tipColor(frame);
      ctx.lineWidth = lineW * 1.12;
      ctx.stroke();
    }
  }

  // ---- Front frame: scale horizontally by cos(θ) to turn it ----
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(c, 1);

  // bridge, with a soft highlight along its top
  ctx.beginPath();
  ctx.moveTo(-gap + lensR * 0.7, -lensR * 0.2);
  ctx.quadraticCurveTo(0, -lensR * 0.4, gap - lensR * 0.7, -lensR * 0.2);
  strokeRim(rimGrad(-lensR, lensR), lineW);
  ctx.save();
  ctx.translate(0, -lineW * 0.22);
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = Math.max(0.6, lineW * 0.25);
  ctx.stroke();
  ctx.restore();

  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.translate(sign * gap, 0);
    // Each lens is drawn as the left one (outer edge toward -x), then
    // mirrored for the right, so shapes and reflections stay symmetric.
    if (sign === 1) ctx.scale(-1, 1);

    // lens tint
    lensPath(ctx, v.shape, lensR);
    const lg = ctx.createLinearGradient(0, -lensR, 0, lensR);
    lg.addColorStop(0, withAlpha(stops.color, stops.top));
    lg.addColorStop(1, withAlpha(stops.color, stops.bottom));
    ctx.fillStyle = lg;
    ctx.fill();

    // recessed edge, reflection band and glare, clipped to the glass
    ctx.save();
    lensPath(ctx, v.shape, lensR);
    ctx.clip();
    lensPath(ctx, v.shape, lensR);
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = lineW * 1.8;
    ctx.stroke();
    ctx.save();
    ctx.rotate(0.52);
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.fillRect(-lensR * 0.55, -lensR * 2, lensR * 0.3, lensR * 4);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fillRect(-lensR * 0.15, -lensR * 2, lensR * 0.1, lensR * 4);
    ctx.restore();
    // soft glare: a radial fade squashed into an ellipse
    ctx.save();
    ctx.translate(-lensR * 0.37, -lensR * 0.42);
    ctx.rotate(-0.32);
    ctx.scale(1, 0.34);
    const gr = lensR * 0.5;
    const glare = ctx.createRadialGradient(-gr * 0.1, 0, 0, 0, 0, gr);
    glare.addColorStop(0, `rgba(255,255,255,${stops.glare * 1.6})`);
    glare.addColorStop(0.55, `rgba(255,255,255,${stops.glare * 0.6})`);
    glare.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glare;
    ctx.beginPath();
    ctx.arc(0, 0, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // nose pad (metal frames), seen through the lens
    if (fine) {
      ctx.beginPath();
      ctx.ellipse(lensR * 0.8, lensR * 0.24, lensR * 0.06, lensR * 0.1, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fill();
      ctx.strokeStyle = tintHex(frame, 0.3);
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // rim: shaded body plus a specular line along the top
    lensPath(ctx, v.shape, lensR);
    strokeRim(rimGrad(-lensR, lensR), lineW);
    lensPath(ctx, v.shape, lensR);
    specular(-lensR, lensR * 0.75, Math.max(0.8, lineW * 0.32));

    // hinge end-piece and gold pin, where the temple meets the front
    const hw = lineW * (fine ? 2.2 : 1.7);
    const hh = lineW * (fine ? 1.8 : 1.3);
    roundRect(ctx, -outer - hw * 0.35, hingeY - hh / 2, hw, hh, Math.min(hw, hh) * 0.3);
    ctx.fillStyle = rimGrad(hingeY - hh, hingeY + hh);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-outer + hw * 0.15, hingeY, Math.max(1.2, lineW * (fine ? 0.5 : 0.36)), 0, Math.PI * 2);
    ctx.fillStyle = HINGE_GOLD;
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** How far each lens reaches outward (in lens radii), where temples hinge. */
const OUTER_EDGE: Record<Shape, number> = {
  round: 1,
  aviator: 1.12,
  "cat-eye": 1.06,
  rectangular: 1.15,
};

/** Trace a lens outline (centred at origin) for the given shape. */
function lensPath(ctx: CanvasRenderingContext2D, shape: Shape, r: number) {
  ctx.beginPath();
  switch (shape) {
    case "round":
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      break;
    case "aviator":
      ctx.ellipse(0, r * 0.05, r * 1.15, r * 0.92, 0, 0, Math.PI * 2);
      break;
    case "cat-eye":
      // tilted so the outer top (toward -x) lifts
      ctx.ellipse(0, 0, r * 1.1, r * 0.82, 0.18, 0, Math.PI * 2);
      break;
    case "rectangular":
      roundRect(ctx, -r * 1.15, -r * 0.78, r * 2.3, r * 1.56, r * 0.28);
      break;
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rad: number
) {
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function withAlpha(hex: string, a: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

function shade(hex: string, factor: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${Math.round(r * factor)},${Math.round(g * factor)},${Math.round(b * factor)})`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  const n = parseInt(
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h,
    16
  );
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
