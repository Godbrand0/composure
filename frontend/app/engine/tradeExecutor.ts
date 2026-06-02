import type { Asset, MarketState, Portfolio, TradeResult, LeveragedPosition, OptionPosition, BridgeTx } from '../types/game';
import { EMOTIONAL_TRADE_MESSAGES } from '../data/events';

function randomMessage(): string {
  return EMOTIONAL_TRADE_MESSAGES[Math.floor(Math.random() * EMOTIONAL_TRADE_MESSAGES.length)];
}

function computeFillPrice(price: number, side: 'buy' | 'sell', slippage: number, spreadMult: number): number {
  const spread = price * 0.001 * spreadMult;
  const slip   = price * slippage;
  return side === 'buy'
    ? price + spread + slip
    : price - spread - slip;
}

function computeFee(amount: number, gasMult: number, gasPrice: number): number {
  return amount * 0.001 * gasMult + gasPrice * 0.00001;
}

export function executeTrade(
  portfolio: Portfolio,
  asset: Asset,
  side: 'buy' | 'sell',
  amount: number,
  leverage: number,
  deviationLevel: string,
  market: MarketState,
): { result: TradeResult; portfolio: Portfolio } {
  const isEmotional = ['elevated', 'spiking', 'critical'].includes(deviationLevel);
  const slippage = market.slippageFactor * (isEmotional ? 2.5 : 1.0);
  const spreadMult = market.spreadMultiplier * (isEmotional ? 1.8 : 1.0);
  const gasMult = isEmotional ? 1.5 : 1.0;

  const fillPrice = computeFillPrice(asset.price, side, slippage, spreadMult);
  const feePaid = computeFee(amount, gasMult, market.gasPrice);
  const emotionalCost = isEmotional ? amount * slippage * 1.5 : 0;

  if (leverage > 1) {
    // Leveraged position
    const margin = amount / leverage;
    if (portfolio.cash < margin + feePaid) {
      return { result: { executed: false, fillPrice, feePaid, isEmotional, emotionalCost, message: null, error: 'Insufficient margin' }, portfolio };
    }

    const liqBuffer = 1 / leverage * 0.9;
    const liqPrice = side === 'buy'
      ? fillPrice * (1 - liqBuffer)
      : fillPrice * (1 + liqBuffer);

    const pos: LeveragedPosition = {
      id: `lev-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      asset: asset.symbol,
      side: side === 'buy' ? 'long' : 'short',
      size: amount,
      leverage,
      entryPrice: fillPrice,
      liquidationPrice: liqPrice,
      fundingAccrued: 0,
      isEmotionalEntry: isEmotional,
      panicHoldUntil: null,
    };

    const newPortfolio: Portfolio = {
      ...portfolio,
      cash: portfolio.cash - margin - feePaid,
      leveragedPositions: [...portfolio.leveragedPositions, pos],
    };

    return {
      result: { executed: true, fillPrice, feePaid, isEmotional, emotionalCost, message: isEmotional ? randomMessage() : null },
      portfolio: newPortfolio,
    };
  }

  // Spot trade
  if (side === 'buy') {
    const cost = (amount / fillPrice) > 0 ? amount + feePaid : 0;
    if (portfolio.cash < cost) {
      return { result: { executed: false, fillPrice, feePaid, isEmotional, emotionalCost, message: null, error: 'Insufficient funds' }, portfolio };
    }
    const qty = amount / fillPrice;
    const newHoldings = { ...portfolio.holdings };
    newHoldings[asset.symbol] = (newHoldings[asset.symbol] ?? 0) + qty;
    return {
      result: { executed: true, fillPrice, feePaid, isEmotional, emotionalCost, message: isEmotional ? randomMessage() : null },
      portfolio: { ...portfolio, cash: portfolio.cash - amount - feePaid, holdings: newHoldings },
    };
  } else {
    const holding = portfolio.holdings[asset.symbol] ?? 0;
    const qtyToSell = Math.min(holding, amount / asset.price);
    if (qtyToSell <= 0) {
      return { result: { executed: false, fillPrice, feePaid, isEmotional, emotionalCost, message: null, error: 'Nothing to sell' }, portfolio };
    }
    const proceeds = qtyToSell * fillPrice - feePaid;
    const newHoldings = { ...portfolio.holdings };
    newHoldings[asset.symbol] = holding - qtyToSell;
    return {
      result: { executed: true, fillPrice, feePaid, isEmotional, emotionalCost, message: isEmotional ? randomMessage() : null },
      portfolio: { ...portfolio, cash: portfolio.cash + proceeds, holdings: newHoldings },
    };
  }
}

export function closeLeveragedPosition(
  portfolio: Portfolio,
  positionId: string,
  currentPrice: number,
  deviationLevel: string,
  market: MarketState,
): Portfolio {
  const pos = portfolio.leveragedPositions.find(p => p.id === positionId);
  if (!pos) return portfolio;

  const isEmotional = ['elevated', 'spiking', 'critical'].includes(deviationLevel);
  const slippage = market.slippageFactor * (isEmotional ? 2.5 : 1.0);
  const exitPrice = pos.side === 'long'
    ? currentPrice * (1 - slippage)
    : currentPrice * (1 + slippage);

  const pnl = pos.side === 'long'
    ? (exitPrice - pos.entryPrice) / pos.entryPrice * pos.size - pos.fundingAccrued
    : (pos.entryPrice - exitPrice) / pos.entryPrice * pos.size - pos.fundingAccrued;

  const margin = pos.size / pos.leverage;
  const returned = margin + pnl;

  return {
    ...portfolio,
    cash: portfolio.cash + Math.max(returned, 0),
    leveragedPositions: portfolio.leveragedPositions.filter(p => p.id !== positionId),
  };
}

export function buyOption(
  portfolio: Portfolio,
  asset: Asset,
  type: 'call' | 'put',
  strike: number,
  deviationLevel: string,
  quantity: number,
): { portfolio: Portfolio; option: OptionPosition | null; error?: string } {
  const isEmotional = ['elevated', 'spiking', 'critical'].includes(deviationLevel);
  const basePremium = asset.price * 0.015 * (type === 'call' ? 1 : 1.1);
  const premium = basePremium * (isEmotional ? 1.2 : 1.0) * quantity;

  if (portfolio.cash < premium) {
    return { portfolio, option: null, error: 'Insufficient funds' };
  }

  const option: OptionPosition = {
    id: `opt-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    asset: asset.symbol,
    type,
    strike,
    premium,
    expiresAt: Date.now() + 60_000,
    quantity,
    isEmotionalEntry: isEmotional,
  };

  return {
    portfolio: { ...portfolio, cash: portfolio.cash - premium, options: [...portfolio.options, option] },
    option,
  };
}

export function settleExpiredOptions(portfolio: Portfolio, market: MarketState): Portfolio {
  const now = Date.now();
  let cash = portfolio.cash;
  const remaining: OptionPosition[] = [];

  for (const opt of portfolio.options) {
    if (opt.expiresAt <= now) {
      const asset = market.assets.find(a => a.symbol === opt.asset);
      if (asset) {
        const payout = opt.type === 'call'
          ? Math.max(asset.price - opt.strike, 0) * opt.quantity
          : Math.max(opt.strike - asset.price, 0) * opt.quantity;
        cash += payout;
      }
    } else {
      remaining.push(opt);
    }
  }

  return { ...portfolio, cash, options: remaining };
}

export function applyFundingRates(portfolio: Portfolio, market: MarketState, hrMultiplier: number): Portfolio {
  let cash = portfolio.cash;
  const positions = portfolio.leveragedPositions.map(pos => {
    const rate = market.fundingRate * hrMultiplier;
    const charge = pos.size * rate;
    cash -= charge;
    return { ...pos, fundingAccrued: pos.fundingAccrued + charge };
  });
  return { ...portfolio, cash: Math.max(cash, 0), leveragedPositions: positions };
}

export function checkLiquidations(portfolio: Portfolio, market: MarketState): Portfolio {
  const remaining: LeveragedPosition[] = [];
  for (const pos of portfolio.leveragedPositions) {
    const asset = market.assets.find(a => a.symbol === pos.asset);
    if (!asset) { remaining.push(pos); continue; }
    const liq = pos.side === 'long'
      ? asset.price <= pos.liquidationPrice
      : asset.price >= pos.liquidationPrice;
    if (!liq) remaining.push(pos);
  }
  return { ...portfolio, leveragedPositions: remaining };
}

export function initiateBridge(
  portfolio: Portfolio,
  asset: string,
  amount: number,
  fromChain: string,
  toChain: string,
  deviationLevel: string,
): { portfolio: Portfolio; bridge: BridgeTx | null; error?: string } {
  const isEmotional = ['elevated', 'spiking', 'critical'].includes(deviationLevel);
  const baseGas = 0.01 * amount;
  const gasEstimate = isEmotional ? baseGas * 0.7 : baseGas;
  const actualDelay = 45_000;

  const holding = portfolio.holdings[asset] ?? 0;
  const price = amount;
  const qty = amount;

  if (holding < 0.001) {
    return { portfolio, bridge: null, error: 'Insufficient balance' };
  }

  const bridge: BridgeTx = {
    id: `bridge-${Date.now()}`,
    fromChain,
    toChain,
    asset,
    amount: qty,
    initiatedAt: Date.now(),
    completesAt: Date.now() + actualDelay,
    status: 'pending',
  };

  const newHoldings = { ...portfolio.holdings };
  newHoldings[asset] = Math.max((newHoldings[asset] ?? 0) - qty, 0);

  return {
    portfolio: {
      ...portfolio,
      holdings: newHoldings,
      cash: portfolio.cash - gasEstimate,
      bridgeQueue: [...portfolio.bridgeQueue, bridge],
    },
    bridge,
  };
}

export function processBridges(portfolio: Portfolio): Portfolio {
  const now = Date.now();
  let newPortfolio = { ...portfolio, bridgeQueue: [...portfolio.bridgeQueue] };

  for (let i = 0; i < newPortfolio.bridgeQueue.length; i++) {
    const bridge = newPortfolio.bridgeQueue[i];
    if (bridge.status === 'pending' && bridge.completesAt <= now) {
      newPortfolio.bridgeQueue[i] = { ...bridge, status: 'complete' };
      const newHoldings = { ...newPortfolio.holdings };
      newHoldings[bridge.asset] = (newHoldings[bridge.asset] ?? 0) + bridge.amount;
      newPortfolio = { ...newPortfolio, holdings: newHoldings };
    }
  }

  return newPortfolio;
}

export function computePortfolioValue(portfolio: Portfolio, market: MarketState): number {
  let total = portfolio.cash;
  for (const [symbol, qty] of Object.entries(portfolio.holdings)) {
    const asset = market.assets.find(a => a.symbol === symbol);
    if (asset) total += qty * asset.price;
  }
  for (const pos of portfolio.leveragedPositions) {
    const asset = market.assets.find(a => a.symbol === pos.asset);
    if (asset) {
      const pnl = pos.side === 'long'
        ? (asset.price - pos.entryPrice) / pos.entryPrice * pos.size
        : (pos.entryPrice - asset.price) / pos.entryPrice * pos.size;
      total += Math.max(pos.size / pos.leverage + pnl - pos.fundingAccrued, 0);
    }
  }
  for (const opt of portfolio.options) {
    const asset = market.assets.find(a => a.symbol === opt.asset);
    if (asset) {
      const intrinsic = opt.type === 'call'
        ? Math.max(asset.price - opt.strike, 0) * opt.quantity
        : Math.max(opt.strike - asset.price, 0) * opt.quantity;
      total += intrinsic;
    }
  }
  return Math.max(total, 0);
}
