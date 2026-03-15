# Stellar Terminal: "Everything Feels Alive" Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make every pixel of the Stellar Terminal feel alive with organic breathing animations, smooth data transitions, and data-reactive visual accents.

**Architecture:** Replace all `setInterval` + CSS transition animation with `requestAnimationFrame` loops and Framer Motion springs. Use DOM refs for 60fps updates that bypass React reconciliation. Layer slow sine-wave oscillations at different periods on all visual elements to create organic, never-repeating rhythm.

**Tech Stack:** Framer Motion (useSpring, AnimatePresence), requestAnimationFrame, CSS @keyframes, DOM refs for direct style mutation.

---

### Task 1: Add CSS Keyframes

**Files:**
- Modify: `src/app/globals.css` (append after existing stellar animations)

**Step 1: Add pattern drift and ripple keyframes**

Append to `globals.css` after the `.stellar-bg-pan` rule:

```css
@keyframes stellar-pattern-drift {
  0% { background-position: 0px 0px; }
  100% { background-position: 14px 14px; }
}

@keyframes stellar-ripple {
  0% { transform: translate(-50%, -50%) scale(0.8); opacity: 0.6; }
  100% { transform: translate(-50%, -50%) scale(2); opacity: 0; }
}

@keyframes stellar-breathe-slow {
  0%, 100% { opacity: 0.85; }
  50% { opacity: 1; }
}

@keyframes stellar-breathe-fast {
  0%, 100% { opacity: 0.88; }
  50% { opacity: 1; }
}
```

**Step 2: Verify**

Run dev server, confirm no CSS errors in console at `http://localhost:3000/stellar`.

**Step 3: Commit**

```
feat(stellar): add breathing and ripple CSS keyframes
```

---

### Task 2: StarPrice — Breathing Glow + Star Shimmer

**Files:**
- Modify: `src/components/stellar/StarPrice.tsx`

**Step 1: Add ref-based glow breathing**

Replace the static `filter` style with a `requestAnimationFrame` loop that pulses the drop-shadow intensity on an 8s sine cycle. Use a DOM ref to avoid 60fps re-renders.

Key changes:
- Add `priceRef = useRef<HTMLDivElement>(null)` on the price text div
- Add `directionRef` that syncs with `direction` state
- Add a `useEffect([], ...)` that runs a rAF loop computing:
  - `breath = 0.3 + 0.2 * Math.sin(t * 2 * Math.PI / 8)` — 8s sine cycle
  - Apply directional color (green/red/white) at varying intensity via `priceRef.current.style.filter`
- Remove `filter` and `transition` from the inline style (rAF handles it now)

Color map for the breathing:
- `up`: `rgb(130, 255, 180)`
- `down`: `rgb(255, 120, 120)`
- `neutral`: `rgb(255, 255, 255)`

Filter formula:
```
drop-shadow(0px 0px ${10 + breath * 20}px rgba(r, g, b, ${breath}))
drop-shadow(0px 0px ${30 + breath * 20}px rgba(r, g, b, ${breath * 0.3}))
```

**Step 2: Add star pattern drift**

Add `className="stellar-pattern-drift-active"` (or use inline `animation`) on the price text div:
```
animation: stellar-pattern-drift 20s linear infinite
```

This makes the star SVG fill appear to shimmer as backgroundPosition shifts.

**Step 3: Verify**

Observe the price text glow pulsing slowly (8s cycle). The star pattern inside the text should visibly drift/shimmer. When price direction changes (up → down), glow color should smoothly shift from green to red (the sine wave continues, only the color changes).

**Step 4: Commit**

```
feat(stellar): add breathing glow and star shimmer to price display
```

---

### Task 3: StarPrice — Direction Ripple + Tagline Rotation

**Files:**
- Modify: `src/components/stellar/StarPrice.tsx`

**Step 1: Add ripple on direction change**

- Track `prevDirection` via ref
- When `direction` changes to a non-neutral value different from previous, set `showRipple = true`
- After 1.5s, set `showRipple = false`
- Render a ripple div when active:
  - Position: absolute, centered on price container
  - `animation: stellar-ripple 1.5s ease-out forwards`
  - Background: `radial-gradient(circle, rgba(color, 0.15) 0%, transparent 70%)`
  - `pointer-events: none`

**Step 2: Add tagline rotation with crossfade**

