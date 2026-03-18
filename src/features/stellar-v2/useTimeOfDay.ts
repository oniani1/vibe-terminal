'use client';

import { useEffect, useState } from 'react';

export interface TimeOfDay {
  period: 'dawn' | 'morning' | 'afternoon' | 'sunset' | 'night' | 'latenight';
  hueShift: number;
  saturation: number;
  brightness: number;
}

interface PeriodConfig {
  name: TimeOfDay['period'];
  startHour: number;
  hue: number;
  sat: number;
  bright: number;
}

const PERIODS: PeriodConfig[] = [
  { name: 'latenight', startHour: 0, hue: -15, sat: 0.8, bright: 0.7 },
  { name: 'dawn', startHour: 5, hue: 10, sat: 1.2, bright: 0.85 },
  { name: 'morning', startHour: 7, hue: 0, sat: 1.0, bright: 1.0 },
  { name: 'afternoon', startHour: 11, hue: 5, sat: 1.1, bright: 1.0 },
  { name: 'sunset', startHour: 16, hue: 15, sat: 1.4, bright: 0.85 },
  { name: 'night', startHour: 19, hue: -10, sat: 0.9, bright: 0.75 },
  { name: 'latenight', startHour: 23, hue: -15, sat: 0.8, bright: 0.7 },
];

function getTimeOfDay(): TimeOfDay {
  const now = new Date();
  const hour = now.getHours() + now.getMinutes() / 60;

  // Find current and next period
  let currentIdx = 0;
  for (let i = PERIODS.length - 1; i >= 0; i--) {
    if (hour >= PERIODS[i].startHour) {
      currentIdx = i;
      break;
    }
  }

  const current = PERIODS[currentIdx];
  const next = PERIODS[(currentIdx + 1) % PERIODS.length];
  const nextStart = next.startHour <= current.startHour ? next.startHour + 24 : next.startHour;
  const progress = Math.min(1, (hour - current.startHour) / (nextStart - current.startHour));

  // Smooth interpolation between periods
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  return {
    period: current.name,
    hueShift: lerp(current.hue, next.hue, progress),
    saturation: lerp(current.sat, next.sat, progress),
    brightness: lerp(current.bright, next.bright, progress),
  };
}

export function useTimeOfDay(): TimeOfDay {
  const [time, setTime] = useState<TimeOfDay>(getTimeOfDay);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(getTimeOfDay());
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  return time;
}
