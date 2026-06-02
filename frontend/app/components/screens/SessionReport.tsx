'use client';
import type { SessionData } from '../../types/game';
import { formatValue } from '../../engine/marketEngine';
import { PERSONALITIES } from '../../data/personalities';

interface Props {
  data: SessionData;
  onPlayAgain: () => void;
}

export default function SessionReport({ data, onPlayAgain }: Props) {
  const personality = PERSONALITIES.find(p => p.label === data.personality) ?? PERSONALITIES[2];
  const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

  const pnl = data.finalPortfolioValue - 10000;
  const pnlPct = (pnl / 10000) * 100;

  function handleShare() {
    const text = [
      `COMPOSURE — Session Report`,
      `Levels: ${data.levelsCompleted}/7 | Score: ${data.score.toLocaleString()} pts`,
      `Composure: ${data.avgComposure}% | Personality: ${data.personality}`,
      `Emotional trades: ${data.emotionalTrades}/${data.totalTrades} (cost: -${formatValue(data.emotionalCost)})`,
      `#Composure #DeFi #rPPG`,
    ].join('\n');
    navigator.clipboard.writeText(text).catch(() => {});
    alert('Copied to clipboard!');
  }

  return (
    <div style={{
      width: '100%', height: '100%', overflow: 'auto',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#000', padding: '32px 16px',
    }}>
      <div style={{
        maxWidth: 520, width: '100%',
        border: '1px solid #1a1a1a', borderRadius: 2,
        background: '#050505',
      }}>
        <ReceiptHeader date={date} time={time} />
        <ReceiptSection>
          <ReceiptRow label="LEVELS COMPLETED" value={`${data.levelsCompleted} of 7`} />
          <ReceiptRow label="FINAL PORTFOLIO" value={`${formatValue(data.finalPortfolioValue)} (${pnlPct >= 0 ? '+' : ''}${pnlPct.toFixed(2)}%)`} color={pnl >= 0 ? '#00ff88' : '#ff3b5c'} />
          <ReceiptRow label="PEAK VALUE" value={`${formatValue(data.peakValue)}`} color="#00ff88" />
          <ReceiptRow label="TROUGH VALUE" value={`${formatValue(data.troughValue)}`} color="#ff3b5c" />
        </ReceiptSection>
        <ReceiptDivider label="COMPOSURE ANALYSIS" />
        <ReceiptSection>
          <ReceiptRow label="Average composure" value={`${data.avgComposure}%`} />
          <ReceiptRow label="Peak HR spike" value={`+${data.peakHrSpike} bpm`} color="#ff3b5c" />
        </ReceiptSection>
        <ReceiptDivider label="TRADING BREAKDOWN" />
        <ReceiptSection>
          <ReceiptRow label="Total trades" value={`${data.totalTrades}`} />
          <ReceiptRow label="Emotional trades" value={`${data.emotionalTrades}  (${Math.round(data.emotionalTrades / Math.max(data.totalTrades, 1) * 100)}%)`} color="#f5a623" />
          <ReceiptRow label="Cost of emotional" value={`-${formatValue(data.emotionalCost)}`} color="#ff3b5c" />
          <ReceiptRow label="Fooled by fake events" value={`${data.fooledByFakeEvents}`} color="#4da6ff" />
          <ReceiptRow label="Avg slippage" value={`${data.avgSlippage.toFixed(1)}%`} />
        </ReceiptSection>
        <ReceiptDivider label="PERSONALITY" />
        <ReceiptSection>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#e8e8e8', marginBottom: 8, letterSpacing: 1 }}>
            {data.personality}
          </div>
          {personality.description.map((line, i) => (
            <div key={i} style={{ fontSize: 9, color: '#666', lineHeight: 1.8 }}>{line}</div>
          ))}
        </ReceiptSection>
        <ReceiptDivider label="" />
        <ReceiptSection>
          <div style={{ textAlign: 'center', marginBottom: 8 }}>
            <div style={{ fontSize: 9, color: '#444', letterSpacing: 1, marginBottom: 4 }}>TITLE EARNED</div>
            <div style={{ fontSize: 13, color: '#e8e8e8' }}>{personality.title}</div>
          </div>
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <div style={{ fontSize: 9, color: '#444', letterSpacing: 1, marginBottom: 4 }}>COMPOSURE SCORE</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#00ff88', fontFamily: 'var(--font-display)' }}>
              {data.score.toLocaleString()} pts
            </div>
          </div>
        </ReceiptSection>
        <div style={{ padding: '16px', display: 'flex', gap: 8 }}>
          <button onClick={handleShare} style={{
            flex: 1, background: 'transparent', border: '1px solid #1a1a1a',
            color: '#666', padding: '10px 0', fontSize: 10, cursor: 'pointer',
            borderRadius: 2, fontFamily: 'var(--font-mono)', letterSpacing: 1,
          }}>
            SHARE RESULTS
          </button>
          <button onClick={onPlayAgain} style={{
            flex: 1, background: '#00ff88', border: 'none',
            color: '#000', padding: '10px 0', fontSize: 10, fontWeight: 700,
            cursor: 'pointer', borderRadius: 2, fontFamily: 'var(--font-mono)', letterSpacing: 1,
          }}>
            PLAY AGAIN
          </button>
        </div>
      </div>
    </div>
  );
}

function ReceiptHeader({ date, time }: { date: string; time: string }) {
  return (
    <div style={{ padding: '20px 20px 12px', borderBottom: '1px solid #1a1a1a', textAlign: 'center' }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: '#e8e8e8', letterSpacing: 2 }}>COMPOSURE  ·  SESSION REPORT</div>
      <div style={{ fontSize: 9, color: '#444', marginTop: 4 }}>{date}  ·  {time} UTC</div>
    </div>
  );
}

function ReceiptSection({ children }: { children: React.ReactNode }) {
  return <div style={{ padding: '12px 20px' }}>{children}</div>;
}

function ReceiptDivider({ label }: { label: string }) {
  return (
    <div style={{ borderTop: '1px solid #1a1a1a', padding: '8px 20px 0', fontSize: 8, color: '#333', letterSpacing: 2 }}>
      {label}
    </div>
  );
}

function ReceiptRow({ label, value, color = '#666' }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', fontSize: 9 }}>
      <span style={{ color: '#444' }}>{label}:</span>
      <span style={{ color }}>{value}</span>
    </div>
  );
}