Taglines array:
```
"what if it all breaks out"
"the charts are dreaming again"
"somewhere a whale is sleeping"
"nothing is real until the candle closes"
"we hold because we imagine"
```

- `taglineIndex` state, cycles every 30s via `setInterval`
- Wrap tagline in `<AnimatePresence mode="wait">` with `<motion.div>`
- `initial={{ opacity: 0 }}`, `animate={{ opacity: 1 }}`, `exit={{ opacity: 0 }}`
- `transition={{ duration: 1 }}`
- Key on `taglineIndex` to trigger crossfade

Import `motion, AnimatePresence` from `framer-motion`.

**Step 3: Verify**

Wait for a direction change (may need to watch for 30-60s). Confirm a subtle radial glow ripple expands from the price. Wait 30s to see the tagline crossfade to a new line.

**Step 4: Commit**

```
feat(stellar): add price direction ripple and rotating taglines
```

---

### Task 4: LofiPlayer — Organic Visualizer

**Files:**
- Modify: `src/components/stellar/LofiPlayer.tsx`

**Step 1: Replace setInterval with rAF sine-wave visualizer**

Complete rewrite of the bar animation logic:

- Remove the `setInterval` / `setBarHeights` approach
- Add `containerRef = useRef<HTMLDivElement>(null)` on the visualizer container
- Pre-compute per-bar frequency configs (once, outside component or in useMemo):
  - Each bar `i` gets: `freq1 = 0.8 + i * 0.18`, `freq2 = 1.5 + sin(i * 0.7) * 0.5`, `freq3 = 2.5 + cos(i * 0.3) * 0.8`
  - Phase offsets: `phase1 = i * 0.5`, `phase2 = i * 0.3 + 1`, `phase3 = i * 0.8 + 2`
  - Amplitudes: `0.4, 0.3, 0.15`
- Single `useEffect([], ...)` running rAF loop:
  - `targetAmpRef.current = isPlaying ? 1 : 0` (set outside the effect, read inside)
  - `currentAmpRef.current += (target - current) * 0.05` — smooth 800ms ramp
  - Per bar height: `idleBreath + (activeHeight - idleBreath) * currentAmp`
    - `idleBreath = 12 + 3 * sin(t * 0.5 + phase1)` — gentle 2s oscillation
    - `activeHeight = 50 + amp1*50*sin(t*freq1*2PI + phase1) + amp2*50*sin(...) + amp3*50*sin(...)`
    - Clamped to `[5, 100]`
  - Direct DOM update: `bars[i].style.height = ...` (no setState)
- Remove `transition: height 0.1s ease` from bar styles (rAF handles smooth updates)

**Step 2: Verify**

When playing: bars should move in organic, wave-like patterns — not random jumps. Adjacent bars should appear to ripple. When paused: bars should gently breathe (2-3px oscillation), not snap flat. Toggling play/pause should smoothly ramp amplitude.

**Step 3: Commit**

```
feat(stellar): organic sine-wave visualizer replacing mechanical random bars
```

---

### Task 5: MarketInfo — Spring-Animated Values + Stagger Pulse

**Files:**
- Modify: `src/components/stellar/MarketInfo.tsx`

**Step 1: Add spring animation to numeric values**

- Import `useSpring` from `framer-motion`
- Create 4 springs: `springVol`, `springHigh`, `springLow`, `springChange` (stiffness: 30, damping: 20)
- Create 4 display states: `displayVol`, `displayHigh`, `displayLow`, `displayChange`
- `useEffect` to update spring targets when `ticker` changes
- `useEffect` to subscribe to spring value changes, formatting via `formatVolume` / `formatNum` / `toFixed(2)`
- Replace hardcoded `{formatVolume(ticker.volume)}` etc. with `{displayVol}` etc.

**Step 2: Add stagger pulse on data update**

- Track `prevPrice` via ref to detect new data
- When price changes: trigger a cascading opacity pulse
- `pulseIndex` state: -1 (none), 0-3 (which line is pulsing)
- On new data: stagger through indices with 80ms delay, each resets after 400ms
- Apply `opacity` and `transition: opacity 0.4s ease` to each info line based on pulseIndex
- Pulse opacity: 0.7 when active, 1.0 otherwise

**Step 3: Verify**

