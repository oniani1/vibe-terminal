'use client';

import { useEffect, useRef, useState } from 'react';
import { useSpring } from 'framer-motion';
import { TickerData, CoinSymbol } from '@/hooks/useCryptoTicker';

const COINS: CoinSymbol[] = ['SOL', 'BTC', 'ETH'];

interface MarketInfoProps {
  ticker: TickerData;
  coin: CoinSymbol;
  onCoinChange: (coin: CoinSymbol) => void;
}

function formatVolume(vol: number): string {
  if (vol >= 1e9) return `${(vol / 1e9).toFixed(1)}b`;
  if (vol >= 1e6) return `${(vol / 1e6).toFixed(1)}m`;
  return vol.toFixed(0);
}

function formatNum(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function MarketInfo({ ticker, coin, onCoinChange }: MarketInfoProps) {
  const springConfig = { stiffness: 30, damping: 20 };
  const springVol = useSpring(0, springConfig);
  const springHigh = useSpring(0, springConfig);
  const springLow = useSpring(0, springConfig);
  const springChange = useSpring(0, springConfig);

  const [displayVol, setDisplayVol] = useState('0');
  const [displayHigh, setDisplayHigh] = useState('0.00');
  const [displayLow, setDisplayLow] = useState('0.00');
  const [displayChange, setDisplayChange] = useState('0.00');

  const [pulseIndex, setPulseIndex] = useState(-1);
  const prevPriceRef = useRef(0);
  const staggerTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (ticker.volume > 0) springVol.set(ticker.volume);
    if (ticker.high > 0) springHigh.set(ticker.high);
    if (ticker.low > 0) springLow.set(ticker.low);
    springChange.set(ticker.priceChangePercent);
  }, [ticker.volume, ticker.high, ticker.low, ticker.priceChangePercent, springVol, springHigh, springLow, springChange]);

  useEffect(() => {
    const unsub = springVol.on('change', (v) => setDisplayVol(formatVolume(v)));
    return unsub;
  }, [springVol]);

  useEffect(() => {
    const unsub = springHigh.on('change', (v) => setDisplayHigh(formatNum(v)));
    return unsub;
  }, [springHigh]);

  useEffect(() => {
    const unsub = springLow.on('change', (v) => setDisplayLow(formatNum(v)));
    return unsub;
  }, [springLow]);

  useEffect(() => {
    const unsub = springChange.on('change', (v) => setDisplayChange(v.toFixed(2)));
    return unsub;
  }, [springChange]);

  useEffect(() => {
    if (ticker.price > 0 && prevPriceRef.current > 0 && ticker.price !== prevPriceRef.current) {
      staggerTimeoutsRef.current.forEach(clearTimeout);
      staggerTimeoutsRef.current = [];
      for (let i = 0; i < 4; i++) {
        const t = setTimeout(() => setPulseIndex(i), i * 80);
        staggerTimeoutsRef.current.push(t);
      }
      const resetT = setTimeout(() => setPulseIndex(-1), 3 * 80 + 400);
      staggerTimeoutsRef.current.push(resetT);
    }
    prevPriceRef.current = ticker.price;
  }, [ticker.price]);

  useEffect(() => {
    return () => staggerTimeoutsRef.current.forEach(clearTimeout);
  }, []);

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
      {/* Coin selector */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          fontSize: '24px',
          marginBottom: '8px',
          letterSpacing: '0.2em',
        }}
      >
        {COINS.map((c) => (
          <span
            key={c}
            onClick={() => onCoinChange(c)}
            style={{
              color: c === coin ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.25)',
              cursor: 'pointer',
              transition: 'color 0.3s ease',
            }}
          >
            {c}
          </span>
        ))}
        <span style={{ color: 'rgba(255, 255, 255, 0.25)', fontSize: '24px' }}>
          / usd
        </span>
      </div>

      <span>
        <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>* </span>
        status: {ticker.isConnected ? 'connected' : 'disconnected'}
      </span>
      <span style={{ opacity: pulseIndex === 0 ? 0.7 : 1, transition: 'opacity 0.4s ease' }}>
        <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>* </span>
        24h vol: {displayVol}
      </span>
      <span style={{ opacity: pulseIndex === 1 ? 0.7 : 1, transition: 'opacity 0.4s ease' }}>
        <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>* </span>
        high: {displayHigh}
      </span>
      <span style={{ opacity: pulseIndex === 2 ? 0.7 : 1, transition: 'opacity 0.4s ease' }}>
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
