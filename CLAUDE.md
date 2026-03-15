# Vibe Terminal

Ambient crypto terminals — each a self-contained world with its own aesthetic identity. Live market data rendered as atmosphere, not utility.

## Tech Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4, Framer Motion, D3.js
- WebGL shaders, Canvas 2D, SVG parallax
- Binance WebSocket for real-time market data
- No component libraries — all UI hand-built

## Project Structure

- `src/app/` — routes (`/` = Ghibli, `/stellar` = Stellar)
- `src/components/` — terminal-specific component folders + shared (`audio/`)
- `src/hooks/` — data hooks (`useBinanceWebSocket`, `useEthTicker`, scene/mood/time hooks)
- `src/config/` — centralized visual config (scenes, particles, chart)
- `src/lib/` — engines (particle, scene) and utilities
- `public/assets/parallax/` — SVG background layers (4 scenes x 4 layers)

## Design Context

### Users

Casual crypto watchers. People who want a beautiful, ambient screensaver that happens to show live prices. They aren't analyzing charts — they're vibing with the market. The interface should feel like something you leave on a second monitor, a mounted display, or a browser tab you never close.

### Brand Personality

**Dreamy, calm, poetic.**

The terminal whispers market data — it never shouts it. Each view is a meditation on price movement, not a tool for executing trades. The taglines matter as much as the numbers. Silence, space, and atmosphere carry the design.

### Aesthetic Direction

Each terminal is a distinct world — not a skin swap, but an entirely different artistic vision with its own typography, color language, motion philosophy, and mood. The collection should feel like visiting different rooms in a gallery, each by a different artist, unified only by the fact that somewhere in the room a price is quietly ticking.

**Current worlds:**
- **Ghibli** — Studio Ghibli-inspired nature scenes. Parallax SVG landscapes, seasonal particles (petals, fireflies, leaves, rain), nature-colored candlesticks. Time-of-day and market mood drive scene transitions.
- **Stellar** — Retro-futuristic terminal. DotGothic16 pixel font, star-pattern text fill, WebGL grain overlay, slow-panning space photography. Existential trading humor.

**Future themes should be wildly different** — not variations on dark mode. Think: watercolor, brutalist, paper-craft, underwater, desert, neon noir, solarpunk, ink wash. Each world gets its own font, palette, particle system, and philosophy.

### Anti-References (What This Must Never Become)

- **TradingView / Bloomberg** — Dense, utilitarian, data-first. No soul.
- **Generic crypto dashboards** — Cookie-cutter dark mode with neon accents, card grids, line charts.
- **Overdesigned AI aesthetic** — Purple gradients, glass cards, floating orbs, the 2024 AI startup look.
- **Cluttered information** — Too many numbers, indicators, or controls competing for attention.

### Design Principles

1. **Atmosphere over information.** Show just enough data to contextualize the mood. A single massive price, a percentage, a tagline. Never a data table.

2. **Each world is total.** Font, color, motion, particles, background, sound — everything in a terminal must feel like it belongs to one coherent artistic vision. No mixing aesthetics across worlds.

3. **Motion is breath, not decoration.** Animations should feel like natural phenomena — drifting, floating, twinkling, panning. Nothing bounces, nothing blinks aggressively. Slow timescales (10s–120s cycles). Springs over keyframes where possible.

4. **Quiet until noticed.** UI controls hide when idle. Cursors disappear. The terminal earns its screensaver status by getting out of its own way. Interactions exist but don't demand attention.

5. **Poetry belongs here.** Taglines, track titles, section headers — these aren't functional labels, they're part of the mood. "what if it all breaks out" > "ETH/USD Price". "lofi beats to long/short to" > "Now Playing: Track 1".
