'use client';

import { useState, useEffect, useRef } from 'react';

const YOUTUBE_STREAM_ID = 'jfKfPfyJRdk';
const BAR_COUNT = 12;
const TWO_PI = Math.PI * 2;

const barConfigs = Array.from({ length: BAR_COUNT }, (_, i) => ({
  freq1: 0.8 + i * 0.18,
  freq2: 1.5 + Math.sin(i * 0.7) * 0.5,
  freq3: 2.5 + Math.cos(i * 0.3) * 0.8,
  phase1: i * 0.5,
  phase2: i * 0.3 + 1,
  phase3: i * 0.8 + 2,
  amp1: 0.4,
  amp2: 0.3,
  amp3: 0.15,
}));

import type { BgTone } from './BackgroundPicker';

export function LofiPlayer({ tone = 'dark' }: { tone?: BgTone }) {
  const isLight = tone === 'light';
  const [isPlaying, setIsPlaying] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const targetAmpRef = useRef(0);
  const currentAmpRef = useRef(0);
  const rafIdRef = useRef<number>(0);

  targetAmpRef.current = isPlaying ? 1 : 0;

  useEffect(() => {
    let startTime: number | null = null;

    const animate = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const t = (timestamp - startTime) / 1000;

      currentAmpRef.current += (targetAmpRef.current - currentAmpRef.current) * 0.05;

      const container = containerRef.current;
      if (container) {
        const children = container.children;
        for (let i = 0; i < BAR_COUNT && i < children.length; i++) {
          const cfg = barConfigs[i];
          const child = children[i] as HTMLElement;

          const idleBreath = 12 + 3 * Math.sin(t * 0.5 + cfg.phase1);
          const active =
            50 +
            cfg.amp1 * 50 * Math.sin(t * cfg.freq1 * TWO_PI + cfg.phase1) +
            cfg.amp2 * 50 * Math.sin(t * cfg.freq2 * TWO_PI + cfg.phase2) +
            cfg.amp3 * 50 * Math.sin(t * cfg.freq3 * TWO_PI + cfg.phase3);

          const clampedActive = Math.max(5, Math.min(100, active));
          const finalHeight = idleBreath + (clampedActive - idleBreath) * currentAmpRef.current;
          child.style.height = `${finalHeight}%`;
        }
      }

      rafIdRef.current = requestAnimationFrame(animate);
    };

    rafIdRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafIdRef.current);
  }, []);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '4vh',
        left: '3vw',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        width: '280px',
        background: isLight ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.1)',
        padding: '15px',
        backdropFilter: isLight ? 'blur(8px)' : 'blur(2px)',
        borderLeft: '1px solid rgba(255, 255, 255, 0.3)',
        fontFamily: "'DotGothic16', monospace",
        animation: 'stellar-breathe-fast 6s ease-in-out infinite',
      }}
    >
      {/* Header with play toggle */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '12px',
          color: 'rgba(255, 255, 255, 0.6)',
        }}
      >
        <span>lofi radio</span>
        <button
          onClick={() => setIsPlaying(prev => !prev)}
          aria-label={isPlaying ? 'Pause lofi radio' : 'Play lofi radio'}
          style={{
            cursor: 'pointer',
            color: 'rgba(255, 255, 255, 0.8)',
            background: 'none',
            border: 'none',
            fontFamily: "'DotGothic16', monospace",
            fontSize: '12px',
          }}
        >
          {isPlaying ? '[ pause ]' : '[ play ]'}
        </button>
      </div>

      {/* Track title */}
      <div
        style={{
          fontSize: '14px',
          color: 'rgba(255, 255, 255, 0.95)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        lofi beats to long/short to
      </div>

      {/* Sine-wave visualizer bars */}
      <div
        ref={containerRef}
        aria-hidden="true"
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '3px',
          height: '15px',
          opacity: 0.7,
        }}
      >
        {Array.from({ length: BAR_COUNT }, (_, i) => (
          <div
            key={i}
            style={{
              width: '4px',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              height: '12%',
            }}
          />
        ))}
      </div>

      {/* Hidden YouTube iframe for audio */}
      {isPlaying && (
        <iframe
          src={`https://www.youtube.com/embed/${YOUTUBE_STREAM_ID}?autoplay=1&mute=0&controls=0&loop=1`}
          allow="autoplay"
          style={{
            width: 0,
            height: 0,
            border: 'none',
            position: 'absolute',
            pointerEvents: 'none',
          }}
          title="Lofi stream"
        />
      )}
    </div>
  );
}
