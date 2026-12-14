import { useEffect, useRef } from 'react';

interface CelebrationOverlayProps {
  active: boolean;
  winner: 'X' | 'O' | null;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  alpha: number;
  shape: 'rect' | 'circle';
}

const NEON_COLORS_X = ['#38BDF8', '#60A5FA', '#818CF8', '#E0F2FE', '#A855F7'];
const NEON_COLORS_O = ['#A855F7', '#C084FC', '#E879F9', '#38BDF8', '#F3E8FF'];

export function CelebrationOverlay({ active, winner }: CelebrationOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = winner === 'O' ? NEON_COLORS_O : NEON_COLORS_X;
    const particles: Particle[] = [];
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Create dual side-cannons + top center burst
    const spawnBurst = (originX: number, originY: number, count: number, spreadAngle: number, baseAngle: number) => {
      for (let i = 0; i < count; i++) {
        const angle = baseAngle + (Math.random() - 0.5) * spreadAngle;
        const speed = 5 + Math.random() * 10;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 5 + Math.random() * 6,
          color: palette[Math.floor(Math.random() * palette.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.22,
          alpha: 1,
          shape: Math.random() > 0.3 ? 'rect' : 'circle',
        });
      }
    };

    spawnBurst(width * 0.2, height * 0.72, 48, 1.0, -Math.PI / 3);
    spawnBurst(width * 0.8, height * 0.72, 48, 1.0, (-2 * Math.PI) / 3);
    spawnBurst(width * 0.5, height * 0.22, 40, Math.PI * 2, 0);

    let frameId = 0;
    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let aliveCount = 0;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24; // gravity
        p.vx *= 0.985; // air drag
        p.rotation += p.rotationSpeed;
        if (p.y > window.innerHeight * 0.65) {
          p.alpha -= 0.018;
        } else {
          p.alpha -= 0.005;
        }

        if (p.alpha <= 0) continue;
        aliveCount++;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (aliveCount > 0) {
        frameId = requestAnimationFrame(render);
      }
    };

    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active, winner]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-50"
    />
  );
}
