## Active Project
Vibe Terminal — Stellar Terminal

## Current State
Last completed: Full Stellar Terminal refactor — multi-coin, star price, taglines, news, lofi player
Currently attempting: Awaiting user direction on next feature/change
Next action: User will say "continue" — pick up from here and ask what they want next

## Uncommitted Changes (all pass tsc)
- `src/app/page.tsx` — redirects `/` to `/stellar`
- `src/app/stellar/page.tsx` — updated description to SOL/USD
- `src/hooks/useCryptoTicker.ts` — NEW: replaces useEthTicker, supports SOL/BTC/ETH via Binance WS
- `src/hooks/useEthTicker.ts` — DELETED
- `src/components/stellar/StellarTerminal.tsx` — refactored: uses useCryptoTicker, coin switching, rAF hue shift
- `src/components/stellar/StarPrice.tsx` — star-pattern text fill, breathing glow (green/red/white), ~200 shuffled taglines rotating every 25s
- `src/components/stellar/MarketInfo.tsx` — coin selector (SOL/BTC/ETH), spring-animated stats, staggered pulse on price change
- `src/components/stellar/NewsFeed.tsx` — Cointelegraph Solana RSS via rss2json, hover effects, time-ago display
- `src/components/stellar/LofiPlayer.tsx` — sine-wave visualizer bars, hidden YouTube iframe audio
- `src/app/globals.css` — added stellar keyframe animations (pattern-drift, ripple, breathe-slow/fast)
- `package-lock.json` — minor dep changes

## Key Decisions
- Replaced useEthTicker with useCryptoTicker (SOL/BTC/ETH)
- Home page redirects to /stellar (Ghibli terminal not active)
- News feed uses Cointelegraph Solana RSS via rss2json (no API key)
- Lofi player embeds YouTube iframe (jfKfPfyJRdk) for audio
- All animations use rAF loops or CSS keyframes, no JS intervals for visual updates

## Blockers
None — tsc passes clean, all changes uncommitted
