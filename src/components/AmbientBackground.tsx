import React, { useEffect, useRef } from 'react';

interface AmbientBackgroundProps {
  theme: 'dark' | 'light';
}

/**
 * Lightweight, GPU-friendly RGB neon twisting ribbon:
 * - Zero ctx.shadowBlur (avoids per-frame CPU Gaussian blur)
 * - Caps canvas DPR to 1.25 and targets ~30 FPS for low-power devices
 * - Pauses automatically when tab is hidden
 * - Self-healing pointer distortion (mouse.energy decays smoothly to 0)
 */
export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animId = 0;
    let lastRender = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    const mouse = {
      x: width * 0.3,
      y: height * 0.4,
      tx: width * 0.3,
      ty: height * 0.4,
      energy: 0,
    };

    const updateSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();

    const handleMouseMove = (e: MouseEvent) => {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      mouse.energy = 1;
    };

    const handleMouseLeave = () => {
      mouse.energy = 0;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        mouse.tx = e.touches[0].clientX;
        mouse.ty = e.touches[0].clientY;
        mouse.energy = 1;
      }
    };

    window.addEventListener('resize', updateSize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    const isDark = theme === 'dark';

    const render = (timeMs: number) => {
      animId = requestAnimationFrame(render);

      if (document.hidden || timeMs - lastRender < 32) {
        return;
      }
      lastRender = timeMs;

      const t = timeMs * 0.0005;
      const hueBase = (timeMs * 0.032) % 360;

      mouse.x += (mouse.tx - mouse.x) * 0.1;
      mouse.y += (mouse.ty - mouse.y) * 0.1;
      mouse.energy *= 0.9;
      if (mouse.energy < 0.005) mouse.energy = 0;

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = isDark ? '#050507' : '#ffffff';
      ctx.fillRect(0, 0, width, height);

      // Additive blending in dark mode gives a free GPU neon glow without shadowBlur
      if (isDark) {
        ctx.globalCompositeOperation = 'lighter';
      }

      const isMobile = width < 640;
      const strandCount = isMobile ? 14 : width < 1024 ? 18 : 24;
      const xStep = isMobile ? 28 : 24;
      const maxRibbonHalfWidth = isMobile ? height * 0.15 : height * 0.21;

      ctx.lineWidth = isMobile ? 1.2 : 1.35;

      for (let i = 0; i < strandCount; i++) {
        const strandNorm = (i / (strandCount - 1)) * 2 - 1;
        const edgeFade = Math.cos(strandNorm * (Math.PI * 0.45));
        const alpha = 0.16 + edgeFade * 0.46;
        const hue = (hueBase + (i / strandCount) * 105) % 360;

        ctx.strokeStyle = isDark
          ? `hsla(${hue}, 96%, 68%, ${alpha.toFixed(2)})`
          : `hsla(${hue}, 88%, 38%, ${alpha.toFixed(2)})`;

        ctx.beginPath();
        for (let x = -20; x <= width + 20; x += xStep) {
          const nx = x / width;
          const spineY =
            height * (0.56 - nx * 0.14) +
            Math.sin(nx * 3.1 + t) * (height * 0.13) +
            Math.cos(nx * 1.7 - t * 0.6) * (height * 0.06);

          const twist = Math.cos(nx * 4.2 - t * 0.85 + Math.sin(nx * 2.0 + t * 0.4) * 0.8);
          const ribbonSpread = strandNorm * maxRibbonHalfWidth * twist;
          const silkRipple = Math.sin(nx * 8.0 + t * 1.1 + strandNorm * 2.0) * (isMobile ? 5 : 9);

          let y = spineY + ribbonSpread + silkRipple;

          if (mouse.energy > 0.01) {
            const dx = x - mouse.x;
            const dy = y - mouse.y;
            const distSq = dx * dx + dy * dy;
            const maxR = isMobile ? 160 : 240;
            if (distSq < maxR * maxR) {
              const influence = 1 - Math.sqrt(distSq) / maxR;
              y += Math.sin(influence * Math.PI) * (dy > 0 ? -22 : 22) * influence * mouse.energy;
            }
          }

          if (x === -20) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      aria-hidden="true"
    />
  );
};
