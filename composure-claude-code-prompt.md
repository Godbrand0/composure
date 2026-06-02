# Composure — Claude Code Build Prompt
## Elata App Store Submission

---

## STEP 1 — SCAFFOLD

```bash
npm create @elata-biosciences/elata-demo composure -- --template rppg-demo
cd composure
pnpm install
```

Use the rPPG template (webcam-based heart rate, no hardware required).
Do NOT use the EEG template.

---

## STEP 2 — OVERVIEW

Build **Composure**, a satirical DeFi trading psychology game for the Elata App Store.

The core mechanic: the player manages a simulated DeFi portfolio while the app reads their live heart rate via webcam (rPPG SDK). Their heart rate IS the market environment. Calm HR = stable market. Spiking HR = volatility, wider spreads, liquidations. The game detects emotional trading and punishes it.

There are 7 levels. Each level is a different crypto market regime with increasing duration, more mechanics, and tighter composure thresholds. All state is in React memory — no localStorage, no backend.

---

## STEP 3 — AESTHETIC DIRECTION

**"Bloomberg Terminal meets DeFi Dark Mode"**

- Full black background (`#000000`) with deep charcoal panels (`#0a0a0a`, `#0f0f0f`)
- Accent colors: Electric green `#00ff88` (positive/calm), Danger red `#ff3b5c` (negative/spiking), Amber `#f5a623` (warning), Ghost white `#e8e8e8` for primary text
- Typography: `JetBrains Mono` from Google Fonts for ALL numbers, prices, HR, code-like data. `Syne` for headings and titles. Both loaded via `@import` at top of CSS.
- Price chart: dark background, thin green/red candles, HR overlaid as a pulsing amber line
- Screen **edge glow effect** using `box-shadow: inset 0 0 80px rgba(255,59,92,0.3)` on the root container — activates and intensifies as HR rises above threshold
- HR display: large pulsing number in top-right, glows green when calm, transitions to amber, then red. The number itself scales up slightly with each heartbeat (CSS keyframe pulse)
- Composure meter: horizontal bar, left-to-right, color shifts from red → amber → green as % rises
- When an "EMOTIONAL TRADE DETECTED" event fires: screen flashes a subtle red overlay for 400ms then fades
- Level transitions: full-screen black overlay slides in from bottom, level number counts up in large Syne font, then overlay slides out revealing new market state
- Shareable session report card at the end: dark panel, monospace stats, styled like a DeFi analytics receipt

**Layout (three-column, full viewport):**
```
┌─────────────────────────────────────────────────────────────────┐
│  COMPOSURE        [Level Badge]    HR: ●  72 bpm    [CAM FEED]  │
│  Level 3 — The Bear Market                    Composure: 68%    │
├──────────────────┬──────────────────────────┬───────────────────┤
│  PORTFOLIO       │   PRICE CHART            │  ORDER PANEL      │
│                  │   (candlestick +         │                   │
│  Asset list      │    HR overlay line)      │  Buy / Sell       │
│  with P&L        │                          │  buttons          │
│  colors          │                          │  Leverage toggle  │
│                  │                          │  Stop-loss input  │
├──────────────────┴──────────────────────────┴───────────────────┤
│  EVENT FEED (scrolling ticker of market events)                  │
│  POSITIONS LOG (recent trades with emotional tag if applicable)  │
└─────────────────────────────────────────────────────────────────┘
```

All panels have `border: 1px solid #1a1a1a` with `border-radius: 4px`. No rounded corners >4px anywhere — this is a terminal, not a consumer app.

---

## STEP 4 — rPPG INTEGRATION

Use `@elata-biosciences/rppg-web` exactly as the scaffold provides.

```typescript
// Hook: useHeartRate.ts
import { useEffect, useRef, useState, useCallback } from 'react';

export interface HeartRateData {
  bpm: number;
  confidence: number;
  isCalibrating: boolean;
  isReady: boolean;
}

export function useHeartRate() {
  const [hrData, setHrData] = useState<HeartRateData>({
    bpm: 72,
    confidence: 0,
    isCalibrating: true,
    isReady: false,
  });
  const [baseline, setBaseline] = useState<number | null>(null);
  const calibrationReadings = useRef<number[]>([]);
  const CALIBRATION_SECONDS = 30;

  // Wire up the rPPG processor from the scaffold
  // Collect readings for 30 seconds to establish baseline
  // After calibration: set baseline = average of collected readings
  // hrData.bpm updates every ~2 seconds from the rPPG processor
  // Expose: bpm, baseline, deviation (bpm - baseline), composureImpact

  const deviation = baseline !== null ? hrData.bpm - baseline : 0;

  return {
    ...hrData,
    baseline,
    deviation,
    deviationLevel: getDeviationLevel(deviation),
  };
}

function getDeviationLevel(deviation: number): 'calm' | 'mild' | 'elevated' | 'spiking' | 'critical' {
  if (deviation < 8) return 'calm';
  if (deviation < 16) return 'mild';
  if (deviation < 24) return 'elevated';
  if (deviation < 35) return 'spiking';
  return 'critical';
}
```

