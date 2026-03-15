'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface NewsItem {
  id: string;
  title: string;
  source: string;
  publishedOn: number;
  url: string;
}

const FALLBACK_NEWS: NewsItem[] = [
  { id: 'f1', title: 'ETH staking deposits reach new all-time high as validators surge', source: 'CoinDesk', publishedOn: Date.now() / 1000 - 180, url: '#' },
  { id: 'f2', title: 'Ethereum L2 ecosystem TVL surpasses $45B milestone', source: 'The Block', publishedOn: Date.now() / 1000 - 1080, url: '#' },
  { id: 'f3', title: 'Vitalik outlines next phase of protocol scaling upgrades', source: 'Decrypt', publishedOn: Date.now() / 1000 - 3600, url: '#' },
  { id: 'f4', title: 'Whale wallets accumulate 200K ETH over the past week', source: 'CryptoSlate', publishedOn: Date.now() / 1000 - 7200, url: '#' },
  { id: 'f5', title: 'DeFi protocols see surge in ETH-denominated lending activity', source: 'DeFi Pulse', publishedOn: Date.now() / 1000 - 14400, url: '#' },
];

function timeAgo(timestamp: number): string {
  const seconds = Math.floor(Date.now() / 1000 - timestamp);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function NewsFeed() {
  const [news, setNews] = useState<NewsItem[]>(FALLBACK_NEWS);
  const [, setTick] = useState(0);

  const fetchNews = useCallback(async () => {
    try {
      const res = await fetch(
        'https://min-api.cryptocompare.com/data/v2/news/?lang=EN&categories=ETH'
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.Data?.length > 0) {
        setNews(
          data.Data.slice(0, 5).map((item: Record<string, unknown>) => ({
            id: String(item.id),
            title: String(item.title),
            source: String(
              (item.source_info as Record<string, string>)?.name || item.source
            ),
            publishedOn: Number(item.published_on),
            url: String(item.url),
          }))
        );
      }
    } catch {
      /* use fallback */
    }
  }, []);

  useEffect(() => {
    fetchNews();
    const newsInterval = setInterval(fetchNews, 5 * 60 * 1000);
    // Tick every 30s to refresh relative timestamps
    const tickInterval = setInterval(() => setTick(t => t + 1), 30000);
    return () => {
      clearInterval(newsInterval);
      clearInterval(tickInterval);
    };
  }, [fetchNews]);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '4vh',
        right: '3vw',
        width: '280px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        fontFamily: "'DotGothic16', monospace",
        background: 'rgba(0, 0, 0, 0.1)',
        padding: '15px',
        backdropFilter: 'blur(2px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.3)',
        animation: 'stellar-breathe-slow 9s ease-in-out infinite',
      }}
    >
      {/* Header */}
      <div
        style={{
          fontSize: '12px',
          color: 'rgba(255, 255, 255, 0.6)',
          letterSpacing: '0.15em',
          textTransform: 'lowercase',
          paddingBottom: '4px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.15)',
        }}
      >
        <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>* </span>
        eth signals
      </div>

      {/* News items with crossfade */}
      <AnimatePresence mode="popLayout">
        {news.map(item => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0.3, y: 4 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            style={{
              borderBottom: '1px dotted rgba(255, 255, 255, 0.08)',
              paddingBottom: '8px',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                color: 'rgba(255, 255, 255, 0.85)',
                lineHeight: 1.5,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {item.title.toLowerCase()}
            </div>
            <div
              style={{
                fontSize: '10px',
                color: 'rgba(255, 255, 255, 0.35)',
                marginTop: '3px',
                letterSpacing: '0.05em',
              }}
            >
              {item.source.toLowerCase()} · {timeAgo(item.publishedOn)}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
