'use client';

import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  wobblePhase: number;
  wobbleSpeed: number;
}

interface MarketParticlesProps {
  volatility: number;
  priceDirection: 'up' | 'down' | 'neutral';
  priceHistory: number[];
}

const PARTICLE_COUNT = 60;

function createParticle(w: number, h: number): Particle {
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3,
    radius: 1 + Math.random() * 2,
    opacity: 0.2 + Math.random() * 0.5,
    wobblePhase: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.5 + Math.random() * 1.5,
  };
}

export function MarketParticles({ volatility, priceDirection, priceHistory }: MarketParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const directionBiasRef = useRef(0);
  const volatilityRef = useRef(volatility);
  const priceHistoryRef = useRef(priceHistory);

  volatilityRef.current = volatility;
  priceHistoryRef.current = priceHistory;

  // Direction bias: a gust that decays
  useEffect(() => {
    if (priceDirection === 'up') directionBiasRef.current = -1.5;
    else if (priceDirection === 'down') directionBiasRef.current = 1.5;
  }, [priceDirection]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Init particles
    particlesRef.current = Array.from({ length: PARTICLE_COUNT }, () =>
      createParticle(canvas.width, canvas.height)
    );

    let rafId: number;

    const draw = (timestamp: number) => {
      const t = timestamp / 1000;
      const w = canvas.width;
      const h = canvas.height;
      const vol = volatilityRef.current;

      ctx.clearRect(0, 0, w, h);

      // Speed scales with volatility
      const speedMult = 0.3 + vol * 2.5;
      const wobbleAmp = 0.5 + vol * 3;

      // Decay direction bias
      directionBiasRef.current *= 0.995;

      const particles = particlesRef.current;

      // --- Draw constellation chart ---
      const history = priceHistoryRef.current;
      if (history.length > 2) {
        const min = Math.min(...history);
        const max = Math.max(...history);
        const range = max - min || 1;
        const chartTop = h * 0.25;
        const chartBottom = h * 0.75;
        const chartHeight = chartBottom - chartTop;

        ctx.save();

        // Draw connecting lines
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 0.5;

        const points: [number, number][] = [];
        for (let i = 0; i < history.length; i++) {
          const px = (i / (history.length - 1)) * w;
          const py = chartBottom - ((history[i] - min) / range) * chartHeight;
          points.push([px, py]);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Draw star dots at each point
        for (let i = 0; i < points.length; i++) {
          const [px, py] = points[i];
          const isLast = i === points.length - 1;
          const starOpacity = isLast
            ? 0.5 + 0.3 * Math.sin(t * 3) // pulse for current price
            : 0.15 + (i / points.length) * 0.15; // older = fainter

          ctx.beginPath();
          const starRadius = isLast ? 2.5 : 1.5;
          ctx.arc(px, py, starRadius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${starOpacity})`;
          ctx.fill();

          // Subtle glow on last point
          if (isLast) {
            ctx.beginPath();
            ctx.arc(px, py, 6, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${0.08 + 0.05 * Math.sin(t * 3)})`;
            ctx.fill();
          }
        }

        ctx.restore();
      }

      // --- Draw particles ---
      for (const p of particles) {
        // Apply wobble
        const wobbleX = Math.sin(t * p.wobbleSpeed + p.wobblePhase) * wobbleAmp;
        const wobbleY = Math.cos(t * p.wobbleSpeed * 0.7 + p.wobblePhase) * wobbleAmp * 0.5;

        p.x += (p.vx * speedMult) + wobbleX * 0.1;
        p.y += (p.vy * speedMult) + wobbleY * 0.1 + directionBiasRef.current * 0.3;

        // Wrap around edges
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;

        // Opacity pulses faster with volatility
        const pulseSpeed = 0.3 + vol * 2;
        const alpha = p.opacity * (0.6 + 0.4 * Math.sin(t * pulseSpeed + p.wobblePhase));

        // Draw soft dot
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        gradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 5,
        pointerEvents: 'none',
      }}
    />
  );
}