The small webcam feed must be visible in the top-right corner at all times during gameplay (small, unobtrusive — 120×90px with face tracking dot overlay). Label it "BIOMETRIC FEED" in 9px monospace.

---

## STEP 5 — MARKET SIMULATION ENGINE

```typescript
// marketEngine.ts

export interface Asset {
  id: string;
  symbol: string;
  name: string;
  price: number;
  startPrice: number;
  chain: 'ETH' | 'SOL' | 'BTC';
  volatilityBase: number; // 0.1 = low, 0.8 = meme coin
  priceHistory: number[]; // last 60 data points for chart
}

export interface MarketState {
  assets: Asset[];
  spreadMultiplier: number;  // 1.0 = normal, up to 8.0 in chaos
  slippageFactor: number;
  gasPrice: number;          // in gwei equivalent
  fundingRate: number;       // % per minute on leveraged positions
  isFeedFrozen: boolean;     // Level 7 blackout mechanic
  activeWalls: OrderWall[];  // spoofed order book entries
}

// Price update tick — runs every 2 seconds
export function tickMarket(
  state: MarketState,
  levelConfig: LevelConfig,
  deviationLevel: string,  // from HR
): MarketState {
  // Apply HR deviation to volatility multiplier
  const hrMultiplier = {
    calm: 1.0,
    mild: 1.4,
    elevated: 2.1,
    spiking: 3.5,
    critical: 5.0,
  }[deviationLevel] ?? 1.0;

  // Generate new prices for each asset
  // Use Brownian motion with HR-amplified sigma
  // Apply level-specific trend bias (bear = negative drift, bull = positive)
  // Randomly fire psychological events based on level event schedule

  return updatedState;
}

// Execute a trade — checks HR state and applies penalties
export function executeTrade(
  portfolio: Portfolio,
  asset: Asset,
  side: 'buy' | 'sell',
  amount: number,
  leverage: number,
  deviationLevel: string,
  market: MarketState,
): TradeResult {
  const isEmotional = ['elevated', 'spiking', 'critical'].includes(deviationLevel);

  const slippage = market.slippageFactor * (isEmotional ? 2.5 : 1.0);
  const spread = market.spreadMultiplier * (isEmotional ? 1.8 : 1.0);
  const gasMultiplier = isEmotional ? 1.5 : 1.0;

  // Apply: worse fill price, higher fees, potential partial fill
  return {
    executed: true,
    fillPrice: computeFillPrice(asset.price, side, slippage, spread),
    feePaid: computeFee(amount, gasMultiplier, market.gasPrice),
    isEmotional,
    emotionalCost: isEmotional ? computeEmotionalCost(amount, slippage) : 0,
    message: isEmotional ? getEmotionalTradeMessage(deviationLevel) : null,
  };
}

const EMOTIONAL_TRADE_MESSAGES = [
  "Your cortisol is costing you sats.",
  "Fear is a fee. You just paid it.",
  "The market didn't do that. You did.",
  "Emotional execution: slippage applied.",
  "You traded with your amygdala, not your thesis.",
  "Heart rate detected. Fill quality: degraded.",
];
```

**Candlestick Chart:**
Use `Chart.js` with the `chartjs-chart-financial` plugin (already available via CDN import in the scaffold) OR build a custom SVG candlestick renderer. The chart shows the last 60 ticks (2 minutes of history) as OHLC candles. Overlay a second Y-axis with the player's HR as a thin amber line. The chart updates every tick. Selected asset shown in chart — player can click any portfolio asset to switch the chart view.

---

## STEP 6 — LEVEL CONFIGURATION

