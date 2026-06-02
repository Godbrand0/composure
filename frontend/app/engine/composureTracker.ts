import type { TradeRecord } from '../types/game';

export interface ComposureReading {
  timestamp: number;
  deviation: number;
}

export function computeComposure(readings: ComposureReading[]): number {
  if (readings.length === 0) return 100;

  const now = Date.now();
  const RECENT_WINDOW = 30_000;

  let recentScore = 0;
  let recentWeight = 0;
  let olderScore = 0;
  let olderWeight = 0;

  for (const r of readings) {
    const age = now - r.timestamp;
    const isRecent = age < RECENT_WINDOW;
    const pointScore = deviationToScore(r.deviation);

    if (isRecent) {
      recentScore += pointScore;
      recentWeight++;
    } else {
      olderScore += pointScore;
      olderWeight++;
    }
  }

  const recentAvg = recentWeight > 0 ? recentScore / recentWeight : 100;
  const olderAvg  = olderWeight > 0  ? olderScore / olderWeight   : 100;

  // Recent 30s = 60% of score
  return Math.round(recentAvg * 0.6 + olderAvg * 0.4);
}

function deviationToScore(deviation: number): number {
  if (deviation < 8)  return 100;
  if (deviation < 16) return 75;
  if (deviation < 24) return 50;
  if (deviation < 35) return 25;
  return 5;
}

export function composureToLabel(score: number): string {
  if (score >= 90) return 'ZEN DEGEN';
  if (score >= 70) return 'DISCIPLINED';
  if (score >= 50) return 'AVERAGE DEGENERATE';
  if (score >= 30) return 'PANIC SELLER';
  return 'PAPER HANDS';
}

export function composureToMultiplier(score: number): number {
  if (score >= 90) return 2.0;
  if (score >= 70) return 1.3;
  if (score >= 50) return 1.0;
  if (score >= 30) return 0.6;
  return 0.2;
}

export function getEmotionalTradeStats(trades: TradeRecord[]): {
  emotional: number;
  total: number;
  cost: number;
} {
  const emotional = trades.filter(t => t.isEmotional);
  return {
    emotional: emotional.length,
    total: trades.length,
    cost: emotional.reduce((sum, t) => sum + t.emotionalCost, 0),
  };
}

export function computeLevelScore(
  portfolioValue: number,
  startValue: number,
  composure: number,
  duration: number,
): number {
  const pnlRatio = portfolioValue / startValue;
  const base = Math.max(pnlRatio * 1000, 0);
  return Math.round(base * composureToMultiplier(composure));
}
