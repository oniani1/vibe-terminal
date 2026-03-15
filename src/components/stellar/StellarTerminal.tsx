'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useEthTicker } from '@/hooks/useEthTicker';
import { AudioPlayer, AudioPlayerRef } from '@/components/audio/AudioPlayer';
import { GrainCanvas } from './GrainCanvas';
import { StarField } from './StarField';
import { MarketInfo } from './MarketInfo';
import { StarPrice } from './StarPrice';
import { LofiPlayer } from './LofiPlayer';
import { NewsFeed } from './NewsFeed';

export function StellarTerminal() {
  const ticker = useEthTicker();
  const audioRef = useRef<AudioPlayerRef>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const changePercentRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasClicked, setHasClicked] = useState(false);

  // Keep changePercentRef synced with ticker data
  changePercentRef.current = ticker.priceChangePercent;

  // Load DotGothic16 font
  useEffect(() => {
    if (!document.querySelector('link[href*="DotGothic16"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=DotGothic16&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  // Background hue shift rAF loop
  useEffect(() => {
    const currentHue = { value: -5 };
    const currentSat = { value: 1.4 };
    let rafId: number;

    const animate = (timestamp: number) => {
      const t = timestamp / 1000; // time in seconds

      // Target hue: sentiment shift + 60-second oscillation
      const targetHue = -5 + changePercentRef.current * 2 + 3 * Math.sin(t * 2 * Math.PI / 60);

      // Target saturation: clamped between 1.0 and 1.8
      const targetSat = Math.max(1.0, Math.min(1.8, 1.4 + changePercentRef.current * 0.05));

      // Glacially slow lerp (~10s convergence at 0.003 per frame)
      currentHue.value += (targetHue - currentHue.value) * 0.003;
      currentSat.value += (targetSat - currentSat.value) * 0.003;

      if (bgRef.current) {
        bgRef.current.style.filter = `brightness(0.85) contrast(1.15) saturate(${currentSat.value}) sepia(0.15) hue-rotate(${currentHue.value}deg)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleFirstClick = useCallback(() => {
    if (!hasClicked) {
      setHasClicked(true);
      setIsPlaying(true);
    }
  }, [hasClicked]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying(prev => !prev);
    audioRef.current?.toggleMute();
  }, []);

  return (
    <div
      onClick={handleFirstClick}
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        backgroundColor: '#1a232c',
        fontFamily: "'DotGothic16', monospace",
        color: 'rgba(255, 255, 255, 0.95)',
        userSelect: 'none',
        cursor: 'default',
      }}
    >
      {/* Background image with pan animation — filter driven by rAF loop */}
      <div
        ref={bgRef}
        className="stellar-bg-pan"
        style={{
          position: 'absolute',
          top: '-5%',
          left: '-5%',
          width: '110%',
          height: '110%',
          backgroundImage: "url('https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?q=80&w=3000&auto=format&fit=crop')",
          backgroundSize: 'cover',
          backgroundPosition: 'center 70%',
          zIndex: 0,
        }}
      />

      {/* Grain overlay */}
      <GrainCanvas />

      {/* Star field */}
      <StarField />

      {/* Terminal UI */}
      <main
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          padding: '3vw',
        }}
      >
        <MarketInfo ticker={ticker} />
        <StarPrice price={ticker.price} />
        <LofiPlayer isPlaying={isPlaying} onTogglePlay={handleTogglePlay} />
        <NewsFeed />
      </main>

      {/* Navigation to Ghibli terminal */}
      <Link
        href="/"
        style={{
          position: 'fixed',
          top: '4vh',
          right: '3vw',
          zIndex: 200,
          color: 'rgba(255, 255, 255, 0.3)',
          fontSize: '12px',
          letterSpacing: '0.1em',
          textDecoration: 'none',
          fontFamily: "'DotGothic16', monospace",
          transition: 'color 0.2s',
        }}
        onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)')}
        onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.3)')}
      >
        ghibli &rarr;
      </Link>

      {/* Audio */}
      <AudioPlayer ref={audioRef} />

      {/* First-click prompt */}
      {!hasClicked && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 150,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            className="animate-pulse"
            style={{
              color: 'rgba(255, 255, 255, 0.4)',
              fontSize: '18px',
              letterSpacing: '0.15em',
              fontFamily: "'DotGothic16', monospace",
            }}
          >
            click anywhere to begin
          </div>
        </div>
      )}
    </div>
  );
}
