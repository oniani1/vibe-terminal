'use client';

import { useState, useEffect, useRef } from 'react';

interface Trade {
  id: number;
  isBuy: boolean;
  size: string;
  price: string;
}

interface OrderBookProps {
  currentPrice: number;
}

const tradeIdRef = { current: 0 };

function generateTrade(basePrice: number): Trade {
  const isBuy = Math.random() > 0.5;
  const size = (Math.random() * 5).toFixed(2);
  const price = (basePrice + (Math.random() * 10 - 5)).toFixed(2);
  return { id: tradeIdRef.current++, isBuy, size, price };
}

export function OrderBook({ currentPrice }: OrderBookProps) {
  const [trades, setTrades] = useState<Trade[]>([]);
  const priceRef = useRef(currentPrice);
  priceRef.current = currentPrice;

  useEffect(() => {
    const base = priceRef.current || 3420;
    const initial = Array.from({ length: 8 }, () => generateTrade(base));
    setTrades(initial);

    const interval = setInterval(() => {
      const base = priceRef.current || 3420;
      setTrades(prev => {
        const next = [generateTrade(base), ...prev];
        return next.slice(0, 8);
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '4vh',
        right: '3vw',
        width: '200px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        fontSize: '11px',
        color: 'rgba(255, 255, 255, 0.6)',
        textAlign: 'right',
        opacity: 0.8,
        fontFamily: "'DotGothic16', monospace",
      }}
    >
      {trades.map(trade => (
        <div
          key={trade.id}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderBottom: '1px dotted rgba(255, 255, 255, 0.1)',
            paddingBottom: '2px',
          }}
        >
          <span
            style={{
              color: trade.isBuy
                ? 'rgba(255, 255, 255, 0.9)'
                : 'rgba(255, 255, 255, 0.4)',
            }}
          >
            {trade.isBuy ? 'BUY ' : 'SELL'}
          </span>
          <span>
            {trade.size} @ {trade.price}
          </span>
        </div>
      ))}
    </div>
  );
}