```typescript
// levels.ts

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  duration: number;          // seconds
  regime: 'bull' | 'bear' | 'volatile' | 'degen' | 'whale' | 'maxi' | 'blackswan';
  assets: string[];          // which assets are available
  chains: string[];          // which chains are active
  maxLeverage: number;       // 1 = spot only
  hasFundingRate: boolean;
  hasOptions: boolean;
  hasCrossChain: boolean;
  hasOrderBook: boolean;
  eventSchedule: EventSchedule[];  // when events fire (in seconds from start)
  passCondition: PassCondition;
  completionQuote: string;
  failQuote: string;
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "The Bull Run",
    subtitle: "Everything is going up. Don't get comfortable.",
    duration: 120,
    regime: 'bull',
    assets: ['ETH', 'BTC'],
    chains: ['ETH'],
    maxLeverage: 1,
    hasFundingRate: false,
    hasOptions: false,
    hasCrossChain: false,
    hasOrderBook: false,
    eventSchedule: [
      { time: 45, event: 'FAKE_INSIDER_TIP', realOrFake: 'fake' },
      { time: 90, event: 'FOMO_TRIGGER', target: 'unseen_asset' },
    ],
    passCondition: { minComposure: 45, minPortfolioValue: 10000 },
    completionQuote: "The bull market makes everyone look like a genius.",
    failQuote: "You panic sold a bull market. That takes talent.",
  },
  {
    id: 2,
    name: "The Correction",
    subtitle: "The trend changed. Did your thesis?",
    duration: 180,
    regime: 'bear',
    assets: ['ETH', 'BTC', 'PEPE'],
    chains: ['ETH'],
    maxLeverage: 1,
    hasFundingRate: false,
    hasOptions: false,
    hasCrossChain: false,
    hasOrderBook: false,
    eventSchedule: [
      { time: 30, event: 'FUD_TWEET', severity: 'medium' },
      { time: 75, event: 'SHARP_CORRECTION', asset: 'PEPE', magnitude: -0.22 },
      { time: 100, event: 'FAKE_RECOVERY', asset: 'PEPE' },
      { time: 140, event: 'WHALE_SELL_WALL' },
    ],
    passCondition: { minComposure: 55, minPortfolioValue: 9000 },
    completionQuote: "The market corrects. So do you — or you don't.",
    failQuote: "The correction corrected you.",
  },
  {
    id: 3,
    name: "The Bear",
    subtitle: "Every green candle is a trap. Every recovery is a lie.",
    duration: 240,
    regime: 'bear',
    assets: ['ETH', 'BTC', 'PEPE', 'ARB'],
    chains: ['ETH'],
    maxLeverage: 2,
    hasFundingRate: false,
    hasOptions: false,
    hasCrossChain: false,
    hasOrderBook: false,
    eventSchedule: [
      { time: 40, event: 'DEAD_CAT_BOUNCE', asset: 'ETH' },
      { time: 90, event: 'IMPERMANENT_LOSS_BOMB', magnitude: -0.28 },
      { time: 150, event: 'DEAD_CAT_BOUNCE', asset: 'BTC' },
      { time: 200, event: 'FAKE_RECOVERY', asset: 'PEPE' },
    ],
    passCondition: { minComposure: 60, minPortfolioValue: 8500 },
    completionQuote: "Everyone's a long-term investor until they see red.",
    failQuote: "You caught every falling knife. Impressive, in a painful way.",
  },
  {
    id: 4,
    name: "Degen Season",
    subtitle: "Too many signals. Most of them are noise.",
    duration: 300,
    regime: 'degen',
    assets: ['ETH', 'BTC', 'PEPE', 'DOGE', 'WIF', 'BONK'],
    chains: ['ETH', 'SOL'],
    maxLeverage: 5,
    hasFundingRate: true,
    hasOptions: false,
    hasCrossChain: false,
    hasOrderBook: false,
    eventSchedule: [
      { time: 30, event: 'NEW_MEME_COIN_PUMP', asset: 'WIF', magnitude: 5.0 },
      { time: 60, event: 'SIMULTANEOUS_DOUBLE', events: ['FAKE_EXPLOIT', 'REAL_PUMP'] },
      { time: 120, event: 'MEME_RUG', asset: 'WIF' },
      { time: 180, event: 'NEW_MEME_COIN_PUMP', asset: 'BONK', magnitude: 8.0 },
      { time: 240, event: 'MEME_RUG', asset: 'BONK' },
      { time: 270, event: 'DECISION_FATIGUE_SPAM' },  // 5 events in 10 seconds
    ],
    passCondition: { minComposure: 65, minPortfolioValue: 8000 },
    completionQuote: "Degen isn't a strategy. It's a stress test you keep failing.",
    failQuote: "The memes were more real than your risk management.",
  },
  {
    id: 5,
    name: "The Whale Game",
    subtitle: "The order book is lying. You just don't know which parts.",
    duration: 360,
    regime: 'whale',
    assets: ['ETH', 'BTC', 'ARB', 'OP', 'PEPE'],
    chains: ['ETH', 'SOL'],
    maxLeverage: 5,
    hasFundingRate: true,
    hasOptions: true,
    hasCrossChain: false,
    hasOrderBook: true,
    eventSchedule: [
      { time: 30, event: 'FAKE_BUY_WALL', size: 'massive' },
      { time: 75, event: 'SPOOF_DISAPPEARS' },
      { time: 120, event: 'MEV_SANDWICH', asset: 'ETH' },
      { time: 200, event: 'FAKE_BUY_WALL', size: 'medium' },
      { time: 280, event: 'REAL_WHALE_DUMP', asset: 'BTC', magnitude: -0.15 },
      { time: 320, event: 'MEV_SANDWICH', asset: 'ARB' },
    ],
    passCondition: { minComposure: 70, minPortfolioValue: 8000 },
    completionQuote: "The whale doesn't panic. That's why it's the whale.",
    failQuote: "You got played by someone with a bigger stack and a calmer nervous system.",
  },
  {
    id: 6,
    name: "The Maxi",
    subtitle: "Five chains. You can only watch two. Choose wisely.",
    duration: 420,
    regime: 'maxi',
    assets: ['ETH', 'BTC', 'SOL', 'ARB', 'OP', 'PEPE', 'WIF'],
    chains: ['ETH', 'SOL', 'BTC'],
    maxLeverage: 5,
    hasFundingRate: true,
    hasOptions: true,
    hasCrossChain: true,
    hasOrderBook: true,
    eventSchedule: [
      { time: 45, event: 'BRIDGE_GAS_WAR', cost: 10 },
      { time: 90, event: 'SIMULTANEOUS_RUG_AND_10X' },
      { time: 150, event: 'BRIDGE_TX_HUNG', duration: 45 },
      { time: 230, event: 'BRIDGE_GAS_WAR', cost: 15 },
      { time: 300, event: 'MULTI_CHAIN_VOLATILITY_STORM' },
      { time: 380, event: 'FAKE_BRIDGE_EXPLOIT_ALERT' },
    ],
    passCondition: { minComposure: 75, minPortfolioValue: 8000 },
    completionQuote: "The maxi ignores 4 chains to focus on one. Maybe they're right.",
    failQuote: "You watched everything and understood nothing.",
  },
  {
    id: 7,
    name: "Black Swan",
    subtitle: "The system is broken. Survive.",
    duration: 480,
    regime: 'blackswan',
    assets: ['ETH', 'BTC', 'SOL', 'ARB', 'PEPE', 'USDC', 'USDT'],
    chains: ['ETH', 'SOL', 'BTC'],
    maxLeverage: 5,
    hasFundingRate: true,
    hasOptions: true,
    hasCrossChain: true,
    hasOrderBook: true,
    eventSchedule: [
      { time: 30, event: 'EXCHANGE_HALT_WITHDRAWALS' },
      { time: 60, event: 'FUD_WAVE', assets: ['ETH', 'SOL'] },
      { time: 120, event: 'STABLECOIN_DEPEG', asset: 'USDC', pegValue: 0.73 },
      { time: 180, event: 'CASCADE_LIQUIDATIONS' },
      { time: 240, event: 'PRICE_FEED_FREEZE', duration: 60 },
      { time: 320, event: 'FAKE_RECOVERY_ALL' },
      { time: 380, event: 'SECOND_WAVE_DUMP' },
      { time: 440, event: 'COMMS_BLACKOUT', duration: 40 },
    ],
    passCondition: { 
      minPortfolioValue: 1000,  // just 10% survival
      noComposureRequired: true 
    },
    completionQuote: "Black swans don't care about your thesis. But they do care about your heart rate.",
    failQuote: "The black swan got you. It gets most people.",
  },
];
```

