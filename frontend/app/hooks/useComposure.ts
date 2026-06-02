'use client';
import { useRef, useState, useCallback } from 'react';
import type { TradeRecord } from '../types/game';
import {
  computeComposure,
  composureToLabel,
  composureToMultiplier,
  getEmotionalTradeStats,
  type ComposureReading,
} from '../engine/composureTracker';

export function useComposure() {
  const readings = useRef<ComposureReading[]>([]);
  const [score, setScore] = useState(100);
  const [trades, setTrades] = useState<TradeRecord[]>([]);

  const addReading = useCallback((deviation: number) => {
    readings.current.push({ timestamp: Date.now(), deviation });
    setScore(computeComposure(readings.current));
  }, []);

  const recordTrade = useCallback((trade: TradeRecord) => {
    setTrades(prev => [...prev, trade]);
  }, []);

  const reset = useCallback(() => {
    readings.current = [];
    setScore(100);
    setTrades([]);
  }, []);

  const stats = getEmotionalTradeStats(trades);

  return {
    score,
    label: composureToLabel(score),
    multiplier: composureToMultiplier(score),
    addReading,
    recordTrade,
    reset,
    trades,
    emotionalStats: stats,
    isTilted: score < 30,
  };
}
