'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export interface TickerData {
  price: number;
  priceChangePercent: number;
  high: number;
  low: number;
  volume: number;
  isConnected: boolean;
}

const INITIAL: TickerData = {
  price: 0,
  priceChangePercent: 0,
  high: 0,
  low: 0,
  volume: 0,
  isConnected: false,
};

export function useSolTicker(): TickerData {
  const [data, setData] = useState<TickerData>(INITIAL);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptRef = useRef(0);

  useEffect(() => {
    const wsUrl = 'wss://stream.binance.com:9443/ws/solusdt@ticker';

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
            setData({
              price: parseFloat(msg.c),
              priceChangePercent: parseFloat(msg.P),
              high: parseFloat(msg.h),
              low: parseFloat(msg.l),
              volume: parseFloat(msg.q),
              isConnected: true,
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
  }, []);

  return data;
}