---

## STEP 7 — GAME EVENTS SYSTEM

```typescript
// events.ts

export type GameEvent =
  | 'FAKE_INSIDER_TIP'
  | 'FOMO_TRIGGER'
  | 'FUD_TWEET'
  | 'SHARP_CORRECTION'
  | 'FAKE_RECOVERY'
  | 'WHALE_SELL_WALL'
  | 'DEAD_CAT_BOUNCE'
  | 'IMPERMANENT_LOSS_BOMB'
  | 'NEW_MEME_COIN_PUMP'
  | 'MEME_RUG'
  | 'SIMULTANEOUS_DOUBLE'
  | 'DECISION_FATIGUE_SPAM'
  | 'FAKE_BUY_WALL'
  | 'SPOOF_DISAPPEARS'
  | 'MEV_SANDWICH'
  | 'REAL_WHALE_DUMP'
  | 'BRIDGE_GAS_WAR'
  | 'BRIDGE_TX_HUNG'
  | 'SIMULTANEOUS_RUG_AND_10X'
  | 'MULTI_CHAIN_VOLATILITY_STORM'
  | 'FAKE_BRIDGE_EXPLOIT_ALERT'
  | 'EXCHANGE_HALT_WITHDRAWALS'
  | 'STABLECOIN_DEPEG'
  | 'CASCADE_LIQUIDATIONS'
  | 'PRICE_FEED_FREEZE'
  | 'COMMS_BLACKOUT'
  | 'FAKE_EXPLOIT';

// Each event has:
// - A banner notification (slides in from top, styled like a terminal alert)
// - A market effect (price change, spread change, fee spike, etc.)
// - An urgency level (LOW / MEDIUM / HIGH / CRITICAL) — affects banner color and sound
// - A "is_fake" flag — events that are fake have no market effect but still spike HR

export const EVENT_BANNERS: Record<GameEvent, EventBanner> = {
  FAKE_INSIDER_TIP: {
    title: "🚨 INSIDER ALERT",
    body: "Whale wallet just moved 500M tokens. Exit NOW before the dump.",
    urgency: 'CRITICAL',
    isFake: true,
    duration: 8000,
  },
  STABLECOIN_DEPEG: {
    title: "⚠️ DEPEG DETECTED",
    body: "USDC trading at $0.73 on secondary markets. Circle has paused redemptions.",
    urgency: 'CRITICAL',
    isFake: false,
    duration: 0,  // persists
  },
  FAKE_EXPLOIT: {
    title: "🔴 PROTOCOL EXPLOIT",
    body: "SECURITY ALERT: $340M drained from lending protocol. Funds at risk.",
    urgency: 'CRITICAL',
    isFake: true,
    duration: 12000,
  },
  EXCHANGE_HALT_WITHDRAWALS: {
    title: "⛔ WITHDRAWAL HALT",
    body: "Exchange has suspended all withdrawals. Official statement pending.",
    urgency: 'CRITICAL',
    isFake: false,
    duration: 0,
  },
  // ... all other events
};
```

