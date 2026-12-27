"use client";

import { useEffect, useRef, useCallback, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Point {
  x: number;
  y: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  born: number;
}

interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface KineticGridProps {
  children?: ReactNode;
  className?: string;
  /** Color mode: `"default"` uses an accent tint; `"monochrome"` uses pure B/W. */
  globalColor?: "default" | "monochrome";
  /** Surface theme: optimizes grid lines, dots, nodes, and glow for dark or light UI. */
  themeMode?: "dark" | "light";
  /** Optional custom RGB accent `[r, g, b]` (0–255) used when `globalColor="default"`. */
  accentRgb?: [number, number, number];
  /** `"fixed"` pins the canvas to the viewport; `"fill"` fills its parent container. */
  mode?: "fixed" | "fill";
  /** Respect reduced motion by drawing a static crisp grid without running rAF. */
  reducedMotion?: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CELL_SIZE_DESKTOP = 55;
const CELL_SIZE_MOBILE = 48;
const INFLUENCE_RADIUS = 260;
const MAX_WARP = 24;
const DOT_SPACING = 28;
const LERP_SPEED = 0.08;
const MAX_RIPPLES = 8;

const NODE_BASE_RADIUS = 1.8;
const NODE_ACTIVE_RADIUS = 3.2;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function lerpN(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpColor(base: Rgba, active: Rgba, t: number): string {
  const r = Math.round(lerpN(base.r, active.r, t));
  const g = Math.round(lerpN(base.g, active.g, t));
  const b = Math.round(lerpN(base.b, active.b, t));
  const a = lerpN(base.a, active.a, t);
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function KineticGrid({
  children,
  className,
  globalColor = "default",
  themeMode = "dark",
  accentRgb,
  mode = "fixed",
  reducedMotion = false,
}: KineticGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const mouseRef = useRef<Point>({ x: -9999, y: -9999 });
  const targetMouseRef = useRef<Point>({ x: -9999, y: -9999 });
  const ripplesRef = useRef<Ripple[]>([]);
  const rafRef = useRef<number>(0);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const rectRef = useRef<DOMRect | null>(null);
  const reducedRef = useRef<boolean>(reducedMotion);

  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  // ── Warp ────────────────────────────────────────────────────────────────────

  const getWarpedPoint = useCallback(
    (
      gx: number,
      gy: number,
      col: number,
      row: number,
      mouse: Point,
      ripples: Ripple[],
      cols: number,
      rows: number,
    ): { pt: Point; proximity: number } => {
      // Edge pin — smoothly locks boundary rows/cols in place
      const edgeMargin = 1.5;
      const colPin = Math.min(
        col / edgeMargin,
        (cols - 1 - col) / edgeMargin,
        1,
      );
      const rowPin = Math.min(
        row / edgeMargin,
        (rows - 1 - row) / edgeMargin,
        1,
      );
      const pinFactor = colPin * colPin * rowPin * rowPin;

      const dx = gx - mouse.x;
      const dy = gy - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      const proximity = Math.max(0, 1 - dist / INFLUENCE_RADIUS) * pinFactor;

      // Ripple displacement
      let rx = 0;
      let ry = 0;
      for (const r of ripples) {
        const rdx = gx - r.x;
        const rdy = gy - r.y;
        const rdist = Math.sqrt(rdx * rdx + rdy * rdy);
        const waveWidth = 55;
        const diff = rdist - r.radius;
        if (Math.abs(diff) < waveWidth) {
          const strength =
            (1 - Math.abs(diff) / waveWidth) * r.opacity * 18 * pinFactor;
          const angle = Math.atan2(rdy, rdx);
          const sign = diff < 0 ? -1 : 1;
          rx += Math.cos(angle) * strength * sign * -1;
          ry += Math.sin(angle) * strength * sign * -1;
        }
      }

      // Cursor warp with bell falloff
      if (dist < INFLUENCE_RADIUS && dist > 0 && pinFactor > 0) {
        const t = dist / INFLUENCE_RADIUS;
        const eased = t < 0.01 ? 0 : (1 - t) * (1 - t) * Math.min(1, dist / 60);
        const warpAmt = eased * MAX_WARP * pinFactor;
        const angle = Math.atan2(dy, dx);
        return {
          pt: {
            x: gx - Math.cos(angle) * warpAmt + rx,
            y: gy - Math.sin(angle) * warpAmt + ry,
          },
          proximity,
        };
      }

      return { pt: { x: gx + rx, y: gy + ry }, proximity };
    },
    [],
  );

  // ── Draw ────────────────────────────────────────────────────────────────────

  const draw = useCallback(
    (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { w: W, h: H } = sizeRef.current;
      if (W <= 0 || H <= 0) return;

      const isLight = themeMode === "light";
      const isMono = globalColor === "monochrome";

      const [ar, ag, ab] = accentRgb
        ? accentRgb
        : isLight
          ? [37, 99, 235]
          : [74, 158, 255];

      const theme = isLight
        ? {
            bg: isMono ? "#fafafa" : "#f4f6f9",
            dot: "rgba(15,23,42,0.05)",
            lineBase: { r: 15, g: 23, b: 42, a: isMono ? 0.1 : 0.095 },
            nodeBase: { r: 15, g: 23, b: 42, a: 0.18 },
            lineActive: isMono
              ? { r: 24, g: 24, b: 27, a: 0.65 }
              : { r: ar, g: ag, b: ab, a: 0.72 },
            nodeActive: isMono
              ? { r: 17, g: 17, b: 20, a: 0.9 }
              : { r: ar, g: ag, b: ab, a: 0.95 },
            glow: isMono ? "24,24,27" : `${ar},${ag},${ab}`,
            glowAlpha: isMono ? 0.16 : 0.24,
            ripple: isMono ? "24,24,27" : `${ar},${ag},${ab}`,
            rippleAlpha: isMono ? 0.22 : 0.3,
          }
        : {
            bg: isMono ? "#000000" : "#111216",
            dot: "rgba(255,255,255,0.048)",
            lineBase: { r: 255, g: 255, b: 255, a: 0.12 },
            nodeBase: { r: 255, g: 255, b: 255, a: 0.2 },
            lineActive: isMono
              ? { r: 255, g: 255, b: 255, a: 0.9 }
              : { r: ar, g: ag, b: ab, a: 0.88 },
            nodeActive: isMono
              ? { r: 255, g: 255, b: 255, a: 1.0 }
              : { r: ar, g: ag, b: ab, a: 1.0 },
            glow: isMono ? "255,255,255" : `${ar},${ag},${ab}`,
            glowAlpha: 0.3,
            ripple: isMono ? "255,255,255" : `${ar},${ag},${ab}`,
            rippleAlpha: 0.28,
          };

      const mouse = mouseRef.current;
      const ripples = ripplesRef.current;

      ctx.clearRect(0, 0, W, H);

      // Background
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, W, H);

      // Static background dot texture
      ctx.fillStyle = theme.dot;
      for (let x = DOT_SPACING / 2; x < W; x += DOT_SPACING) {
        for (let y = DOT_SPACING / 2; y < H; y += DOT_SPACING) {
          ctx.beginPath();
          ctx.arc(x, y, 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Update ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const age = (now - r.born) / 1000;
        r.radius = Math.max(0, age * 400);
        r.opacity = Math.max(0, 1 - age * 1.15);
        if (r.opacity <= 0) ripples.splice(i, 1);
      }

      // ── Build warped grid ─────────────────────────────────────────────────
      const cellSize = W < 640 ? CELL_SIZE_MOBILE : CELL_SIZE_DESKTOP;
      const cols = Math.max(2, Math.ceil(W / cellSize)) + 1;
      const rows = Math.max(2, Math.ceil(H / cellSize)) + 1;
      const cellW = W / (cols - 1);
      const cellH = H / (rows - 1);

      const pts: Point[][] = [];
      const prox: number[][] = [];

      for (let row = 0; row < rows; row++) {
        pts[row] = [];
        prox[row] = [];
        for (let col = 0; col < cols; col++) {
          const { pt, proximity } = getWarpedPoint(
            col * cellW,
            row * cellH,
            col,
            row,
            mouse,
            ripples,
            cols,
            rows,
          );
          pts[row][col] = pt;
          prox[row][col] = proximity;
        }
      }

      // ── Grid lines ────────────────────────────────────────────────────────
      const drawSeg = (p1: Point, p2: Point, pr1: number, pr2: number) => {
        const avg = (pr1 + pr2) / 2;
        const t = avg * avg * (3 - 2 * avg); // smoothstep
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = lerpColor(theme.lineBase, theme.lineActive, t);
        ctx.lineWidth = lerpN(0.8, 1.5, t);
        ctx.stroke();
      };

      ctx.lineCap = "butt";

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols - 1; col++) {
          drawSeg(
            pts[row][col],
            pts[row][col + 1],
            prox[row][col],
            prox[row][col + 1],
          );
        }
      }

      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows - 1; row++) {
          drawSeg(
            pts[row][col],
            pts[row + 1][col],
            prox[row][col],
            prox[row + 1][col],
          );
        }
      }

      // ── Intersection nodes ────────────────────────────────────────────────
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const p = pts[row][col];
          const pr = prox[row][col];
          const t = pr * pr * (3 - 2 * pr); // smoothstep
          const r = lerpN(NODE_BASE_RADIUS, NODE_ACTIVE_RADIUS, t);

          if (t > 0.3) {
            const glowR = r + lerpN(0, 6.5, (t - 0.3) / 0.7);
            const grd = ctx.createRadialGradient(
              p.x,
              p.y,
              r * 0.5,
              p.x,
              p.y,
              glowR,
            );
            grd.addColorStop(
              0,
              `rgba(${theme.glow},${(t * theme.glowAlpha).toFixed(3)})`,
            );
            grd.addColorStop(1, `rgba(${theme.glow},0)`);
            ctx.beginPath();
            ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
            ctx.fillStyle = grd;
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = lerpColor(theme.nodeBase, theme.nodeActive, t);
          ctx.fill();
        }
      }

      // ── Ripple rings ──────────────────────────────────────────────────────
      for (const r of ripples) {
        const safeRadius = Math.max(0, r.radius);
        ctx.beginPath();
        ctx.arc(r.x, r.y, safeRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${theme.ripple},${(r.opacity * theme.rippleAlpha).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    },
    [accentRgb, getWarpedPoint, globalColor, themeMode],
  );

  // ── Setup & loop ────────────────────────────────────────────────────────────

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isReduced = () => reducedRef.current || mqReduced.matches;

    const setSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w =
        mode === "fill"
          ? Math.max(1, container.clientWidth)
          : window.innerWidth;
      const h =
        mode === "fill"
          ? Math.max(1, container.clientHeight)
          : window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h };
      rectRef.current = container.getBoundingClientRect();
      draw(performance.now());
    };

    const getLocalCoords = (clientX: number, clientY: number): Point => {
      if (mode === "fill") {
        const rect = container.getBoundingClientRect();
        rectRef.current = rect;
        return { x: clientX - rect.left, y: clientY - rect.top };
      }
      return { x: clientX, y: clientY };
    };

    setSize();

    const ro = mode === "fill" ? new ResizeObserver(setSize) : null;
    if (ro) ro.observe(container);
    window.addEventListener("resize", setSize, { passive: true });

    let tabVisible = !document.hidden;
    const onVis = () => {
      tabVisible = !document.hidden;
      if (tabVisible && !isReduced()) {
        draw(performance.now());
      }
    };
    document.addEventListener("visibilitychange", onVis);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      targetMouseRef.current = getLocalCoords(e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      targetMouseRef.current = { x: -9999, y: -9999 };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isReduced()) return;
      const pt = getLocalCoords(e.clientX, e.clientY);
      ripplesRef.current.push({
        x: pt.x,
        y: pt.y,
        radius: 0,
        opacity: 1,
        born: performance.now(),
      });
      if (ripplesRef.current.length > MAX_RIPPLES) {
        ripplesRef.current.shift();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    const animate = (now: number) => {
      rafRef.current = requestAnimationFrame(animate);
      if (!tabVisible) return;
      if (isReduced()) return;

      const m = mouseRef.current;
      const t = targetMouseRef.current;
      m.x = lerpN(m.x, t.x, LERP_SPEED);
      m.y = lerpN(m.y, t.y, LERP_SPEED);

      draw(now);
    };

    if (!isReduced()) {
      rafRef.current = requestAnimationFrame(animate);
    }

    const onReducedChange = () => {
      if (isReduced()) {
        cancelAnimationFrame(rafRef.current);
        mouseRef.current = { x: -9999, y: -9999 };
        targetMouseRef.current = { x: -9999, y: -9999 };
        ripplesRef.current = [];
        draw(performance.now());
      } else {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(animate);
      }
    };
    mqReduced.addEventListener?.("change", onReducedChange);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro?.disconnect();
      window.removeEventListener("resize", setSize);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      mqReduced.removeEventListener?.("change", onReducedChange);
    };
  }, [draw, mode]);

  // ── Render ──────────────────────────────────────────────────────────────────

  const bgClass =
    themeMode === "light"
      ? globalColor === "monochrome"
        ? "bg-[#fafafa]"
        : "bg-[#f4f6f9]"
      : globalColor === "monochrome"
        ? "bg-[#000000]"
        : "bg-[#111216]";

  return (
    <div
      ref={containerRef}
      className={cn(
        mode === "fill"
          ? "relative h-full w-full overflow-hidden"
          : "relative min-h-screen w-full overflow-hidden",
        bgClass,
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        className={cn(
          "pointer-events-none inset-0 z-0 h-full w-full",
          mode === "fill" ? "absolute" : "fixed",
        )}
        aria-hidden="true"
      />

      {children ? (
        <div className="relative z-10 h-full w-full">{children}</div>
      ) : null}
    </div>
  );
}

export default KineticGrid;
