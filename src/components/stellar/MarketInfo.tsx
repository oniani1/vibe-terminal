'use client';

import { useEffect, useRef, useState } from 'react';
import { useSpring } from 'framer-motion';
import { EthTickerData } from '@/hooks/useEthTicker';

interface MarketInfoProps {
  ticker: EthTickerData;
}

function formatVolume(vol: number): string {
  if (vol >= 1e9) return `${(vol / 1e9).toFixed(1)}b`;
  if (vol >= 1e6) return `${(vol / 1e6).toFixed(1)}m`;
  return vol.toFixed(0);
}

function formatNum(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function MarketInfo({ ticker }: MarketInfoProps) {
  // Spring-animated values (stiffness: 30, damping: 20)
  const springConfig = { stiffness: 30, damping: 20 };
  const springVol = useSpring(0, springConfig);
  const springHigh = useSpring(0, springConfig);
  const springLow = useSpring(0, springConfig);
  const springChange = useSpring(0, springConfig);

  // Display states for formatted spring output
  const [displayVol, setDisplayVol] = useState('0');
  const [displayHigh, setDisplayHigh] = useState('0.00');
  const [displayLow, setDisplayLow] = useState('0.00');
  const [displayChange, setDisplayChange] = useState('0.00');

  // Stagger pulse state: -1 = none, 0-3 = which line is pulsing
  const [pulseIndex, setPulseIndex] = useState(-1);

  // Track previous price for detecting new data
  const prevPriceRef = useRef(0);
  const staggerTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Update spring targets when ticker values change
  useEffect(() => {
    if (ticker.volume > 0) springVol.set(ticker.volume);
    if (ticker.high > 0) springHigh.set(ticker.high);
    if (ticker.low > 0) springLow.set(ticker.low);
    springChange.set(ticker.priceChangePercent);
  }, [ticker.volume, ticker.high, ticker.low, ticker.priceChangePercent, springVol, springHigh, springLow, springChange]);

  // Subscribe to spring change events for formatted display
  useEffect(() => {
    const unsubVol = springVol.on('change', (v) => {
      setDisplayVol(formatVolume(v));
    });
    return unsubVol;
  }, [springVol]);

  useEffect(() => {
    const unsubHigh = springHigh.on('change', (v) => {
      setDisplayHigh(formatNum(v));
    });
    return unsubHigh;
  }, [springHigh]);

  useEffect(() => {
    const unsubLow = springLow.on('change', (v) => {
      setDisplayLow(formatNum(v));
    });
    return unsubLow;
  }, [springLow]);

  useEffect(() => {
    const unsubChange = springChange.on('change', (v) => {
      setDisplayChange(v.toFixed(2));
    });
    return unsubChange;
  }, [springChange]);

  // Detect new data via price change and trigger stagger pulse
  useEffect(() => {
    if (ticker.price > 0 && prevPriceRef.current > 0 && ticker.price !== prevPriceRef.current) {
      // Clear any in-progress stagger
      staggerTimeoutsRef.current.forEach(clearTimeout);
      staggerTimeoutsRef.current = [];

      // Stagger: cascade pulse through lines 0-3 with 80ms delay
      for (let i = 0; i < 4; i++) {
        const t = setTimeout(() => setPulseIndex(i), i * 80);
        staggerTimeoutsRef.current.push(t);
      }

      // Reset after 400ms from last pulse start
      const resetT = setTimeout(() => setPulseIndex(-1), 3 * 80 + 400);
      staggerTimeoutsRef.current.push(resetT);
    }
    prevPriceRef.current = ticker.price;
  }, [ticker.price]);

  // Cleanup stagger timeouts on unmount
  useEffect(() => {
    return () => {
      staggerTimeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  // Use display value's sign for color (spring may transition through zero)
  const changeNum = parseFloat(displayChange);
  const isPositive = isNaN(changeNum) ? ticker.priceChangePercent >= 0 : changeNum >= 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: '4vh',
        left: '3vw',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        fontSize: '14px',
        letterSpacing: '0.1em',
        textTransform: 'lowercase',
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: "'DotGothic16', monospace",
      }}
    >
      <div
        style={{
          fontSize: '24px',
          color: 'rgba(255, 255, 255, 0.95)',
          marginBottom: '8px',
          letterSpacing: '0.2em',
        }}
      >
        ETH / USD
      </div>
      <span>
        <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>* </span>
        status: {ticker.isConnected ? 'connected' : 'disconnected'}
      </span>
      <span
        style={{
          opacity: pulseIndex === 0 ? 0.7 : 1,
          transition: 'opacity 0.4s ease',
        }}
      >
        <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>* </span>
        24h vol: {displayVol}
      </span>
      <span
        style={{
          opacity: pulseIndex === 1 ? 0.7 : 1,
          transition: 'opacity 0.4s ease',
        }}
      >
        <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>* </span>
        high: {displayHigh}
      </span>
      <span
        style={{
          opacity: pulseIndex === 2 ? 0.7 : 1,
          transition: 'opacity 0.4s ease',
        }}
      >
        <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>* </span>
        low: {displayLow}
      </span>
      <span
        style={{
          color: isPositive ? 'rgba(130, 255, 180, 0.9)' : 'rgba(255, 120, 120, 0.9)',
          marginTop: '8px',
          transition: 'color 1s ease, opacity 0.4s ease',
          textShadow: isPositive
            ? '0 0 8px rgba(130, 255, 180, 0.3)'
            : '0 0 8px rgba(255, 120, 120, 0.3)',
          opacity: pulseIndex === 3 ? 0.7 : 1,
        }}
      >
        {isPositive ? '+ ' : ''}{displayChange}%
      </span>
    </div>
  );
}
