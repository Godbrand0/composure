'use client';

interface Props {
  onStart: () => void;
  bestScore?: number;
}

const STATS = [
  { label: 'Best composure this week', value: '94%', sub: 'Zen Degen' },
  { label: 'Most emotional trade',    value: '-$847', sub: 'Panic Seller, L4' },
  { label: 'Black Swan survivors',    value: '3%', sub: '' },
];

export default function MainMenu({ onStart, bestScore }: Props) {
  return (
    <div style={{
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: '#000', position: 'relative', overflow: 'hidden',
    }}>
      {/* Subtle candlestick background */}
      <BackgroundChart />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 480, width: '100%', padding: '0 32px' }}>
        <h1 className="display-font" style={{
          fontSize: 52, fontWeight: 800, color: '#e8e8e8',
          margin: '0 0 4px', letterSpacing: -2,
        }}>
          COMPOSURE
        </h1>
        <p style={{ fontSize: 11, color: '#444', letterSpacing: 2, margin: '0 0 32px', textTransform: 'uppercase' }}>
          A DeFi Trading Psychology Game
        </p>

        <div style={{ borderTop: '1px solid #1a1a1a', borderBottom: '1px solid #1a1a1a', padding: '20px 0', margin: '0 0 32px' }}>
          <p style={{ fontSize: 13, color: '#666', fontStyle: 'italic', textAlign: 'center', margin: 0 }}>
            "The market didn't rug you. You rugged yourself."
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 40 }}>
          <button
            onClick={onStart}
            style={{
              background: '#00ff88', color: '#000', border: 'none',
              padding: '14px 0', fontSize: 12, fontWeight: 700, letterSpacing: 3,
              cursor: 'pointer', borderRadius: 2, fontFamily: 'var(--font-mono)',
              textTransform: 'uppercase',
            }}
          >
            START GAME — LEVEL 1
          </button>
          {bestScore && (
            <div style={{
              border: '1px solid #1a1a1a', padding: '10px 0',
              textAlign: 'center', fontSize: 10, color: '#444',
            }}>
              Best score: {bestScore.toLocaleString()} pts
            </div>
          )}
        </div>

        <div style={{ borderTop: '1px solid #1a1a1a', paddingTop: 20 }}>
          <div style={{ fontSize: 8, color: '#333', letterSpacing: 2, marginBottom: 12 }}>PLATFORM STATS</div>
          {STATS.map(s => (
            <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 9, color: '#444' }}>
              <span>{s.label}</span>
              <span style={{ color: '#666' }}>
                {s.value} {s.sub && <span style={{ color: '#333' }}>({s.sub})</span>}
              </span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 32, textAlign: 'center', fontSize: 8, color: '#222', letterSpacing: 1 }}>
          Powered by Elata rPPG  ·  Your heart rate is the market
        </div>
      </div>
    </div>
  );
}

function BackgroundChart() {
  const count = 40;
  const heights = Array.from({ length: count }, (_, i) =>
    30 + Math.sin(i * 0.4) * 20 + Math.random() * 15
  );

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 0.04, overflow: 'hidden' }}>
      <svg width="100%" height="100%" viewBox="0 100 800 400" preserveAspectRatio="none">
        {heights.map((h, i) => (
          <rect
            key={i}
            x={i * 22 + 5} y={300 - h}
            width={14} height={h}
            fill={i % 3 === 0 ? '#ff3b5c' : '#00ff88'}
          />
        ))}
      </svg>
    </div>
  );
}
