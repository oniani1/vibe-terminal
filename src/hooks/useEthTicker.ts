'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export interface EthTickerData {
  price: number;
  priceChangePercent: number;
  high: number;
  low: number;
  volume: number;
  isConnected: boolean;
}

const WS_URL = 'wss://stream.binance.com:9443/ws/ethusdt@ticker';

export function useEthTicker(): EthTickerData {
  const [data, setData] = useState<EthTickerData>({
    price: 0,
    priceChangePercent: 0,
    high: 0,
    low: 0,
    volume: 0,
    isConnected: false,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptRef = useRef(0);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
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
      } catch { /* ignore malformed messages */ }
    };

    ws.onclose = () => {
      setData(prev => ({ ...prev, isConnected: false }));
      const delay = Math.min(1000 * Math.pow(2, attemptRef.current), 30000);
      attemptRef.current++;
      reconnectRef.current = setTimeout(connect, delay);
    };

    ws.onerror = () => ws.close();
  }, []);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
    };
  }, [connect]);

  return data;
}
