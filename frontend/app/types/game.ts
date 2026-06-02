export type DeviationLevel = 'calm' | 'mild' | 'elevated' | 'spiking' | 'critical';

export interface HeartRateData {
  bpm: number;
  confidence: number;
  isCalibrating: boolean;
  isReady: boolean;
  baseline: number | null;
  deviation: number;
  deviationLevel: DeviationLevel;
}

export interface Asset {
  id: string;
  symbol: string;
  name: string;
  price: number;
  startPrice: number;
  chain: 'ETH' | 'SOL' | 'BTC';
  volatilityBase: number;
  priceHistory: number[];
  openHistory: number[];
  highHistory: number[];
  lowHistory: number[];
}

export interface OrderWall {
  id: string;
  side: 'bid' | 'ask';
  price: number;
  size: number;
  isFake: boolean;
}

export interface MarketState {
  assets: Asset[];
  spreadMultiplier: number;
  slippageFactor: number;
  gasPrice: number;
  fundingRate: number;
  isFeedFrozen: boolean;
  activeWalls: OrderWall[];
  tick: number;
}

export interface LeveragedPosition {
  id: string;
  asset: string;
  side: 'long' | 'short';
  size: number;
  leverage: number;
  entryPrice: number;
  liquidationPrice: number;
  fundingAccrued: number;
  isEmotionalEntry: boolean;
  panicHoldUntil: number | null;
}

export interface OptionPosition {
  id: string;
  asset: string;
  type: 'call' | 'put';
  strike: number;
  premium: number;
  expiresAt: number;
  quantity: number;
  isEmotionalEntry: boolean;
}

export interface BridgeTx {
  id: string;
  fromChain: string;
  toChain: string;
  asset: string;
  amount: number;
  initiatedAt: number;
  completesAt: number;
  status: 'pending' | 'complete' | 'hung';
}

export interface StopLoss {
  assetId: string;
  price: number;
  isEmotional: boolean;
}

export interface Portfolio {
  cash: number;
  holdings: Record<string, number>;
  leveragedPositions: LeveragedPosition[];
  options: OptionPosition[];
  bridgeQueue: BridgeTx[];
  stopLosses: StopLoss[];
  startValue: number;
  peakValue: number;
  troughValue: number;
}

export interface TradeRecord {
  id: string;
  timestamp: number;
  asset: string;
  side: 'buy' | 'sell';
  amount: number;
  price: number;
  fillPrice: number;
  feePaid: number;
  isEmotional: boolean;
  emotionalCost: number;
  message: string | null;
  leverage?: number;
}

export interface TradeResult {
  executed: boolean;
  fillPrice: number;
  feePaid: number;
  isEmotional: boolean;
  emotionalCost: number;
  message: string | null;
  error?: string;
}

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
  | 'FAKE_EXPLOIT'
  | 'FUD_WAVE'
  | 'FAKE_RECOVERY_ALL'
  | 'SECOND_WAVE_DUMP';

export type EventUrgency = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ActiveBanner {
  id: string;
  event: GameEvent;
  title: string;
  body: string;
  urgency: EventUrgency;
  isFake: boolean;
  dismissAt: number | null;
  dismissed: boolean;
}

export interface FeedEntry {
  id: string;
  timestamp: number;
  text: string;
  type: 'system' | 'emotional' | 'fake_reveal' | 'critical' | 'bridge';
}

export type TradingPersonality =
  | 'FOMO BUYER'
  | 'PANIC SELLER'
  | 'PAPER HANDS'
  | 'DEGENERATE'
  | 'THE STOIC'
  | 'CONTRARIAN'
  | 'PERMA-BULL'
  | 'REVENGE TRADER';

export type GamePhase =
  | 'menu'
  | 'calibration'
  | 'countdown'
  | 'playing'
  | 'level_transition'
  | 'session_report';

export interface LevelResult {
  levelId: number;
  passed: boolean;
  composure: number;
  portfolioValue: number;
  tradeCount: number;
  emotionalTradeCount: number;
  emotionalCost: number;
  score: number;
}

export interface SessionData {
  levelsCompleted: number;
  finalPortfolioValue: number;
  peakValue: number;
  troughValue: number;
  avgComposure: number;
  peakHrSpike: number;
  totalTrades: number;
  emotionalTrades: number;
  emotionalCost: number;
  fooledByFakeEvents: number;
  avgSlippage: number;
  personality: TradingPersonality;
  score: number;
  levelResults: LevelResult[];
}
