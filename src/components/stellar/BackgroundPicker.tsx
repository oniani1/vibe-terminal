'use client';

import { useState, useEffect, useRef } from 'react';

export type BgTone = 'dark' | 'light';

export interface BackgroundOption {
  id: string;
  label: string;
  url: string;
  position: string;
  tone: BgTone;
}

export const BACKGROUNDS: BackgroundOption[] = [
  {
    id: 'cosmos',
    label: 'cosmos',
    url: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?q=80&w=3000&auto=format&fit=crop',
    position: 'center 60%',
    tone: 'dark',
  },
  {
    id: 'last-draw',
    label: 'last draw',
    url: '/assets/backgrounds/last-draw.png',
    position: 'center center',
    tone: 'light',
  },
  {
    id: 'monolith',
    label: 'monolith',
    url: '/assets/backgrounds/monolith.png',
    position: 'center 60%',
    tone: 'light',
  },
  {
    id: 'meteor',
    label: 'meteor',
    url: '/assets/backgrounds/meteor.jpg',
    position: 'center center',
    tone: 'dark',
  },
  {
    id: 'dunes',
    label: 'dunes',
    url: '/assets/backgrounds/dunes.jpg',
    position: 'center 70%',
    tone: 'dark',
  },
  {
    id: 'misty-forest',
    label: 'misty forest',
    url: '/assets/backgrounds/misty-forest.jpg',
    position: 'center center',
    tone: 'light',
  },
  {
    id: 'canopy',
    label: 'canopy',
    url: '/assets/backgrounds/canopy.jpg',
    position: 'center center',
    tone: 'dark',
  },
  {
    id: 'iceland',
    label: 'iceland',
    url: '/assets/backgrounds/iceland.jpg',
    position: 'center center',
    tone: 'light',
  },
  {
    id: 'alpine',
    label: 'alpine',
    url: '/assets/backgrounds/alpine.jpg',
    position: 'center center',
    tone: 'dark',
  },
];

const STORAGE_KEY = 'stellar-bg';

export function BackgroundPicker({
  onChange,
}: {
  onChange: (bg: BackgroundOption) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string>('cosmos');
  const panelRef = useRef<HTMLDivElement>(null);

  // Load saved preference
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const bg = BACKGROUNDS.find((b) => b.id === saved);
      if (bg) {
        setSelected(bg.id);
        onChange(bg);
      }
    }
  }, [onChange]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const pick = (bg: BackgroundOption) => {
    setSelected(bg.id);
    localStorage.setItem(STORAGE_KEY, bg.id);
    onChange(bg);
    setOpen(false);
  };

  return (
    <div
      ref={panelRef}
      style={{
        position: 'fixed',
        bottom: '3vw',
        right: '3vw',
        zIndex: 50,
        fontFamily: "'DotGothic16', monospace",
      }}
    >
      {/* Toggle button */}
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.2)',
          background: 'rgba(0,0,0,0.3)',
          backdropFilter: 'blur(4px)',
          color: 'rgba(255,255,255,0.5)',
          cursor: 'pointer',
          fontSize: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'opacity 0.3s',
          opacity: open ? 1 : 0.4,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
        onMouseLeave={(e) =>
          (e.currentTarget.style.opacity = open ? '1' : '0.4')
        }
        title="change background"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </button>

      {/* Options panel */}
      {open && (
        <div
          style={{
            position: 'absolute',
            bottom: 40,
            right: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8,
            padding: 8,
            display: 'flex',
            gap: 8,
          }}
        >
          {BACKGROUNDS.map((bg) => (
            <button
              key={bg.id}
              onClick={() => pick(bg)}
              style={{
                width: 64,
                height: 44,
                borderRadius: 6,
                border:
                  selected === bg.id
                    ? '2px solid rgba(255,255,255,0.7)'
                    : '1px solid rgba(255,255,255,0.15)',
                overflow: 'hidden',
                cursor: 'pointer',
                padding: 0,
                position: 'relative',
                opacity: selected === bg.id ? 1 : 0.6,
                transition: 'opacity 0.2s, border 0.2s',
                background: '#111',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
              onMouseLeave={(e) =>
                (e.currentTarget.style.opacity =
                  selected === bg.id ? '1' : '0.6')
              }
              title={bg.label}
            >
              <img
                src={bg.url}
                alt={bg.label}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: bg.position,
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
