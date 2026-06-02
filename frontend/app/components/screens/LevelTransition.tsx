'use client';
import { useEffect, useState } from 'react';
import type { LevelResult } from '../../types/game';
import type { LevelConfig as LevelConfigData } from '../../data/levels';
import { formatValue } from '../../engine/marketEngine';
import { composureToLabel } from '../../engine/composureTracker';

interface Props {
  result: LevelResult | null;
  level: LevelConfigData;
  nextLevel: LevelConfigData | null;
  onContinue: () => void;
  onRetry: () => void;
  onMenu: () => void;
}

export default function LevelTransition({ result, level, nextLevel, onContinue, onRetry, onMenu }: Props) {
  const [phase, setPhase] = useState<'in' | 'show' | 'out'>('in');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('show'), 600);
    return () => clearTimeout(t1);
  }, []);

  if (!result) return null;

  const pnl = result.portfolioValue - 10000;
  const pnlPct = (pnl / 10000) * 100;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: '#000',
      animation: phase === 'in' ? 'slide-up 0.6s ease forwards' : 'none',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ maxWidth: 480, width: '100%', padding: '0 32px', textAlign: 'center' }}>
        {/* Level number */}
        <div style={{ fontSize: 11, color: '#444', letterSpacing: 4, marginBottom: 8 }}>
          LEVEL {level.id}
        </div>
        <h1 className="display-font" style={{
          fontSize: 48, fontWeight: 800,
          color: result.passed ? '#00ff88' : '#ff3b5c',
          margin: '0 0 8px',
        }}>
          {result.passed ? 'COMPLETE' : 'FAILED'}
        </h1>

        {/* Quote */}
        <div style={{ fontSize: 12, color: '#666', fontStyle: 'italic', margin: '16px 0 24px', lineHeight: 1.6 }}>
          "{result.passed ? level.completionQuote : level.failQuote}"
        </div>

        {/* Stats */}
        <div style={{ borderTop: '1px solid #1a1a1a', borderBottom: '1px solid #1a1a1a', padding: '16px 0', margin: '0 0 24px' }}>
          <StatRow label="P&L" value={`${pnl >= 0 ? '+' : ''}${formatValue(pnl)} (${pnlPct >= 0 ? '+' : ''}${pnlPct.toFixed(2)}%)`} color={pnl >= 0 ? '#00ff88' : '#ff3b5c'} />
          <StatRow label="Composure" value={`${result.composure}%  ${composureToLabel(result.composure)}`} color="#e8e8e8" />
          <StatRow label="Emotional trades" value={`${result.emotionalTradeCount}/${result.tradeCount}`} color="#f5a623" />
          {result.emotionalCost > 0 && (
            <StatRow label="Cost of panic" value={`-${formatValue(result.emotionalCost)}`} color="#ff3b5c" />
          )}
        </div>

        <div style={{ fontSize: 18, fontWeight: 700, color: '#e8e8e8', marginBottom: 24 }}>
          SCORE: <span style={{ color: '#00ff88' }}>{result.score.toLocaleString()} pts</span>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {result.passed && nextLevel && (
            <button onClick={onContinue} style={primaryBtn}>
              CONTINUE TO LEVEL {nextLevel.id}
            </button>
          )}
          {result.passed && !nextLevel && (
            <button onClick={onContinue} style={primaryBtn}>
              VIEW SESSION REPORT
            </button>
          )}
          {!result.passed && (
            <>
              <button onClick={onRetry} style={primaryBtn}>RETRY LEVEL</button>
              <button onClick={onMenu} style={secondaryBtn}>MAIN MENU</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StatRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 10 }}>
      <span style={{ color: '#444' }}>{label}:</span>
      <span style={{ color }}>{value}</span>
    </div>
  );
}

const primaryBtn: React.CSSProperties = {
  background: '#00ff88', color: '#000', border: 'none',
  padding: '12px 0', fontSize: 11, fontWeight: 700,
  letterSpacing: 2, cursor: 'pointer', borderRadius: 2,
  fontFamily: 'var(--font-mono)',
};

const secondaryBtn: React.CSSProperties = {
  background: 'transparent', color: '#666', border: '1px solid #1a1a1a',
  padding: '10px 0', fontSize: 11, cursor: 'pointer', borderRadius: 2,
  fontFamily: 'var(--font-mono)',
};
