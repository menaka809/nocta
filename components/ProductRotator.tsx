"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import type { ProductColor, Shape } from "@/lib/products";

/**
 * Apple-style scroll-scrubbed 360° product rotation, rendered on a 2D canvas.
 *
 * Rather than a pre-baked image sequence (which would need real render assets),
 * the frame is drawn procedurally with a faux-3D turn about the vertical axis:
 * the lens plane scales by cos(θ) (edge-on at 90°/270°) while the temples swing
 * out by sin(θ). Scroll position maps to θ — buttery, no WebGL, works on touch.
 */
export default function ProductRotator({
  shape,
  color,
}: {
  shape: Shape;
  color: ProductColor;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0);
  const colorRef = useRef(color);
  colorRef.current = color;

  // Draw a single frame at the current angle.
  function draw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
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
    const { frame, lens } = colorRef.current;
    const theta = angleRef.current;
    const c = Math.cos(theta);
    const s = Math.sin(theta);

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
    const lineW = Math.max(3, unit * 0.09);

    // ---- Temples (drawn first so the lenses sit in front) ----
    ctx.lineWidth = lineW;
    ctx.lineCap = "round";
    ctx.strokeStyle = shade(frame, 0.8);
    for (const sign of [-1, 1]) {
      const hingeX = cx + sign * gap * c;
      const hingeY = cy - lensR * 0.35;
      const endX = hingeX - templeLen * s;
      const endY = hingeY + templeLen * 0.16;
      ctx.beginPath();
      ctx.moveTo(hingeX, hingeY);
      ctx.quadraticCurveTo(hingeX - templeLen * 0.55 * s, hingeY, endX, endY);
      ctx.stroke();
    }

    // ---- Front frame: scale horizontally by cos(θ) to turn it ----
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(c, 1);

    // bridge
    ctx.strokeStyle = frame;
    ctx.lineWidth = lineW;
    ctx.beginPath();
    ctx.moveTo(-gap + lensR * 0.7, -lensR * 0.2);
    ctx.quadraticCurveTo(0, -lensR * 0.4, gap - lensR * 0.7, -lensR * 0.2);
    ctx.stroke();

    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.translate(sign * gap, 0);
      lensPath(ctx, shape, lensR);
      // lens fill
      const lg = ctx.createLinearGradient(0, -lensR, 0, lensR);
      lg.addColorStop(0, withAlpha(lens, 0.55));
      lg.addColorStop(1, withAlpha(lens, 0.92));
      ctx.fillStyle = lg;
      ctx.fill();
      // sheen
      ctx.fillStyle = "rgba(255,255,255,0.10)";
      ctx.beginPath();
      ctx.ellipse(-lensR * 0.28, -lensR * 0.3, lensR * 0.4, lensR * 0.22, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // rim
      ctx.strokeStyle = frame;
      ctx.lineWidth = lineW;
      lensPath(ctx, shape, lensR);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const onResize = () => draw();
    window.addEventListener("resize", onResize);

    if (prefersReducedMotion()) {
      angleRef.current = -0.35; // a flattering three-quarter view
      draw();
      return () => window.removeEventListener("resize", onResize);
    }

    // scrub as a NUMBER eases progress toward the scroll position each frame,
    // so a single slow wheel step still produces a smooth multi-frame turn
    // instead of a tiny instant jump that reads as "stuck". We draw directly
    // on each tick (canvas 2D is cheap) so the frame matches progress exactly.
    const st = ScrollTrigger.create({
      trigger: wrap,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.7,
      onUpdate: (self) => {
        angleRef.current = self.progress * Math.PI * 2; // full 360°
        draw();
      },
    });

    draw();

    return () => {
      window.removeEventListener("resize", onResize);
      st.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape]);

  // Redraw immediately when the colour variant changes.
  useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color]);

  return (
    <div ref={wrapRef} className="relative h-[240vh]">
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <canvas ref={canvasRef} className="h-[52vh] w-full max-w-[900px] sm:h-[70vh]" />
        <span className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-[11px] uppercase tracking-editorial text-muted sm:bottom-10 sm:text-xs">
          Scroll to turn
        </span>
      </div>
    </div>
  );
}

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
      // ellipse tilted so the outer-top lifts
      ctx.ellipse(0, 0, r * 1.1, r * 0.82, -0.18, 0, Math.PI * 2);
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
  return `rgb(${Math.round(r * factor)},${Math.round(g * factor)},${Math.round(
    b * factor
  )})`;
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