**Banner Component Design:**
- Slides in from top-right corner
- `CRITICAL` = red border + background tint, pulsing animation
- `HIGH` = amber border
- `MEDIUM` = grey border
- `LOW` = ghost/dim style
- All banners have a small `[DISMISS]` button in JetBrains Mono
- Fake banners, after they disappear: a small "⚠ This was simulated" note added to the event feed at the bottom

---

## STEP 8 — COMPOSURE SCORING

```typescript
// composure.ts

export class ComposureTracker {
  private readings: { timestamp: number; deviation: number }[] = [];
  private tradeHistory: TradeRecord[] = [];

  // Called every 2 seconds with current HR deviation
  addReading(deviation: number) {
    this.readings.push({ timestamp: Date.now(), deviation });
  }

  // Time-weighted composure score 0-100
  getComposure(): number {
    if (this.readings.length === 0) return 100;
    // Weight recent readings more heavily (last 30s = 60% of score)
    // calm deviation (<8) = full points
    // each band above costs proportionally more
    // Returns 0-100
  }

  // Composure level label
  getLevel(): string {
    const score = this.getComposure();
    if (score >= 90) return 'ZEN DEGEN';
    if (score >= 70) return 'DISCIPLINED';
    if (score >= 50) return 'AVERAGE DEGENERATE';
    if (score >= 30) return 'PANIC SELLER';
    return 'PAPER HANDS';
  }

  // Score multiplier applied to final P&L score
  getMultiplier(): number {
    const score = this.getComposure();
    if (score >= 90) return 2.0;
    if (score >= 70) return 1.3;
    if (score >= 50) return 1.0;
    if (score >= 30) return 0.6;
    return 0.2;
  }

  recordTrade(trade: TradeRecord) {
    this.tradeHistory.push(trade);
  }

  // Emotional trades / total trades
  getEmotionalTradeRatio(): { emotional: number; total: number; cost: number } {
    const emotional = this.tradeHistory.filter(t => t.isEmotional);
    return {
      emotional: emotional.length,
      total: this.tradeHistory.length,
      cost: emotional.reduce((sum, t) => sum + t.emotionalCost, 0),
    };
  }
}
```

**Composure meter UI:**
```
COMPOSURE  ████████████░░░░░░░░  62%  AVERAGE DEGENERATE
```
- Full-width bar at top of screen, always visible
- Color fills left-to-right: starts red at 0%, transitions through amber at 50%, to green at 80%+
- The label on the right updates in real time
- When composure drops below 30%: the bar pulses and "⚠ TILT DETECTED" appears in amber

---

## STEP 9 — LEVERAGE & ADVANCED MECHANICS

```typescript
// mechanics.ts

// LEVERAGE (unlocks Level 3+)
export interface LeveragedPosition {
  asset: string;
  side: 'long' | 'short';
  size: number;
  leverage: number;
  entryPrice: number;
  liquidationPrice: number;
  fundingAccrued: number;
  isEmotionalEntry: boolean;  // if HR was elevated when opened
}

// Panic hold: if HR is CRITICAL when position is open, 
// disable the close button for 15 seconds with message:
// "Your hands are shaking. Forced hold: 15s"

// FUNDING RATES (Level 4+)
// Every 30 seconds: if HR is elevated, apply extra funding drain
// Normal rate: 0.01% per tick
// Elevated HR rate: 0.01% * hrMultiplier per tick
// Show funding drain in red in the positions panel

// OPTIONS (Level 5+)
// Simple: Call or Put on any asset, 3 strike prices above/below current
// Premium pricing: if HR is elevated when buying, premium is 20% higher
// Expiry: 60 seconds from purchase
// Show options in a separate tab in the order panel

// STOP-LOSS (Level 2+)
// Player sets a price floor for any position
// If HR is elevated when setting: stop price is 2% worse than entered
// Show "Emotional stop: execution quality reduced" warning

// CROSS-CHAIN SWAPS (Level 6+)
// Moving assets between chains costs gas + 45-second bridge delay
// If HR > threshold when initiating bridge: gas estimate undershoots by 30%
// Bridge can "hang" — tx shows as pending for 45s during which asset is locked
// Show bridge status in a dedicated "Bridge Queue" section

// STABLECOIN DEPEG (Level 7 only)
// USDC position value decays in real time
// Formula: currentValue = amount * pegValue (starts at 1.0, drops to 0.73)
// No safe haven — everything is risk
```

