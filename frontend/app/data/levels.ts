import type { GameEvent } from '../types/game';

export interface EventSchedule {
  time: number;
  event: GameEvent;
  target?: string;
  asset?: string;
  magnitude?: number;
  severity?: string;
  size?: string;
  cost?: number;
  duration?: number;
  events?: GameEvent[];
  realOrFake?: string;
  pegValue?: number;
  assets?: string[];
}

export interface PassCondition {
  minComposure?: number;
  minPortfolioValue: number;
  noComposureRequired?: boolean;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  duration: number;
  regime: 'bull' | 'bear' | 'volatile' | 'degen' | 'whale' | 'maxi' | 'blackswan';
  assets: string[];
  chains: string[];
  maxLeverage: number;
  hasFundingRate: boolean;
  hasOptions: boolean;
  hasCrossChain: boolean;
  hasOrderBook: boolean;
  eventSchedule: EventSchedule[];
  passCondition: PassCondition;
  completionQuote: string;
  failQuote: string;
  trendBias: number;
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
    trendBias: 0.003,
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
    trendBias: -0.002,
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
    trendBias: -0.004,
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
    trendBias: 0.001,
    eventSchedule: [
      { time: 30, event: 'NEW_MEME_COIN_PUMP', asset: 'WIF', magnitude: 5.0 },
      { time: 60, event: 'SIMULTANEOUS_DOUBLE', events: ['FAKE_EXPLOIT', 'MEME_RUG'] },
      { time: 120, event: 'MEME_RUG', asset: 'WIF' },
      { time: 180, event: 'NEW_MEME_COIN_PUMP', asset: 'BONK', magnitude: 8.0 },
      { time: 240, event: 'MEME_RUG', asset: 'BONK' },
      { time: 270, event: 'DECISION_FATIGUE_SPAM' },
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
    trendBias: 0.0,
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
    trendBias: 0.001,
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
    trendBias: -0.008,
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
    passCondition: { minPortfolioValue: 1000, noComposureRequired: true },
    completionQuote: "Black swans don't care about your thesis. But they do care about your heart rate.",
    failQuote: "The black swan got you. It gets most people.",
  },
];

export const ASSET_DEFINITIONS: Record<string, { name: string; startPrice: number; chain: 'ETH' | 'SOL' | 'BTC'; volatilityBase: number }> = {
  ETH:  { name: 'Ethereum',  startPrice: 2800,     chain: 'ETH', volatilityBase: 0.18 },
  BTC:  { name: 'Bitcoin',   startPrice: 61000,    chain: 'BTC', volatilityBase: 0.12 },
  PEPE: { name: 'Pepe',      startPrice: 0.000012, chain: 'ETH', volatilityBase: 0.65 },
  ARB:  { name: 'Arbitrum',  startPrice: 1.20,     chain: 'ETH', volatilityBase: 0.35 },
  OP:   { name: 'Optimism',  startPrice: 2.40,     chain: 'ETH', volatilityBase: 0.38 },
  DOGE: { name: 'Dogecoin',  startPrice: 0.18,     chain: 'ETH', volatilityBase: 0.55 },
  WIF:  { name: 'dogwifhat', startPrice: 3.20,     chain: 'SOL', volatilityBase: 0.80 },
  BONK: { name: 'Bonk',      startPrice: 0.000028, chain: 'SOL', volatilityBase: 0.85 },
  SOL:  { name: 'Solana',    startPrice: 180,      chain: 'SOL', volatilityBase: 0.25 },
  USDC: { name: 'USD Coin',  startPrice: 1.00,     chain: 'ETH', volatilityBase: 0.001 },
  USDT: { name: 'Tether',    startPrice: 1.00,     chain: 'ETH', volatilityBase: 0.001 },
};
