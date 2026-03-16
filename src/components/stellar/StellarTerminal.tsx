'use client';

import { useRef, useState, useEffect } from 'react';
import { useCryptoTicker, CoinSymbol } from '@/hooks/useCryptoTicker';
import { GrainCanvas } from './GrainCanvas';
import { StarField } from './StarField';
import { MarketInfo } from './MarketInfo';
import { StarPrice } from './StarPrice';
import { LofiPlayer } from './LofiPlayer';
import { NewsFeed } from './NewsFeed';

export function StellarTerminal() {
  const [coin, setCoin] = useState<CoinSymbol>('SOL');
  const ticker = useCryptoTicker(coin);
  const bgRef = useRef<HTMLDivElement>(null);
  const changePercentRef = useRef(0);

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
      const t = timestamp / 1000;
      const targetHue = -5 + changePercentRef.current * 2 + 3 * Math.sin(t * 2 * Math.PI / 60);
      const targetSat = Math.max(1.0, Math.min(1.8, 1.4 + changePercentRef.current * 0.05));

      currentHue.value += (targetHue - currentHue.value) * 0.003;
      currentSat.value += (targetSat - currentSat.value) * 0.003;

      if (bgRef.current) {
        bgRef.current.style.filter = `brightness(0.85) contrast(1.15) saturate(${currentSat.value}) sepia(0.15) hue-rotate(${currentHue.value}deg)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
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
      {/* Background image with pan animation */}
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

      {/* Vignette darkening on edges */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.35) 70%, rgba(0,0,0,0.7) 100%)',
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
        <MarketInfo ticker={ticker} coin={coin} onCoinChange={setCoin} />
        <StarPrice price={ticker.price} />
        <LofiPlayer />
        <NewsFeed />
      </main>
    </div>
  );
}