Change focus away and back to trigger WebSocket reconnection, or wait for natural price updates. Numbers should roll smoothly to new values (not snap). A subtle opacity wave should cascade down the info lines when data arrives.

**Step 4: Commit**

```
feat(stellar): spring-animated market values with stagger pulse
```

---

### Task 6: NewsFeed — Crossfade Animations

**Files:**
- Modify: `src/components/stellar/NewsFeed.tsx`

**Step 1: Add Framer Motion crossfade to news items**

- Import `motion, AnimatePresence` from `framer-motion`
- Wrap the news items list in `<AnimatePresence mode="popLayout">`
- Replace `<div key={item.id}>` with `<motion.div>`:
  - `key={item.id}`
  - `initial={{ opacity: 0, y: -4 }}`
  - `animate={{ opacity: 1, y: 0 }}`
  - `exit={{ opacity: 0.3, y: 4 }}`
  - `transition={{ duration: 0.6, ease: 'easeOut' }}`
- Keep existing styles on the motion.div

**Step 2: Verify**

Wait for the 5-minute news refresh (or temporarily reduce the interval to 15s for testing, then revert). New items should fade in from top while old items fade/shift down.

**Step 3: Commit**

```
feat(stellar): crossfade animations for news feed items
```

---

### Task 7: StellarTerminal — Background Hue Shift + Panel Breathing

**Files:**
- Modify: `src/components/stellar/StellarTerminal.tsx`

**Step 1: Add ref-based background hue animation**

- Add `bgRef = useRef<HTMLDivElement>(null)` on the background image div
- Add `changePercentRef` that syncs with `ticker.priceChangePercent`
- Add rAF loop in `useEffect([], ...)`:
  - `currentHue` and `currentSat` refs for smooth lerp
  - Target hue: `-5 + changePercent * 2 + 3 * sin(t * 2PI / 60)` (sentiment + 60s baseline oscillation)
  - Target sat: `clamp(1.0, 1.8, 1.4 + changePercent * 0.05)`
  - Lerp: `current += (target - current) * 0.003` (glacially slow ~10s convergence)
  - Apply via `bgRef.current.style.filter = ...`
- Remove static `filter` from inline style (rAF handles it)

**Step 2: Add panel breathing classes**

- LofiPlayer wrapper: add `animation: stellar-breathe-fast 6s ease-in-out infinite`
- NewsFeed wrapper: add `animation: stellar-breathe-slow 9s ease-in-out infinite`

These can be added as className or inline `animation` style in StellarTerminal, or by modifying the LofiPlayer and NewsFeed components directly to include the animation style.

Simplest: add the animation to the LofiPlayer and NewsFeed root div styles.

**Step 3: Verify**

Stare at the background for 30-60s — the hue and saturation should drift slowly. When price change % shifts, the background should gradually warm (positive) or cool (negative) over ~10s. Lofi player and news panels should subtly pulse in opacity on different rhythms.

**Step 4: Commit**

```
feat(stellar): sentiment-driven background hue shift and panel breathing
```

---

### Task 8: Final Polish + Verify All Animations Together

**Files:**
- All stellar components (read-only review)

**Step 1: Full visual QA**

Open `http://localhost:3000/stellar` and verify all animations work together:
- [ ] Price glow breathes on 8s cycle
- [ ] Star pattern drifts/shimmers in price text
- [ ] Price numbers roll smoothly between values
- [ ] Direction change triggers subtle ripple
- [ ] Tagline crossfades every 30s
- [ ] Visualizer bars move in organic sine waves
- [ ] Visualizer breathes gently when paused
- [ ] Play/pause ramps amplitude smoothly
- [ ] Market info values interpolate (don't snap)
- [ ] Stagger pulse cascades on data updates
- [ ] News items crossfade on refresh
- [ ] Background hue shifts with sentiment
- [ ] Background has baseline hue oscillation
- [ ] Lofi panel breathes on 6s cycle
- [ ] News panel breathes on 9s cycle
- [ ] No animation conflicts or jank

**Step 2: Performance check**

Open Chrome DevTools → Performance tab. Record 10s. Verify:
- Consistent 60fps (no dropped frames)
- No excessive React re-renders (rAF loops use refs, not setState)

**Step 3: Commit if any tweaks needed**

```
fix(stellar): animation polish and timing adjustments
```
