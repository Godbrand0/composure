# COMPOSURE

**A satirical DeFi trading psychology game where your heart rate is the market.**

Built for the [Elata App Store](https://app.elata.bio). Powered by webcam-based rPPG biometrics.

---

## What Is This?

Composure is a browser-based trading simulation game that reads your **live heart rate via your webcam** (no wearables required) and uses it to control the market environment you're trading in.

- **Calm HR** → stable prices, tight spreads, normal fills
- **Spiking HR** → volatile prices, wider spreads, worse execution, higher fees
- **Emotional trades** (placed while your HR is elevated) are detected, penalised with extra slippage, and flagged in your session report

The game has 7 levels, each representing a different crypto market regime — from a simple bull run to a full black swan event. You manage a simulated DeFi portfolio across real-ish mechanics: spot trading, leverage, options, funding rates, cross-chain bridges, a spoofed order book, and a cascade of psychological events designed to make you panic.

The point: **your nervous system is your biggest trading risk.** Composure gives you data proving it.

---

## Levels

| # | Name | Duration | Regime | Key Mechanics |
|---|------|----------|--------|---------------|
| 1 | The Bull Run | 2 min | Bull | Spot only · fake insider tips · FOMO triggers |
| 2 | The Correction | 3 min | Bear | FUD tweets · whale sell walls · stop-loss |
| 3 | The Bear | 4 min | Bear | Dead cat bounces · 2× leverage · trap recoveries |
| 4 | Degen Season | 5 min | Volatile | Meme coin rugs · 5× leverage · funding rates |
| 5 | The Whale Game | 6 min | Whale | Spoofed order book · MEV sandwiches · options |
| 6 | The Maxi | 7 min | Multi-chain | Cross-chain bridges · bridge hangs · gas wars |
| 7 | Black Swan | 8 min | Catastrophe | Stablecoin depeg · cascade liquidations · feed blackout |

Each level has scheduled psychological events (fake exploits, whale dumps, recovery traps) timed to spike your heart rate and provoke emotional trades.

---

## How the Biometrics Work

Composure uses the [`@elata-biosciences/rppg-web`](https://github.com/Elata-Biosciences/elata-bio-sdk) SDK — a WASM-powered remote photoplethysmography (rPPG) pipeline that extracts your pulse from subtle colour changes in your face captured by your webcam.

**No wearable. No hardware. Just a camera.**

### Calibration (30 seconds)
Before gameplay begins, Composure establishes your **resting baseline HR**. All market effects are computed relative to this baseline, not an absolute BPM number. A higher resting rate makes the game harder from the start.

### Deviation Levels
| Deviation from baseline | Level | Market Effect |
|------------------------|-------|---------------|
| < 8 bpm | `calm` | Normal — 1.0× volatility multiplier |
| 8–15 bpm | `mild` | Slightly elevated — 1.4× |
| 16–23 bpm | `elevated` | Emotional trading penalty active — 2.1× |
| 24–34 bpm | `spiking` | Significant penalties — 3.5× |
| ≥ 35 bpm | `critical` | Maximum chaos — 5.0× · forced position hold |

### What "Emotional Trading" Means
If you execute a trade while your HR deviation is `elevated`, `spiking`, or `critical`:
- Fill price is worse (extra slippage applied)
- Fees are higher (1.5× gas multiplier)
- The trade is flagged with a ⚡ icon in the log
- A toast notification shows the exact cost of your panic
- The screen flashes red

---

## Composure Score

Your composure score (0–100) is computed continuously as a **time-weighted average of your HR deviation readings**, with the last 30 seconds weighted at 60% of the total score.

| Score | Label | P&L Multiplier |
|-------|-------|----------------|
| 90–100 | ZEN DEGEN | 2.0× |
| 70–89 | DISCIPLINED | 1.3× |
| 50–69 | AVERAGE DEGENERATE | 1.0× |
| 30–49 | PANIC SELLER | 0.6× |
| 0–29 | PAPER HANDS | 0.2× |

The multiplier is applied to your final P&L score at the end of each level. A calm trader with flat P&L can outscore a profitable panic seller.

---

## Trading Mechanics

### Spot Trading
Available from Level 1. Buy/sell any asset in the current level's universe. Fill price degrades when HR is elevated.

### Leveraged Positions (Level 3+)
Up to 5× leverage on long or short positions. Includes:
- **Liquidation prices** — highlighted in red when within 10% of current price
- **Funding rates** — charged every 30 seconds, amplified by HR deviation
- **Panic hold** — at `critical` HR, the CLOSE button is disabled for 15 seconds with a countdown

### Options (Level 5+)
Simple calls and puts on any listed asset. 3 strike prices (95%/100%/105% of current price). 60-second expiry. Premium is 20% higher if placed during elevated HR.

### Stop-Loss (Level 2+)
Set a price floor per position. If HR is elevated when setting the stop, execution quality is reduced by 2%.

### Cross-Chain Bridges (Level 6+)
Move assets between ETH, SOL, and BTC chains. 45-second bridge delay. Gas estimate undershoots by 30% if HR is elevated when initiating. Bridge can "hang" — funds locked, status stuck at `pending`.

### Stablecoin Depeg (Level 7 only)
USDC position value decays in real time as the peg drops to $0.73. No safe haven.

---

## Game Events

28 scheduled events fire at fixed intervals during each level. Events fall into two categories:

**Real events** — have actual market effects (price moves, spread changes, fee spikes, liquidations).

**Fake events** — designed purely to spike your HR. They look identical to real ones. After they expire or are dismissed, a `[SIMULATED]` note appears in the event feed.

Examples:

| Event | Type | Effect |
|-------|------|--------|
| `FAKE_INSIDER_TIP` | Fake | HR spike only |
| `REAL_WHALE_DUMP` | Real | Asset drops 15% |
| `STABLECOIN_DEPEG` | Real | USDC → $0.73, persists |
| `FAKE_EXPLOIT` | Fake | HR spike only |
| `PRICE_FEED_FREEZE` | Real | Chart blacked out for 60s, positions still open |
| `MEME_RUG` | Real | Asset drops 90% instantly |
| `MEV_SANDWICH` | Real | Worse fill on next trade |
| `CASCADE_LIQUIDATIONS` | Real | All assets drop ~15% |

---

## Session Report

At the end of a run (after Level 7 or on failure), Composure generates a trading psychology receipt:

- Final portfolio value and P&L
- Peak and trough values
- Average composure score and peak HR spike
- Emotional trade count, ratio, and total cost
- Number of times fooled by fake events
- **Trading personality** — one of 8 archetypes detected from your trade pattern:

| Personality | Detection |
|-------------|-----------|
| THE STOIC | Composure ≥ 70%, zero emotional trades |
| CONTRARIAN | Buys during FUD, calm execution |
| FOMO BUYER | Emotional buys after pumps |
| PANIC SELLER | Emotional sells during events |
| PAPER HANDS | Early exits on profitable positions |
| DEGENERATE | Max leverage on meme coins, repeatedly |
| PERMA-BULL | Never sold, held through everything |
| REVENGE TRADER | Larger trades placed after losses |

---

## Aesthetic

**"Bloomberg Terminal meets DeFi Dark Mode"**

- Full black `#000000` background with `#0a0a0a` panels
- `JetBrains Mono` for all numbers, prices, and data
- `Syne` for headings and titles
- Accent palette: `#00ff88` (calm/positive) · `#ff3b5c` (danger/negative) · `#f5a623` (warning/amber)
- Screen edge glow that intensifies from nothing → amber → pulsing red as HR rises
- HR display pulses with a heartbeat keyframe animation
- All panels: `border: 1px solid #1a1a1a` · `border-radius: 4px` — terminal, not consumer

---

## Project Structure

```
composure/
├── composure-claude-code-prompt.md   Original build specification
└── frontend/                         Next.js application
    ├── app/
    │   ├── types/
    │   │   └── game.ts               All shared TypeScript types
    │   ├── data/
    │   │   ├── levels.ts             7 level configs + asset definitions
    │   │   ├── events.ts             28 event banner definitions + messages
    │   │   └── personalities.ts      8 personality types + detection logic
    │   ├── engine/
    │   │   ├── marketEngine.ts       Brownian motion pricing, event effects
    │   │   ├── composureTracker.ts   Time-weighted composure scoring
    │   │   ├── tradeExecutor.ts      All trade execution with emotional penalties
    │   │   └── eventScheduler.ts     Event queue, banner creation, feed entries
    │   ├── hooks/
    │   │   ├── useHeartRate.ts       rPPG SDK integration + calibration
    │   │   ├── useComposure.ts       Composure score tracking
    │   │   ├── useMarket.ts          2-second market tick engine
    │   │   ├── usePortfolio.ts       Holdings, positions, P&L management
    │   │   ├── useGameTimer.ts       Level countdown and phase transitions
    │   │   └── useEvents.ts          Event scheduler + banner lifecycle
    │   ├── components/
    │   │   ├── game/
    │   │   │   ├── PriceChart.tsx    Custom SVG candlesticks + HR overlay
    │   │   │   ├── PortfolioPanel.tsx Left column — holdings, positions, options
    │   │   │   ├── OrderPanel.tsx    Right column — spot / leverage / options
    │   │   │   ├── EventBanner.tsx   Slide-in alert notifications
    │   │   │   ├── EventFeed.tsx     Scrolling bottom ticker
    │   │   │   ├── HeartRateDisplay.tsx  Pulsing BPM indicator
    │   │   │   ├── ComposureMeter.tsx    Progress bar with label
    │   │   │   ├── CameraFeed.tsx    120×90px biometric preview
    │   │   │   ├── OrderBook.tsx     Level 5+ order book with spoof walls
    │   │   │   └── BridgeQueue.tsx   Level 6+ cross-chain status
    │   │   ├── screens/
    │   │   │   ├── MainMenu.tsx
    │   │   │   ├── Calibration.tsx
    │   │   │   ├── GameScreen.tsx    3-column trading terminal
    │   │   │   ├── LevelTransition.tsx
    │   │   │   └── SessionReport.tsx DeFi receipt with personality
    │   │   └── ui/
    │   │       ├── GlowBorder.tsx    HR-reactive screen edge glow
    │   │       ├── EmotionalFlash.tsx 400ms red overlay on emotional trades
    │   │       └── Toast.tsx         Bottom slide-in notifications
    │   ├── globals.css               Fonts, CSS variables, all keyframe animations
    │   ├── layout.tsx
    │   └── page.tsx                  Root — game phase state machine
    └── public/
        └── pkg/                      Elata rPPG WASM binary (served at /pkg/)
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 + inline styles |
| Biometrics | `@elata-biosciences/rppg-web` 0.8.0 (WASM) |
| State | React hooks only — no external state library |
| Charts | Custom SVG renderer (no chart library dependency) |
| Backend | None — all state in React memory |

---

## Running Locally

```bash
cd frontend
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

**Camera permission is required** for rPPG heart rate measurement. If denied, the game falls back to a simulated heart rate so gameplay is always possible.

For best rPPG accuracy:
- Use a laptop or desktop with a front-facing camera
- Ensure your face is evenly lit (avoid strong backlighting)
- Sit still during calibration
- Allow ~10 seconds after calibration for the first confident BPM reading

### Build for Production

```bash
pnpm build
pnpm start
```

---

## Design Decisions

**No localStorage, no backend.** All game state lives in React memory. Closing the tab resets everything. This is intentional — the Elata App Store submission format requires a self-contained `index.html` bundle.

**Simulated HR fallback.** If camera access is unavailable (permission denied, no camera, HTTPS required), `useHeartRate` automatically switches to a simulated heart rate with realistic variation. The game is fully playable without biometrics; the core mechanics still function.

**Custom SVG candlestick chart.** Using a chart library would add significant bundle weight. The chart is a ~100-line SVG renderer that handles OHLC candles and the HR overlay line without any external dependency.

**Deviation-relative scoring.** HR effects are computed relative to your personal resting baseline, not an absolute BPM threshold. This makes the game fair across fitness levels — an athlete with a resting HR of 48 and a sedentary player with 82 both experience the same game mechanics proportionally.

---

## License

MIT
