"use client";

import { useEffect, useRef } from "react";
import type { PortfolioTheme } from "@/data/themes";

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface ShockRipple {
  x: number;
  y: number;
  progress: number;
  color: string;
}

/**
 * Realistic multi-layer optical & plasma futuristic cursor:
 * - Continuous quadratic-bezier tapered plasma ribbon trail + floating ember sparks
 * - Dual counter-rotating optical reticle rings with 12 radial precision tick marks
 * - Dynamic velocity-based chromatic split rings (RGB/theme split on fast flicks)
 * - Magnetic target lock-on sonar ping when hovering buttons/links/inputs
 * - Shockwave ripples & spark burst on click
 */
export function FuturisticCursor({
  theme,
  disabled,
}: {
  theme: PortfolioTheme;
  disabled?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const innerRingRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
    };
    resize();
    window.addEventListener("resize", resize);

    let mx = -999;
    let my = -999;
    let prevMx = -999;
    let prevMy = -999;
    let rx = -999;
    let ry = -999;
    let reticleScale = 1;
    let outerAngle = 0;
    let innerAngle = 0;
    let isHoveringInteractive = false;
    let wasHovering = false;
    let isMouseDown = false;
    let active = false;

    const ribbon: TrailPoint[] = [];
    const sparks: TrailSpark[] = [];
    const ripples: ShockRipple[] = [];

    const handlePointerCoords = (
      clientX: number,
      clientY: number,
      target: EventTarget | null
    ) => {
      prevMx = mx < -200 ? clientX : mx;
      prevMy = my < -200 ? clientY : my;
      mx = clientX;
      my = clientY;
      if (!active) {
        rx = mx;
        ry = my;
        active = true;
      }

      const el = target as HTMLElement | null;
      isHoveringInteractive = Boolean(
        el?.closest?.("button, a, input, select, textarea, [role='button'], [role='menuitem']")
      );

      // Emit delicate lock-on sonar ping when entering an interactive target
      if (isHoveringInteractive && !wasHovering) {
        ripples.push({
          x: mx,
          y: my,
          progress: 0,
          color: themeRef.current.accent,
        });
      }
      wasHovering = isHoveringInteractive;

      ribbon.push({ x: mx, y: my, age: 0 });
      if (ribbon.length > 20) ribbon.shift();

      const dx = mx - prevMx;
      const dy = my - prevMy;
      const speed = Math.hypot(dx, dy);
      if (speed < 260) {
        const count = Math.min(5, Math.floor(speed / 6));
        for (let i = 0; i < count; i++) {
          if (sparks.length > 90) sparks.shift();
          const t = i / Math.max(1, count);
          sparks.push({
            x: prevMx + dx * t + (Math.random() - 0.5) * 4,
            y: prevMy + dy * t + (Math.random() - 0.5) * 4,
            vx: -dx * 0.03 + (Math.random() - 0.5) * 0.9,
            vy: -dy * 0.03 + (Math.random() - 0.5) * 0.9,
            life: 0,
            maxLife: 0.34 + Math.random() * 0.28,
            size: 0.9 + Math.random() * 1.6,
          });
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        active = false;
        return;
      }
      handlePointerCoords(e.clientX, e.clientY, e.target);
    };

    const onMouseMove = (e: MouseEvent) => {
      handlePointerCoords(e.clientX, e.clientY, e.target);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      isMouseDown = true;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        progress: 0,
        color: themeRef.current.primary,
      });
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        progress: -0.18,
        color: "#FFFFFF",
      });
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.25;
        const spd = 1.6 + Math.random() * 2.4;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          size: 1.3 + Math.random() * 1.7,
        });
      }
    };

    const onUp = () => {
      isMouseDown = false;
    };

    const onLeave = () => {
      active = false;
      ribbon.length = 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true, capture: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true, capture: true });
    window.addEventListener("pointerdown", onDown, { passive: true, capture: true });
    window.addEventListener("pointerup", onUp, { passive: true, capture: true });
    document.addEventListener("mouseleave", onLeave);

    let lastTime = performance.now();
    let raf = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;
      const curTheme = themeRef.current;

      // Critically damped tight follow clamped within 8px so reticle NEVER floats off in random space
      if (active) {
        const follow = 1 - Math.exp(-dt * 34);
        rx += (mx - rx) * follow;
        ry += (my - ry) * follow;
        const offX = rx - mx;
        const offY = ry - my;
        const dist = Math.hypot(offX, offY);
        if (dist > 8) {
          rx = mx + (offX / dist) * 8;
          ry = my + (offY / dist) * 8;
        }
      }

      const deltaFromCursor = active ? Math.hypot(mx - rx, my - ry) : 0;
      const targetScale = isMouseDown ? 0.72 : isHoveringInteractive ? 1.45 : 1.0;
      reticleScale += (targetScale - reticleScale) * Math.min(1, dt * 16);
      outerAngle += dt * (isHoveringInteractive ? 110 : 24);
      innerAngle -= dt * (isHoveringInteractive ? 140 : 38);

      if (coreRef.current) {
        coreRef.current.style.opacity = active ? "1" : "0";
        coreRef.current.style.transform = `translate3d(${mx - 3.5}px, ${my - 3.5}px, 0) scale(${
          isMouseDown ? 1.55 : 1
        })`;
      }

      if (reticleRef.current) {
        reticleRef.current.style.opacity = active ? "1" : "0";
        reticleRef.current.style.transform = `translate3d(${rx - 22}px, ${ry - 22}px, 0) scale(${reticleScale.toFixed(
          3
        )}) rotate(${outerAngle.toFixed(1)}deg)`;
      }

      if (innerRingRef.current) {
        innerRingRef.current.style.opacity = active ? "0.78" : "0";
        innerRingRef.current.style.transform = `translate3d(${mx - 13}px, ${my - 13}px, 0) scale(${(
          reticleScale * 0.92
        ).toFixed(3)}) rotate(${innerAngle.toFixed(1)}deg)`;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (active) {
        // Multi-stop optical bloom pinned directly onto the true cursor (mx, my)
        const grad = ctx.createRadialGradient(mx, my, 2, mx, my, 125);
        grad.addColorStop(0, curTheme.glowRgba);
        grad.addColorStop(0.45, "rgba(255,255,255,0.03)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mx, my, 125, 0, Math.PI * 2);
        ctx.fill();

        // Subtle chromatic offset rings only when moving fast, anchored around cursor
        if (deltaFromCursor > 1.2) {
          const offsetX = (mx - rx) * 0.4;
          const offsetY = (my - ry) * 0.4;
          ctx.lineWidth = 1;
          ctx.strokeStyle = curTheme.primary;
          ctx.globalAlpha = Math.min(0.42, deltaFromCursor * 0.06);
          ctx.beginPath();
          ctx.arc(mx - offsetX, my - offsetY, 19 * reticleScale, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = curTheme.accent;
          ctx.beginPath();
          ctx.arc(mx + offsetX, my + offsetY, 19 * reticleScale, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Smooth tapered quadratic-bezier plasma ribbon trail
      for (let i = ribbon.length - 1; i >= 0; i--) {
        ribbon[i].age += dt;
        if (ribbon[i].age > 0.26) ribbon.splice(i, 1);
      }
      if (ribbon.length >= 3) {
        for (let i = 1; i < ribbon.length; i++) {
          const p0 = ribbon[i - 1];
          const p1 = ribbon[i];
          const frac = i / ribbon.length;
          const fade = Math.max(0, 1 - p1.age / 0.26);

          ctx.strokeStyle = curTheme.primary;
          ctx.lineWidth = frac * 5.2 * fade;
          ctx.lineCap = "round";
          ctx.globalAlpha = frac * 0.35 * fade;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = frac * 1.5 * fade;
          ctx.globalAlpha = frac * 0.72 * fade;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      // Ember sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.94;
        s.vy *= 0.94;

        const alpha = (1 - s.life / s.maxLife) * 0.88;
        ctx.fillStyle = i % 3 === 0 ? "#FFFFFF" : curTheme.accent;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - (s.life / s.maxLife) * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      // Click & Hover Sonar Shockwaves
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.progress += dt * 2.0;
        if (rp.progress < 0) continue;
        if (rp.progress >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - rp.progress, 3);
        const radius = 10 + ease * 64;
        ctx.strokeStyle = rp.color;
        ctx.lineWidth = 1.3;
        ctx.globalAlpha = (1 - rp.progress) * 0.78;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove, { capture: true });
      window.removeEventListener("mousemove", onMouseMove, { capture: true });
      window.removeEventListener("pointerdown", onDown, { capture: true });
      window.removeEventListener("pointerup", onUp, { capture: true });
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 h-screen w-screen"
        style={{ mixBlendMode: "screen" }}
      />

      {/* Outer Precision Optical Reticle (44px) with Radial Brackets */}
      <div
        ref={reticleRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 h-[44px] w-[44px] opacity-0"
        style={{ willChange: "transform" }}
      >
        <div
          className="absolute inset-0 rounded-full border border-dashed opacity-55"
          style={{ borderColor: theme.accent }}
        />
        <span
          className="absolute top-0 left-1/2 h-2 w-[1.5px] -translate-x-1/2"
          style={{ backgroundColor: theme.primary }}
        />
        <span
          className="absolute bottom-0 left-1/2 h-2 w-[1.5px] -translate-x-1/2"
          style={{ backgroundColor: theme.primary }}
        />
        <span
          className="absolute top-1/2 left-0 h-[1.5px] w-2 -translate-y-1/2"
          style={{ backgroundColor: theme.primary }}
        />
        <span
          className="absolute top-1/2 right-0 h-[1.5px] w-2 -translate-y-1/2"
          style={{ backgroundColor: theme.primary }}
        />
      </div>

      {/* Counter-Rotating Inner Aperture Ring (26px) */}
      <div
        ref={innerRingRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 h-[26px] w-[26px] rounded-full border border-dotted opacity-0"
        style={{ borderColor: theme.primary, willChange: "transform" }}
      />

      {/* Instant Pinpoint Core */}
      <div
        ref={coreRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 h-[7px] w-[7px] rounded-full opacity-0"
        style={{
          backgroundColor: "#FFFFFF",
          boxShadow: `0 0 12px ${theme.primary}, 0 0 24px ${theme.accent}`,
          willChange: "transform",
        }}
      />
    </>
  );
}
