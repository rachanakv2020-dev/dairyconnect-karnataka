import React, { useEffect, useRef } from 'react';

export type AsciiStreamMode = 'cross' | 'burnout';

export interface AsciiRainProps {
  /** Fall speed multiplier (0.2 - 3.0) */
  speed?: number;
  /** Fall angle in degrees (-35 to 35; 0 = straight down) */
  angle?: number;
  /** Column density fraction (0.2 - 1.0) */
  density?: number;
  /** Characters used for rain streams */
  charset?: string;
  /** Randomly mutate glyphs inside trails while falling */
  shuffle?: boolean;
  /** 'cross' streams travel past the bottom; 'burnout' fade & respawn early */
  streamMode?: AsciiStreamMode;
  /** Glyph size in CSS pixels */
  fontSize?: number;
  /** Bright head glyph color */
  headColor?: string;
  /** Glow shadow color behind head glyph */
  glowColor?: string;
  /** Trailing tail RGB color (formatted "r, g, b") */
  tailRgb?: string;
  /** Overall canvas opacity (0 - 1) */
  opacity?: number;
  /** Pause animation loop (still renders a calm static frame) */
  paused?: boolean;
  className?: string;
}

interface Stream {
  y: number;
  speedMult: number;
  length: number;
  maxTravel: number;
  cooldown: number;
  glyphs: string[];
  fade: number;
  active: boolean;
}

const DEFAULT_CHARSET = '01ಅಆಇಈಉಊಕಖಗಘಚಜಟಡಣತದನಪಬಮಯರಲವಶಸಹL₹%•+*/=';

function pickChar(chars: string[]): string {
  return chars[Math.floor(Math.random() * chars.length)] || '0';
}

