'use client';

import { useState, useEffect } from 'react';

const STAR_COUNT = 30;

interface Star {
  id: number;
  left: string;
  top: string;
  floatDelay: string;
  twinkleDelay: string;
  floatDuration: string;
  twinkleDuration: string;
  rotation: number;
}

export function StarField() {
  const [stars, setStars] = useState<Star[]>([]);

  useEffect(() => {
    setStars(
      Array.from({ length: STAR_COUNT }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}vw`,
        top: `${Math.random() * 100}vh`,
        floatDelay: `${Math.random() * 10}s`,
        twinkleDelay: `${Math.random() * 2}s`,
        floatDuration: `${10 + Math.random() * 20}s`,
        twinkleDuration: `${1 + Math.random() * 2}s`,
        rotation: Math.random() * 360,
      }))
    );
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none' }}>
      {stars.map(star => (
        <div
          key={star.id}
          style={{
            position: 'absolute',
            left: star.left,
            top: star.top,
            opacity: 0,
            pointerEvents: 'none',
            animation: `stellar-float ${star.floatDuration} linear infinite, stellar-twinkle ${star.twinkleDuration} ease-in-out infinite alternate`,
            animationDelay: `${star.floatDelay}, ${star.twinkleDelay}`,
            transform: `rotate(${star.rotation}deg)`,
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="white">
            <path d="M12 .288l2.833 8.718h9.167l-7.417 5.389 2.833 8.718-7.416-5.388-7.417 5.388 2.833-8.718-7.416-5.389h9.167z"/>
          </svg>
        </div>
      ))}
    </div>
  );
}
