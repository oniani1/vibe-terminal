'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useSpring } from 'framer-motion';

interface StarPriceProps {
  price: number;
}

const STAR_SVG_URL = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12 .288l2.833 8.718h9.167l-7.417 5.389 2.833 8.718-7.416-5.388-7.417 5.388 2.833-8.718-7.416-5.389h9.167z'/%3E%3C/svg%3E")`;

type Direction = 'up' | 'down' | 'neutral';

const GLOW_COLORS: Record<Direction, [number, number, number]> = {
  up: [130, 255, 180],
  down: [255, 120, 120],
  neutral: [255, 255, 255],
};

const TAGLINES = [
  'what if it all breaks out',
  'the charts are dreaming again',
  'somewhere a whale is sleeping',
  'nothing is real until the candle closes',
  'we hold because we imagine',
];

export function StarPrice({ price }: StarPriceProps) {
  const springPrice = useSpring(0, { stiffness: 50, damping: 25 });
  const [displayPrice, setDisplayPrice] = useState('---');
  const [direction, setDirection] = useState<Direction>('neutral');
  const [showRipple, setShowRipple] = useState(false);
  const [taglineIndex, setTaglineIndex] = useState(0);

  const prevPriceRef = useRef(0);
  const prevDirectionRef = useRef<Direction>('neutral');
  const directionRef = useRef<Direction>('neutral');
  const priceTextRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const rippleTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  // Keep directionRef synced with direction state so rAF reads the latest
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  // Update spring target and direction on price change
  useEffect(() => {
    if (price > 0) {
      if (prevPriceRef.current > 0) {
        if (price > prevPriceRef.current) setDirection('up');
        else if (price < prevPriceRef.current) setDirection('down');
      }
      prevPriceRef.current = price;
      springPrice.set(price);
    }
  }, [price, springPrice]);

  // Direction ripple: fire on direction change
  useEffect(() => {
    if (direction !== prevDirectionRef.current) {
      prevDirectionRef.current = direction;

      // Don't ripple on the very first render (neutral -> neutral)
      if (direction === 'neutral' && prevDirectionRef.current === 'neutral') return;

      setShowRipple(true);
      clearTimeout(rippleTimeoutRef.current);
      rippleTimeoutRef.current = setTimeout(() => setShowRipple(false), 1500);
    }
  }, [direction]);

  // Cleanup ripple timeout
  useEffect(() => {
    return () => clearTimeout(rippleTimeoutRef.current);
  }, []);

  // Breathing glow via requestAnimationFrame (8s sine cycle)
  const glowLoop = useCallback((startTime: number) => {
    const el = priceTextRef.current;
    if (!el) {
      rafRef.current = requestAnimationFrame(() => glowLoop(startTime));
      return;
    }

    const t = (performance.now() - startTime) / 1000; // seconds
    const breath = 0.3 + 0.2 * Math.sin(t * 2 * Math.PI / 8);
    const [r, g, b] = GLOW_COLORS[directionRef.current];

    el.style.filter =
      `drop-shadow(0px 0px ${10 + breath * 20}px rgba(${r},${g},${b},${breath})) ` +
      `drop-shadow(0px 0px ${30 + breath * 20}px rgba(${r},${g},${b},${breath * 0.3}))`;

    rafRef.current = requestAnimationFrame(() => glowLoop(startTime));
  }, []);

  useEffect(() => {
    const startTime = performance.now();
    rafRef.current = requestAnimationFrame(() => glowLoop(startTime));
    return () => cancelAnimationFrame(rafRef.current);
  }, [glowLoop]);

  // Subscribe to spring value changes for display
  useEffect(() => {
    const unsubscribe = springPrice.on('change', (v) => {
      setDisplayPrice(Math.round(v).toLocaleString('en-US'));
    });
    return unsubscribe;
  }, [springPrice]);

  // Tagline rotation: cycle every 30s
  useEffect(() => {
    const interval = setInterval(() => {
      setTaglineIndex((prev) => (prev + 1) % TAGLINES.length);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const [r, g, b] = GLOW_COLORS[direction];

  return (
    <div
      style={{
        position: 'absolute',
        top: '45%',
        left: '55%',
        transform: 'translate(-50%, -50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        mixBlendMode: 'screen',
      }}
    >
      {/* Price text with star pattern + breathing glow + pattern drift */}
      <div style={{ position: 'relative' }}>
        {/* Direction ripple */}
        {showRipple && (
          <div
            key={`${direction}-${Date.now()}`}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(${r},${g},${b}, 0.15) 0%, transparent 70%)`,
              animation: 'stellar-ripple 1.5s ease-out forwards',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          />
        )}

        <div
          ref={priceTextRef}
          style={{
            position: 'relative',
            zIndex: 1,
            fontFamily: "'Arial Black', Impact, sans-serif",
            fontSize: 'clamp(8rem, 15vw, 20rem)',
            fontWeight: 900,
            lineHeight: 0.8,
            letterSpacing: '-0.05em',
            backgroundImage: STAR_SVG_URL,
            backgroundSize: '14px 14px',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            animation: 'stellar-pattern-drift 20s linear infinite',
          }}
        >
          {displayPrice}
        </div>
      </div>

      {/* Tagline with crossfade rotation */}
      <div
        style={{
          position: 'relative',
          height: '2em',
          marginTop: '1rem',
          paddingRight: '1vw',
          minWidth: '20ch',
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={taglineIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            style={{
              fontSize: '20px',
              color: 'rgba(255, 255, 255, 0.6)',
              letterSpacing: '0.15em',
              wordSpacing: '0.5em',
              textShadow: '0 2px 4px rgba(0,0,0,0.5)',
              fontFamily: "'DotGothic16', monospace",
              whiteSpace: 'nowrap',
            }}
          >
            {TAGLINES[taglineIndex]}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
