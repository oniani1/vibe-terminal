## Active Project
Vibe Terminal — Stellar Terminal v2 Features

## Current State
Last completed: Built all 7 features in src/features/stellar-v2/, wired into terminal
Currently attempting: User testing and refinement
Next action: Reload and test all features

## New Files (src/features/stellar-v2/)
- `coins.ts` — SOL/BTC/ETH coin configs with accent hues and news tags
- `useCryptoTicker.ts` — Multi-coin WebSocket hook with priceHistory + volatility
- `useKeyboardNav.ts` — Keyboard event handler hook
- `useTimeOfDay.ts` — Time-of-day color shift
- `MarketParticles.tsx` — Canvas particle system + constellation chart
- `haiku.ts` — Market-mood haiku generator
- `index.ts` — Barrel export

## Modified Files
- `StellarTerminal.tsx` — Rewired with all v2 features
- `StarPrice.tsx` — Haiku display, market state props
- `MarketInfo.tsx` — Dynamic coin label
- `NewsFeed.tsx` — Dynamic news tag + coin label
- `BackgroundPicker.tsx` — Exported BACKGROUNDS array

## Controls
- Arrow Left/Right: switch coins (SOL/BTC/ETH)
- Keys 1-9: switch backgrounds
- All preferences persisted to localStorage

## Key Decisions
- StarField replaced by canvas MarketParticles
- BackgroundPicker UI removed, keyboard-only
- Haiku replaces static taglines

## Blockers
None — tsc passes clean
