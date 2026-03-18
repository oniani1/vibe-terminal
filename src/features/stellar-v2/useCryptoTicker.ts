'use client';

import { useEffect, useRef, useState } from 'react';

export interface TickerData {
  price: number;
  priceChangePercent: number;
  high: number;
  low: number;
  volume: number;
  isConnected: boolean;
  priceHistory: number[];
  volatility: number;
}

const INITIAL: TickerData = {
  price: 0,
  priceChangePercent: 0,
  high: 0,
  low: 0,
  volume: 0,
  isConnected: false,
  priceHistory: [],
  volatility: 0,
};

const MAX_HISTORY = 120;

function computeVolatility(history: number[]): number {
  if (history.length < 5) return 0;
  const deltas: number[] = [];
  for (let i = 1; i < history.length; i++) {
    deltas.push(Math.abs(history[i] - history[i - 1]) / history[i - 1]);
  }
  const mean = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  const variance = deltas.reduce((sum, d) => sum + (d - mean) ** 2, 0) / deltas.length;
  const std = Math.sqrt(variance);
  // Normalize to 0-1 range (std of 0.001 = calm, 0.01+ = volatile)
  return Math.min(1, std / 0.005);
}

export function useCryptoTicker(symbol: string): TickerData {
  const [data, setData] = useState<TickerData>(INITIAL);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptRef = useRef(0);
  const historyRef = useRef<number[]>([]);

  useEffect(() => {
    // Reset on symbol change
    historyRef.current = [];
    setData(INITIAL);

    const wsUrl = `wss://stream.binance.com:9443/ws/${symbol}@ticker`;

    function connect() {
      if (wsRef.current?.readyState === WebSocket.OPEN) return;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setData(prev => ({ ...prev, isConnected: true }));
        attemptRef.current = 0;
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.e === '24hrTicker') {
            const price = parseFloat(msg.c);
            historyRef.current.push(price);
            if (historyRef.current.length > MAX_HISTORY) {
              historyRef.current.shift();
            }
            const priceHistory = [...historyRef.current];
            const volatility = computeVolatility(priceHistory);

            setData({
              price,
              priceChangePercent: parseFloat(msg.P),
              high: parseFloat(msg.h),
              low: parseFloat(msg.l),
              volume: parseFloat(msg.q),
              isConnected: true,
              priceHistory,
              volatility,
            });
          }
        } catch { /* ignore */ }
      };

      ws.onclose = () => {
        setData(prev => ({ ...prev, isConnected: false }));
        const delay = Math.min(1000 * Math.pow(2, attemptRef.current), 30000);
        attemptRef.current++;
        reconnectRef.current = setTimeout(connect, delay);
      };

      ws.onerror = () => ws.close();
    }

    connect();

    return () => {
      wsRef.current?.close();
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
    };
  }, [symbol]);

  return data;
}
