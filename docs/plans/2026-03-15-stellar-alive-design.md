# Stellar Terminal: "Everything Feels Alive" Animation Redesign

**Date:** 2026-03-15
**Approach:** A + B Hybrid — Breathing Rhythms + Data-Reactive Accents

## Problem

The Stellar Terminal UI feels static between data updates. Elements snap to new values, panels sit motionless, and the visualizer is mechanically random. For a "dreamy, calm, poetic" terminal, every pixel should feel alive.

## Design

### 1. Price Glow Breathing + Shimmer

**Glow breathing:** Drop-shadow pulses on an 8s sine cycle — expanding and contracting intensity. Runs continuously, independent of data. Directional color (green/red) still changes on ticks; the pulse persists underneath.

**Star pattern drift:** `backgroundPosition` of the star SVG fill shifts continuously (`0,0` → `14px,14px` over 20s, looping). Stars inside the text appear to shimmer/drift.

**Price flash ripple:** On direction change, a radial glow ring expands outward from the price (`scale(1)` → `scale(1.5)`, opacity 0.6 → 0, duration 1.5s). Single heartbeat, not flashy.

### 2. Organic Visualizer

**Sine-wave bars:** Each of 12 bars gets 2-3 sine waves with different frequencies (0.8Hz–3Hz) and amplitudes. Bars near each other share some frequencies but offset phases — wave appears to travel through the bars.

**requestAnimationFrame:** Replace `setInterval(150ms)` with rAF loop for 60fps interpolation.

**Idle breathing:** When paused, bars don't snap flat — they settle to gentle 2-3px oscillation over 800ms.

**Play/pause ramp:** Amplitude ramps up/down over 800ms on toggle, not instant jump.

### 3. Market Info Spring Animation

**Spring-animated numbers:** Each numeric value (vol, high, low, change%) gets its own `useSpring`. Numbers roll smoothly on WebSocket data push.

**Staggered update pulse:** On new data, a subtle opacity pulse (1.0 → 0.7 → 1.0, 400ms) cascades down info lines with 80ms stagger. Terminal "receiving" data.

### 4. Background Hue Shift

**Sentiment-driven filter:** `hue-rotate` and `saturate` gradually shift based on `priceChangePercent`. Positive → warmer/saturated. Negative → cooler/desaturated. Transition: 10-15s.

**Baseline oscillation:** Even without data changes, hue oscillates 3-5 degrees over 60s.

### 5. Panel Breathing + News Crossfade

**Opacity breathing:** Lofi player: 6s cycle (0.88 → 1.0). News feed: 9s cycle (0.85 → 1.0). Different periods prevent mechanical sync.

**News crossfade:** Old items fade to 0.3 opacity + shift down 4px. New item enters at opacity 0, fades to full over 600ms.

### 6. Tagline Rotation

Cycle through poetic lines every 30s with 2s crossfade:
- "what if it all breaks out"
- "the charts are dreaming again"
- "somewhere a whale is sleeping"
- "nothing is real until the candle closes"
- "we hold because we imagine"

1s fade out → 1s fade in. Always one line visible.

## Components Affected

- `StarPrice.tsx` — glow breathing, pattern drift, ripple, tagline rotation
- `LofiPlayer.tsx` — organic visualizer (full rewrite of bar animation)
- `MarketInfo.tsx` — spring-animated values, stagger pulse
- `NewsFeed.tsx` — item crossfade animations
- `StellarTerminal.tsx` — background hue shift, panel breathing
- `globals.css` — new keyframes for pattern drift, breathing, ripple

## Out of Scope

- Mouse/cursor interaction (future enhancement)
- Entrance choreography (future enhancement)
- Sound reactivity (future enhancement)
