import type { TradingPersonality, TradeRecord } from '../types/game';

export interface PersonalityDef {
  label: TradingPersonality;
  description: string[];
  title: string;
}

export const PERSONALITIES: PersonalityDef[] = [
  {
    label: 'THE STOIC',
    title: 'Zen Degen Genesis',
    description: [
      "You traded with discipline most would call inhuman.",
      "Your nervous system is not your enemy.",
      "You have data proving it.",
    ],
  },
  {
    label: 'CONTRARIAN',
    title: 'Against the Grain',
    description: [
      "You bought the fear and sold the greed.",
      "Most of the time, you were right.",
      "The crowd is your signal.",
    ],
  },
  {
    label: 'FOMO BUYER',
    title: 'Paper Hands Genesis',
    description: [
      "You hold winners too long,",
      "panic-sell losers too early,",
      "and consistently buy after pumps.",
      "Your heart rate controls your portfolio.",
      "The good news: you now have data.",
    ],
  },
  {
    label: 'PANIC SELLER',
    title: 'Liquidation Laureate',
    description: [
      "Every red candle was an emergency.",
      "Every sell was made at the worst possible moment.",
      "The market trained you perfectly — to lose.",
    ],
  },
  {
    label: 'PAPER HANDS',
    title: 'The Capitulator',
    description: [
      "You exited profitable trades before they peaked.",
      "Then watched them moon.",
      "Then bought back higher.",
      "The market charges a premium for weak hands.",
    ],
  },
  {
    label: 'DEGENERATE',
    title: 'Full Degen',
    description: [
      "Maximum leverage. Meme coins. No stop-loss.",
      "Somehow you're reading this, which means you survived.",
      "Don't do it again.",
    ],
  },
  {
    label: 'PERMA-BULL',
    title: 'Diamond Hands (Cracked)',
    description: [
      "You held through everything.",
      "The bull run. The correction. The bear. All of it.",
      "Conviction is not a strategy. But it's something.",
    ],
  },
  {
    label: 'REVENGE TRADER',
    title: 'Tilt Champion',
    description: [
      "After every loss, you came back harder.",
      "And lost harder.",
      "The market has no memory of your last trade. You do.",
    ],
  },
];

export function detectPersonality(trades: TradeRecord[], avgComposure: number): TradingPersonality {
  if (trades.length === 0) return 'PERMA-BULL';

  if (avgComposure >= 70 && trades.filter(t => t.isEmotional).length === 0) return 'THE STOIC';

  const emotional = trades.filter(t => t.isEmotional);
  const emotionalRatio = emotional.length / trades.length;

  // Revenge trader: makes larger trades after losses
  const losses = trades.filter((t, i) => {
    if (i === 0) return false;
    const prev = trades[i - 1];
    return prev.side === 'sell' && t.amount > prev.amount * 1.5;
  });
  if (losses.length >= 2) return 'REVENGE TRADER';

  // Max leverage meme coin = degenerate
  const degenTrades = trades.filter(t => t.leverage && t.leverage >= 5);
  if (degenTrades.length >= 3) return 'DEGENERATE';

  // Never sold = perma bull
  const sells = trades.filter(t => t.side === 'sell');
  if (sells.length === 0 && trades.length >= 3) return 'PERMA-BULL';

  // Contrarian: buys during big drops
  const contrarian = trades.filter(t => t.side === 'buy' && !t.isEmotional);
  if (contrarian.length / Math.max(trades.length, 1) > 0.7 && avgComposure >= 55) return 'CONTRARIAN';

  // FOMO: buys after price already spiked (emotional buys)
  const fomoTrades = trades.filter(t => t.side === 'buy' && t.isEmotional);
  if (fomoTrades.length / Math.max(trades.length, 1) > 0.4) return 'FOMO BUYER';

  // Panic seller: emotional sells
  const panicSells = emotional.filter(t => t.side === 'sell');
  if (panicSells.length / Math.max(trades.length, 1) > 0.3) return 'PANIC SELLER';

  // Paper hands: profitable early exits (simplified)
  if (emotionalRatio < 0.3 && sells.length > trades.length * 0.5) return 'PAPER HANDS';

  return 'FOMO BUYER';
}
