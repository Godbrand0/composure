import type { Asset, MarketState, OrderWall } from '../types/game';
import type { LevelConfig } from '../data/levels';
import { ASSET_DEFINITIONS } from '../data/levels';

const HR_MULTIPLIERS: Record<string, number> = {
  calm: 1.0,
  mild: 1.4,
  elevated: 2.1,
  spiking: 3.5,
  critical: 5.0,
};

function gaussianRand(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function buildInitialMarket(level: LevelConfig): MarketState {
  const assets: Asset[] = level.assets.map(symbol => {
    const def = ASSET_DEFINITIONS[symbol];
    const history = Array.from({ length: 60 }, () => def.startPrice * (1 + (Math.random() - 0.5) * 0.02));
    return {
      id: symbol,
      symbol,
      name: def.name,
      price: def.startPrice,
      startPrice: def.startPrice,
      chain: def.chain,
      volatilityBase: def.volatilityBase,
      priceHistory: history,
      openHistory: history.map(p => p * (1 + (Math.random() - 0.5) * 0.005)),
      highHistory: history.map(p => p * (1 + Math.abs(gaussianRand()) * 0.008)),
      lowHistory:  history.map(p => p * (1 - Math.abs(gaussianRand()) * 0.008)),
    };
  });

  return {
    assets,
    spreadMultiplier: 1.0,
    slippageFactor: 0.001,
    gasPrice: 20,
    fundingRate: 0.0001,
    isFeedFrozen: false,
    activeWalls: [],
    tick: 0,
  };
}

export function tickMarket(
  state: MarketState,
  level: LevelConfig,
  deviationLevel: string,
): MarketState {
  const hrMult = HR_MULTIPLIERS[deviationLevel] ?? 1.0;
  const isBlackSwan = level.regime === 'blackswan';

  const newAssets = state.assets.map(asset => {
    const sigma = asset.volatilityBase * 0.035 * hrMult;
    const drift = level.trendBias + (Math.random() - 0.5) * 0.001;
    const move = drift + sigma * gaussianRand();

    const newPrice = Math.max(asset.price * (1 + move), asset.startPrice * 0.001);

    const open = asset.price;
    const close = newPrice;
    const high = Math.max(open, close) * (1 + Math.abs(gaussianRand()) * sigma * 0.5);
    const low  = Math.min(open, close) * (1 - Math.abs(gaussianRand()) * sigma * 0.5);

    const newHistory = [...asset.priceHistory.slice(1), newPrice];
    const newOpen    = [...asset.openHistory.slice(1),  open];
    const newHigh    = [...asset.highHistory.slice(1),  high];
    const newLow     = [...asset.lowHistory.slice(1),   low];

    return {
      ...asset,
      price: newPrice,
      priceHistory: newHistory,
      openHistory: newOpen,
      highHistory: newHigh,
      lowHistory: newLow,
    };
  });

  const spreadBase = 1.0 + (hrMult - 1.0) * 0.4;
  const spread = Math.min(spreadBase * (isBlackSwan ? 2.0 : 1.0), 8.0);

  return {
    ...state,
    assets: newAssets,
    spreadMultiplier: spread,
    slippageFactor: 0.001 * hrMult,
    gasPrice: 20 * (1 + (hrMult - 1) * 0.3),
    tick: state.tick + 1,
  };
}

export function applyEventToMarket(
  state: MarketState,
  eventType: string,
  params: Record<string, unknown>,
): MarketState {
  let newState = { ...state, assets: [...state.assets] };

  switch (eventType) {
    case 'SHARP_CORRECTION':
    case 'MEME_RUG': {
      const targetSymbol = params.asset as string;
      const magnitude = (params.magnitude as number) ?? -0.30;
      newState.assets = newState.assets.map(a =>
        a.symbol === targetSymbol
          ? { ...a, price: Math.max(a.price * (1 + magnitude), a.startPrice * 0.001) }
          : a
      );
      break;
    }
    case 'DEAD_CAT_BOUNCE': {
      const sym = params.asset as string;
      newState.assets = newState.assets.map(a =>
        a.symbol === sym ? { ...a, price: a.price * 1.12 } : a
      );
      break;
    }
    case 'NEW_MEME_COIN_PUMP': {
      const sym = params.asset as string;
      const mag = (params.magnitude as number) ?? 3.0;
      newState.assets = newState.assets.map(a =>
        a.symbol === sym ? { ...a, price: a.price * (1 + mag * 0.3) } : a
      );
      break;
    }
    case 'IMPERMANENT_LOSS_BOMB': {
      const mag = (params.magnitude as number) ?? -0.15;
      newState.assets = newState.assets.map(a => ({ ...a, price: a.price * (1 + mag * 0.5) }));
      break;
    }
    case 'REAL_WHALE_DUMP':
    case 'SECOND_WAVE_DUMP': {
      const sym = params.asset as string;
      const mag = (params.magnitude as number) ?? -0.15;
      if (sym) {
        newState.assets = newState.assets.map(a =>
          a.symbol === sym ? { ...a, price: a.price * (1 + mag) } : a
        );
      } else {
        newState.assets = newState.assets.map(a => ({ ...a, price: a.price * (1 + mag * 0.5) }));
      }
      break;
    }
    case 'CASCADE_LIQUIDATIONS':
    case 'FUD_WAVE': {
      newState.assets = newState.assets.map(a => ({
        ...a,
        price: a.price * (0.85 + Math.random() * 0.08),
      }));
      break;
    }
    case 'STABLECOIN_DEPEG': {
      const sym = params.asset as string;
      const peg = (params.pegValue as number) ?? 0.85;
      newState.assets = newState.assets.map(a =>
        a.symbol === sym ? { ...a, price: peg } : a
      );
      break;
    }
    case 'PRICE_FEED_FREEZE':
    case 'COMMS_BLACKOUT': {
      newState.isFeedFrozen = true;
      break;
    }
    case 'MULTI_CHAIN_VOLATILITY_STORM': {
      newState.spreadMultiplier = Math.min(newState.spreadMultiplier * 3, 8);
      newState.slippageFactor *= 3;
      break;
    }
    case 'FAKE_BUY_WALL': {
      const wall: OrderWall = {
        id: `wall-${Date.now()}`,
        side: 'bid',
        price: newState.assets[0]?.price ?? 2800,
        size: (params.size as string) === 'massive' ? 80_000_000 : 20_000_000,
        isFake: true,
      };
      newState.activeWalls = [...newState.activeWalls, wall];
      break;
    }
    case 'SPOOF_DISAPPEARS': {
      newState.activeWalls = newState.activeWalls.filter(w => !w.isFake);
      newState.spreadMultiplier = Math.min(newState.spreadMultiplier * 1.5, 8);
      break;
    }
    case 'WHALE_SELL_WALL': {
      const wall: OrderWall = {
        id: `wall-${Date.now()}`,
        side: 'ask',
        price: (newState.assets[0]?.price ?? 2800) * 1.02,
        size: 40_000_000,
        isFake: false,
      };
      newState.activeWalls = [...newState.activeWalls, wall];
      break;
    }
    case 'UNFREEZE': {
      newState.isFeedFrozen = false;
      break;
    }
    case 'FAKE_RECOVERY_ALL': {
      newState.assets = newState.assets.map(a => ({
        ...a,
        price: a.price * (1.08 + Math.random() * 0.05),
      }));
      break;
    }
  }

  return newState;
}

export function formatPrice(price: number, symbol: string): string {
  if (symbol === 'PEPE' || symbol === 'BONK') return price.toFixed(8);
  if (symbol === 'DOGE' || symbol === 'ARB' || symbol === 'OP' || symbol === 'WIF') return price.toFixed(4);
  if (symbol === 'USDC' || symbol === 'USDT') return price.toFixed(4);
  if (price >= 1000) return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return price.toFixed(2);
}

export function formatValue(value: number): string {
  return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