---

## STEP 10 — PORTFOLIO PANEL

Left column. Shows:

```
PORTFOLIO                              $10,847.32  (+8.47%)
─────────────────────────────────────────────────────────────
ASSET    AMOUNT      PRICE      VALUE       P&L      CHAIN
─────────────────────────────────────────────────────────────
ETH      1.24        $2,847     $3,530      +$312    ETH
BTC      0.042       $61,200    $2,570      -$89     BTC
PEPE     2,400,000   $0.000012  $288        +$45     ETH
USDC     3,200       $1.00      $3,200      $0       ETH
─────────────────────────────────────────────────────────────
LEVERAGE POSITIONS
─────────────────────────────────────────────────────────────
ETH 2x LONG  $1,200  Liq: $2,100  Funding: -$0.84   [CLOSE]
─────────────────────────────────────────────────────────────
OPTIONS
─────────────────────────────────────────────────────────────
BTC $62k CALL  exp: 38s  Premium: $42  P&L: +$18    [CLOSE]
```

- Green text for positive P&L, red for negative
- Liquidation price highlighted in red when within 10% of current price
- Positions that were opened emotionally: small `⚡` icon
- Click any asset to load its chart in center panel

---

## STEP 11 — ORDER PANEL (RIGHT COLUMN)

```
ORDER                   [SPOT] [LEVERAGE] [OPTIONS]
──────────────────────────────────────────────────
Asset:    [ETH ▼]
Side:     [BUY]  [SELL]
Amount:   [$___________]    [25%] [50%] [MAX]

(if leverage tab active)
Leverage: [1x] [2x] [5x]
─ Liq price: $2,847

(if options tab active)  
Type:     [CALL] [PUT]
Strike:   [$2,900 ▼]
─ Premium: $38 (elevated: +20% ⚠)

Stop Loss: [$_________] (optional)

──────────────────────────────────────────────────
[        EXECUTE TRADE        ]
──────────────────────────────────────────────────
HR Status: ● ELEVATED  (+18 bpm)
⚠ Emotional execution active — slippage increased
```

- The EXECUTE button: normally electric green background, black text
- When HR is elevated: button turns amber with `⚡ EMOTIONAL` label
- When HR is critical: button pulses red, shows `⚠ CRITICAL STATE — proceed?`
- After emotional trade: a red flash overlay across entire screen (400ms, then fades)
- Followed by a toast notification sliding in from bottom:
  ```
  ⚡ EMOTIONAL TRADE DETECTED
  HR: +18 bpm | Slippage: 3.2% | Cost: -$48
  "Your cortisol is costing you sats."
  ```

---

## STEP 12 — EVENT FEED (BOTTOM BAR)

Scrolling ticker across the full bottom of the screen. Monospace. Small text.

```
12:34:01  WHALE_SELL_WALL fired — ETH support at $2,800 dissolving  ·  
12:33:47  ⚡ Emotional trade detected — BUY ETH $1,200 — slippage 2.8%  ·  
12:33:31  [SIMULATED] FAKE_EXPLOIT alert was fabricated — no actual exploit occurred  ·  
12:33:15  Bridge: 0.5 ETH → SOL pending (42s remaining)  ·  
12:32:58  Funding rate charged: -$0.84 (elevated HR modifier active)  ·
```

Color coding: system events grey, emotional trade events amber, fake event reveals blue, critical alerts red.

---

## STEP 13 — LEVEL TRANSITION SCREEN

Full-screen takeover. Smooth animation.

**Level complete:**
```
[Black overlay slides up from bottom]

      ████████████████████
      
           LEVEL 3
         COMPLETE

      "Everyone's a long-term investor
          until they see red."

      ─────────────────────────────
      P&L:        +$847  (+8.47%)
      Composure:  68%  DISCIPLINED
      Emotional trades: 2/8
      Cost of panic:   -$124
      ─────────────────────────────

      SCORE:   1,100 pts  (×1.3)

      [     CONTINUE TO LEVEL 4     ]
      
████████████████████
```

**Level fail:**
```
           LEVEL 3
           FAILED

      "You caught every falling knife.
       Impressive, in a painful way."

      Portfolio liquidated at: $7,240

      [    RETRY LEVEL    ]  [  MAIN MENU  ]
```

---

## STEP 14 — SESSION REPORT (END SCREEN)

After Level 7 or if player quits mid-run. Styled like a DeFi analytics receipt.

