'use client';
import { useState, useCallback, useEffect } from 'react';
import type { Portfolio, Asset, MarketState, TradeRecord } from '../types/game';
import type { LevelConfig } from '../data/levels';
import {
  executeTrade,
  closeLeveragedPosition,
  buyOption,
  settleExpiredOptions,
  applyFundingRates,
  checkLiquidations,
  processBridges,
  computePortfolioValue,
} from '../engine/tradeExecutor';

const START_CASH = 10_000;

const HR_MULTIPLIERS: Record<string, number> = {
  calm: 1.0, mild: 1.4, elevated: 2.1, spiking: 3.5, critical: 5.0,
};

function buildInitialPortfolio(level: LevelConfig): Portfolio {
  // Give starter allocation based on level
  const cash = START_CASH * 0.7;
  const holdings: Record<string, number> = {};

  if (level.assets.includes('ETH')) {
    holdings['ETH'] = (START_CASH * 0.2) / 2800;
  }
  if (level.assets.includes('BTC')) {
    holdings['BTC'] = (START_CASH * 0.1) / 61000;
  }

  return {
    cash,
    holdings,
    leveragedPositions: [],
    options: [],
    bridgeQueue: [],
    stopLosses: [],
    startValue: START_CASH,
    peakValue: START_CASH,
    troughValue: START_CASH,
  };
}

export function usePortfolio(level: LevelConfig | null, market: MarketState | null, deviationLevel: string) {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [tradeHistory, setTradeHistory] = useState<TradeRecord[]>([]);

  useEffect(() => {
    if (!level) { setPortfolio(null); setTradeHistory([]); return; }
    setPortfolio(buildInitialPortfolio(level));
    setTradeHistory([]);
  }, [level]);

  // Settle options, apply funding, check liquidations every 2s
  useEffect(() => {
    if (!market || !portfolio) return;
    const interval = setInterval(() => {
      setPortfolio(prev => {
        if (!prev || !market) return prev;
        let p = settleExpiredOptions(prev, market);
        if (level?.hasFundingRate) {
          p = applyFundingRates(p, market, HR_MULTIPLIERS[deviationLevel] ?? 1.0);
        }
        p = checkLiquidations(p, market);
        p = processBridges(p);
        const value = computePortfolioValue(p, market);
        return {
          ...p,
          peakValue: Math.max(p.peakValue, value),
          troughValue: Math.min(p.troughValue, value),
        };
      });
    }, 2000);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [market, deviationLevel, level?.hasFundingRate]);

  const trade = useCallback((
    asset: Asset,
    side: 'buy' | 'sell',
    amount: number,
    leverage: number,
  ): { result: TradeRecord | null; error?: string } => {
    if (!portfolio || !market) return { result: null, error: 'Not ready' };
    const { result, portfolio: newPortfolio } = executeTrade(
      portfolio, asset, side, amount, leverage, deviationLevel, market
    );
    if (!result.executed) return { result: null, error: result.error };

    const record: TradeRecord = {
      id: `trade-${Date.now()}`,
      timestamp: Date.now(),
      asset: asset.symbol,
      side,
      amount,
      price: asset.price,
      fillPrice: result.fillPrice,
      feePaid: result.feePaid,
      isEmotional: result.isEmotional,
      emotionalCost: result.emotionalCost,
      message: result.message,
      leverage: leverage > 1 ? leverage : undefined,
    };

    setPortfolio(newPortfolio);
    setTradeHistory(prev => [record, ...prev].slice(0, 100));
    return { result: record };
  }, [portfolio, market, deviationLevel]);

  const closePosition = useCallback((positionId: string) => {
    if (!portfolio || !market) return;
    const pos = portfolio.leveragedPositions.find(p => p.id === positionId);
    if (!pos) return;
    const asset = market.assets.find(a => a.symbol === pos.asset);
    if (!asset) return;
    setPortfolio(prev => {
      if (!prev) return prev;
      return closeLeveragedPosition(prev, positionId, asset.price, deviationLevel, market);
    });
  }, [portfolio, market, deviationLevel]);

  const purchaseOption = useCallback((
    asset: Asset,
    type: 'call' | 'put',
    strike: number,
    quantity: number,
  ): { error?: string } => {
    if (!portfolio) return { error: 'Not ready' };
    const { portfolio: newP, option, error } = buyOption(portfolio, asset, type, strike, deviationLevel, quantity);
    if (error || !option) return { error: error ?? 'Failed' };
    setPortfolio(newP);
    return {};
  }, [portfolio, deviationLevel]);

  const portfolioValue = portfolio && market ? computePortfolioValue(portfolio, market) : 0;

  return {
    portfolio,
    portfolioValue,
    tradeHistory,
    trade,
    closePosition,
    purchaseOption,
    setPortfolio,
  };
}