export const AsciiRain: React.FC<AsciiRainProps> = ({
  speed = 0.75,
  angle = 0,
  density = 0.65,
  charset = DEFAULT_CHARSET,
  shuffle = true,
  streamMode = 'cross',
  fontSize = 15,
  headColor = '#FFE6A3',
  glowColor = '#D99B26',
  tailRgb = '79, 161, 113',
  opacity = 0.42,
  paused = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const configRef = useRef({
    speed,
    angle,
    density,
    charset,
    shuffle,
    streamMode,
    fontSize,
    headColor,
    glowColor,
    tailRgb,
  });

  useEffect(() => {
    configRef.current = {
      speed,
      angle,
      density,
      charset,
      shuffle,
      streamMode,
      fontSize,
      headColor,
      glowColor,
      tailRgb,
    };
  }, [speed, angle, density, charset, shuffle, streamMode, fontSize, headColor, glowColor, tailRgb]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();
    let streams: Stream[] = [];
    let colCount = 0;
    let fieldW = 0;
    let fieldH = 0;
    let lastCharset = '';
    let lastFontSize = 0;
    let lastStreamMode: AsciiStreamMode = configRef.current.streamMode;

    const getChars = () => {
      const raw = configRef.current.charset.trim();
      const arr = Array.from(raw.length > 0 ? raw : DEFAULT_CHARSET);
      return arr.length > 0 ? arr : ['0', '1'];
    };

    const createStream = (chars: string[], maxRows: number, randomStart: boolean): Stream => {
      const length = 7 + Math.floor(Math.random() * 14);
      const maxTravel =
        configRef.current.streamMode === 'burnout'
          ? Math.max(length + 3, Math.floor(maxRows * (0.35 + Math.random() * 0.52)))
          : maxRows + length + 4;
      const startY = randomStart
        ? Math.random() * (maxRows + length) - length
        : -Math.random() * 14 - 1;
      const glyphs = Array.from({ length }, () => pickChar(chars));
      const active = Math.random() < configRef.current.density;
      return {
        y: startY,
        speedMult: 0.65 + Math.random() * 0.85,
        length,
        maxTravel,
        cooldown: active ? 0 : Math.random() * 2.5,
        glyphs,
        fade: 1,
        active,
      };
    };

    const rebuildGrid = () => {
      const cfg = configRef.current;
      const fSize = Math.max(10, Math.min(28, cfg.fontSize));
      // Overscan rotated field so angled streams always fill the entire viewport
      const diag = Math.ceil(Math.hypot(width, height));
      fieldW = Math.max(width, diag * 1.15);
      fieldH = Math.max(height, diag * 1.15);
      const colStep = fSize * 1.12;
      const nextCols = Math.max(8, Math.ceil(fieldW / colStep));
      const maxRows = Math.ceil(fieldH / fSize);
      const chars = getChars();

      if (nextCols !== colCount || fSize !== lastFontSize) {
        colCount = nextCols;
        lastFontSize = fSize;
        streams = Array.from({ length: colCount }, () => createStream(chars, maxRows, true));
      } else if (cfg.charset !== lastCharset) {
        streams.forEach((s) => {
          s.glyphs = s.glyphs.map(() => pickChar(chars));
        });
      }
      if (cfg.streamMode !== lastStreamMode) {
        streams.forEach((s) => {
          s.maxTravel =
            cfg.streamMode === 'burnout'
              ? Math.max(s.length + 3, Math.floor(maxRows * (0.35 + Math.random() * 0.52)))
              : maxRows + s.length + 4;
          s.fade = 1;
        });
        lastStreamMode = cfg.streamMode;
      }
      lastCharset = cfg.charset;
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      rebuildGrid();
    };

    const renderFrame = (dtSec: number, animate: boolean) => {
      const cfg = configRef.current;
      const fSize = Math.max(10, Math.min(28, cfg.fontSize));
      const colStep = fSize * 1.12;
      const maxRows = Math.ceil(fieldH / fSize);
      const chars = getChars();

      if (cfg.charset !== lastCharset || fSize !== lastFontSize || cfg.streamMode !== lastStreamMode) {
        rebuildGrid();
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const rad = (cfg.angle * Math.PI) / 180;
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(rad);
      ctx.translate(-fieldW / 2, -fieldH / 2);

      ctx.font = `600 ${fSize}px "Noto Sans Kannada", "Plus Jakarta Sans", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const baseCellsPerSec = 9.5 * cfg.speed;

      for (let i = 0; i < streams.length; i++) {
        const s = streams[i];

        if (animate) {
          if (!s.active) {
            s.cooldown -= dtSec * Math.max(0.4, cfg.speed);
            if (s.cooldown <= 0) {
              if (Math.random() < cfg.density) {
                streams[i] = createStream(chars, maxRows, false);
                streams[i].active = true;
              } else {
                s.cooldown = 0.6 + Math.random() * 1.6;
              }
            }
            continue;
          }

          s.y += baseCellsPerSec * s.speedMult * dtSec;

          if (cfg.shuffle && Math.random() < Math.min(0.45, dtSec * 8)) {
            const idx = Math.floor(Math.random() * s.glyphs.length);
            s.glyphs[idx] = pickChar(chars);
          }

          if (cfg.streamMode === 'burnout') {
            const progress = s.y / Math.max(1, s.maxTravel);
            if (progress > 0.72) {
              s.fade = Math.max(0, 1 - (progress - 0.72) / 0.28);
            } else {
              s.fade = 1;
            }
            if (s.y >= s.maxTravel || s.fade <= 0.01) {
              const respawn = createStream(chars, maxRows, false);
              respawn.active = Math.random() < cfg.density;
              respawn.cooldown = respawn.active ? 0 : 0.3 + Math.random() * 1.8;
              streams[i] = respawn;
              continue;
            }
          } else {
            s.fade = 1;
            if (s.y - s.length > maxRows + 2) {
              const respawn = createStream(chars, maxRows, false);
              respawn.active = Math.random() < cfg.density;
              respawn.cooldown = respawn.active ? 0 : 0.2 + Math.random() * 1.5;
              streams[i] = respawn;
              continue;
            }
          }
        } else if (!s.active) {
          continue;
        }

        const x = i * colStep + colStep / 2;
        const headRow = Math.floor(s.y);

        // Draw tail glyphs first (from oldest faintest to brightest near head)
        for (let t = s.length - 1; t >= 1; t--) {
          const gy = (headRow - t) * fSize;
          if (gy < -fSize || gy > fieldH + fSize) continue;
          const tailRatio = 1 - t / s.length;
          const alpha = Math.pow(tailRatio, 1.45) * 0.78 * s.fade;
          if (alpha < 0.025) continue;
          ctx.shadowBlur = 0;
          ctx.fillStyle = `rgba(${cfg.tailRgb}, ${alpha.toFixed(3)})`;
          ctx.fillText(s.glyphs[t % s.glyphs.length], x, gy);
        }

        // Draw glowing bright head glyph
        const headY = headRow * fSize;
        if (headY >= -fSize && headY <= fieldH + fSize) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, s.fade);
          ctx.shadowColor = cfg.glowColor;
          ctx.shadowBlur = 10;
          ctx.fillStyle = cfg.headColor;
          ctx.fillText(s.glyphs[0], x, headY);
          ctx.restore();
        }
      }

      ctx.restore();
    };

    resize();
    renderFrame(0, false);

    const ro = new ResizeObserver(() => {
      resize();
      if (paused || prefersReducedMotion) {
        renderFrame(0, false);
      }
    });
    ro.observe(parent);

    const shouldAnimate = !paused && !prefersReducedMotion;
    if (shouldAnimate) {
      const loop = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        renderFrame(dt, true);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
      style={{ opacity }}
    />
  );
};