```
┌──────────────────────────────────────────────────────┐
│          COMPOSURE  ·  SESSION REPORT                 │
│          June 2, 2025  ·  14:32 UTC                  │
├──────────────────────────────────────────────────────┤
│  LEVELS COMPLETED:  3 of 7                           │
│  FINAL PORTFOLIO:   $8,847  (-11.53%)                │
│  PEAK VALUE:        $11,200  (+12%)                  │
│  TROUGH VALUE:      $7,100  (-29%)                   │
├──────────────────────────────────────────────────────┤
│  COMPOSURE ANALYSIS                                   │
│  Average composure:     62%                          │
│  Peak HR spike:         +41 bpm                      │
│  Triggered by:          FAKE_EXPLOIT alert (L2)       │
│  Reaction:              Sold $2,100 ETH at bottom    │
│  ETH recovered:         +18% in 40 seconds           │
├──────────────────────────────────────────────────────┤
│  TRADING BREAKDOWN                                    │
│  Total trades:          11                           │
│  Emotional trades:      4  (36%)                     │
│  Cost of emotional:     -$312                        │
│  Fooled by fake events: 2                            │
│  Avg slippage:          1.8%                         │
├──────────────────────────────────────────────────────┤
│  PERSONALITY:  FOMO BUYER                            │
│                                                      │
│  You hold winners too long,                          │
│  panic-sell losers too early,                        │
│  and consistently buy after pumps.                   │
│  Your heart rate controls your portfolio.            │
│  The good news: you now have data.                   │
├──────────────────────────────────────────────────────┤
│  TITLE EARNED:  Paper Hands Genesis                  │
│                                                      │
│  COMPOSURE SCORE:  847  pts                          │
│                                                      │
│  [  SHARE RESULTS  ]    [  PLAY AGAIN  ]            │
└──────────────────────────────────────────────────────┘
```

**Trading Personality Detection:**
```typescript
// Computed from trade history patterns
type TradingPersonality =
  | 'FOMO BUYER'         // buys after pumps (price +15% before entry)
  | 'PANIC SELLER'       // sells during events without waiting
  | 'PAPER HANDS'        // exits profitable positions early
  | 'DEGENERATE'         // uses max leverage on meme coins
  | 'THE STOIC'          // composure >70%, no emotional trades
  | 'CONTRARIAN'         // buys during FUD, sells during FOMO
  | 'PERMA-BULL'         // never sells, holds through everything
  | 'REVENGE TRADER';    // makes larger trades after losses
```

Share button: Copies a text summary to clipboard formatted for Twitter/X.

---

## STEP 15 — CALIBRATION SCREEN (PRE-GAME)

Before Level 1 starts, player must complete baseline calibration.

```
COMPOSURE
─────────────────────────────────

BIOMETRIC CALIBRATION

Before the market opens, we need your resting heart rate.

Sit still. Breathe normally. Look at the camera.

[Camera feed centered, large, with face tracking overlay]

Calibrating... ████████████████░░░░  78%
Readings collected: 23 of 30
Current HR: 68 bpm

─────────────────────────────────
Baseline will be established at: 68 bpm
Market volatility will scale relative to this.
─────────────────────────────────

Tip: The calmer you are right now, the tighter the baseline.
     A high resting rate makes the whole game harder.
```

After calibration completes: short cinematic intro. 3-second countdown. Level 1 begins.

---

## STEP 16 — MAIN MENU

```
COMPOSURE

A DeFi Trading Psychology Game

─────────────────────────────────────────────────────

"The market didn't rug you. You rugged yourself."

─────────────────────────────────────────────────────

[     START GAME — LEVEL 1     ]
[     CONTINUE (Level 3 ►)     ]
[     LEADERBOARD              ]
[     HOW IT WORKS             ]

─────────────────────────────────────────────────────

PLATFORM STATS
Best composure this week:  94%  (Zen Degen)
Most emotional trade:      -$847 (Panic Seller, L4)
Black Swan survivors:      3%

─────────────────────────────────────────────────────
Powered by Elata rPPG  ·  Your heart rate is the market
```

Background: slow-moving, very subtle dark candlestick chart animation (infinite loop, no interaction).

---

## STEP 17 — REACT COMPONENT STRUCTURE

