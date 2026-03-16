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
  const [news, setNews] = useState<NewsItem[]>([]);
  const [, setTick] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const fetchNews = useCallback(async () => {
    try {
      // Cointelegraph Solana RSS via rss2json (no API key needed)
      const res = await fetch(
        'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fcointelegraph.com%2Frss%2Ftag%2Fsolana'
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.status === 'ok' && data.items?.length > 0) {
        setNews(
          data.items.slice(0, 5).map((item: Record<string, unknown>, i: number) => ({
            id: String(item.guid || i),
            title: String(item.title),
            source: String(item.author || 'Cointelegraph').replace('Cointelegraph by ', ''),
            publishedOn: Math.floor(new Date(String(item.pubDate)).getTime() / 1000),
            url: String(item.link),
          }))
        );
      }
    } catch {
      /* keep existing */
    }
  }, []);

  useEffect(() => {
    fetchNews();
    const newsInterval = setInterval(fetchNews, 5 * 60 * 1000);
    const tickInterval = setInterval(() => setTick(t => t + 1), 30000);
    return () => {
      clearInterval(newsInterval);
      clearInterval(tickInterval);
    };
  }, [fetchNews]);

  if (news.length === 0) return null;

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
        sol signals
      </div>

      {/* News items */}
      <AnimatePresence mode="popLayout">
        {news.map(item => {
          const isHovered = hoveredId === item.id;
          return (
            <motion.a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.3, y: 4 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                display: 'block',
                textDecoration: 'none',
                borderBottom: '1px dotted rgba(255, 255, 255, 0.08)',
                paddingBottom: '8px',
                paddingLeft: '6px',
                borderLeft: isHovered
                  ? '1px solid rgba(255, 255, 255, 0.5)'
                  : '1px solid transparent',
                transform: isHovered ? 'translateX(3px)' : 'translateX(0)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  color: isHovered
                    ? 'rgba(255, 255, 255, 1)'
                    : 'rgba(255, 255, 255, 0.85)',
                  lineHeight: 1.5,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  transition: 'color 0.3s ease',
                }}
              >
                {item.title.toLowerCase()}
              </div>
              <div
                style={{
                  fontSize: '10px',
                  color: isHovered
                    ? 'rgba(255, 255, 255, 0.55)'
                    : 'rgba(255, 255, 255, 0.35)',
                  marginTop: '3px',
                  letterSpacing: '0.05em',
                  transition: 'color 0.3s ease',
                }}
              >
                {item.source.toLowerCase()} · {timeAgo(item.publishedOn)}
              </div>
            </motion.a>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