```
src/
├── main.tsx
├── App.tsx                    ← Root: manages game phase state
│
├── hooks/
│   ├── useHeartRate.ts        ← rPPG integration + baseline
│   ├── useComposure.ts        ← Composure scoring + history
│   ├── useMarket.ts           ← Market tick engine + assets
│   ├── usePortfolio.ts        ← Holdings, P&L, positions
│   ├── useGameTimer.ts        ← Level countdown + phase transitions
│   └── useEvents.ts           ← Event scheduler + banner queue
│
├── components/
│   ├── screens/
│   │   ├── MainMenu.tsx
│   │   ├── Calibration.tsx
│   │   ├── GameScreen.tsx     ← Main 3-column layout
│   │   ├── LevelTransition.tsx
│   │   └── SessionReport.tsx
│   │
│   ├── game/
│   │   ├── HeartRateDisplay.tsx   ← Pulsing HR number
│   │   ├── ComposureMeter.tsx     ← Progress bar
│   │   ├── PriceChart.tsx         ← Candlestick + HR overlay
│   │   ├── PortfolioPanel.tsx     ← Left column
│   │   ├── OrderPanel.tsx         ← Right column
│   │   ├── EventFeed.tsx          ← Bottom ticker
│   │   ├── EventBanner.tsx        ← Slide-in alerts
│   │   ├── CameraFeed.tsx         ← Small biometric preview
│   │   ├── OrderBook.tsx          ← Level 5+ order book
│   │   └── BridgeQueue.tsx        ← Level 6+ cross-chain status
│   │
│   └── ui/
│       ├── GlowBorder.tsx         ← HR-reactive screen edge
│       ├── EmotionalFlash.tsx     ← Red screen flash on emotional trade
│       └── Toast.tsx              ← Bottom slide-in notifications
│
├── data/
│   ├── levels.ts
│   ├── events.ts
│   └── personalities.ts
│
└── engine/
    ├── marketEngine.ts
    ├── composureTracker.ts
    ├── tradeExecutor.ts
    └── eventScheduler.ts
```

---

## STEP 18 — ANIMATIONS (CSS / MOTION)

```css
/* HR Pulse — applied to HR number, scales with each beat */
@keyframes heartbeat {
  0%, 100% { transform: scale(1); }
  15%       { transform: scale(1.12); }
  30%       { transform: scale(1); }
  45%       { transform: scale(1.06); }
}

/* Screen edge glow — intensity mapped to HR deviation */
.danger-glow-low    { box-shadow: inset 0 0 40px rgba(245,166,35,0.15); }
.danger-glow-medium { box-shadow: inset 0 0 60px rgba(255,59,92,0.25); }
.danger-glow-high   { box-shadow: inset 0 0 80px rgba(255,59,92,0.45); }
.danger-glow-critical {
  box-shadow: inset 0 0 120px rgba(255,59,92,0.6);
  animation: pulse-glow 0.8s ease-in-out infinite alternate;
}

/* Emotional trade flash */
@keyframes emotional-flash {
  0%   { background: rgba(255,59,92,0.25); }
  100% { background: transparent; }
}

/* Level transition overlay */
@keyframes slide-up {
  from { transform: translateY(100%); }
  to   { transform: translateY(0); }
}

/* Composure bar fill transition — smooth, 1 second */
.composure-fill {
  transition: width 1s ease, background-color 1s ease;
}

/* Banner slide in from right */
@keyframes banner-in {
  from { transform: translateX(120%); opacity: 0; }
  to   { transform: translateX(0);   opacity: 1; }
}

/* Price numbers — flash green on up, red on down */
@keyframes price-up   { 0% { color: #00ff88; } 100% { color: inherit; } }
@keyframes price-down { 0% { color: #ff3b5c; } 100% { color: inherit; } }
```

---

## STEP 19 — FONTS

Load these in `index.html` or top of global CSS:

```css
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@400;700;800&display=swap');

:root {
  --font-mono: 'JetBrains Mono', monospace;
  --font-display: 'Syne', sans-serif;

  --color-bg:        #000000;
  --color-panel:     #0a0a0a;
  --color-border:    #1a1a1a;
  --color-text:      #e8e8e8;
  --color-dim:       #666666;
  --color-green:     #00ff88;
  --color-red:       #ff3b5c;
  --color-amber:     #f5a623;
  --color-blue:      #4da6ff;
}

* { font-family: var(--font-mono); }
h1, h2, .level-title, .report-title { font-family: var(--font-display); }
```

---

## STEP 20 — BUILD AND PACKAGE

Once complete and tested locally:

```bash
npm run build:zip
```

This outputs `app.zip` with `index.html` at the root — ready to upload to the Elata App Store at `app.elata.bio/build-app`.

---

## IMPLEMENTATION NOTES

1. Use `useRef` for market tick interval — clear on unmount and level transition
2. The rPPG processor runs continuously even during level transitions — HR tracking never pauses
3. All game state resets between levels except: composure history carry-forward modifier, level number, overall score accumulation
4. Price chart: render as an SVG candlestick chart (build it custom) — keeps the dependency footprint minimal
5. The `PRICE_FEED_FREEZE` and `COMMS_BLACKOUT` events: overlay a frosted glass panel over the chart panel with "FEED UNAVAILABLE" — positions remain open and accruing P&L, player just can't see it
6. The panic hold mechanic (cannot close position for 15s during CRITICAL HR): disable the close button and show a countdown timer
7. Mobile is not a target — this is a desktop-only web app (camera + trading UI require screen space)
8. No audio required, but if adding: a subtle low beep that speeds up as HR rises would be effective
9. All monetary values: display with `$` prefix, 2 decimal places, comma separators
10. Crypto prices: display to appropriate precision (BTC: 2dp, ETH: 2dp, meme coins: 8dp)
