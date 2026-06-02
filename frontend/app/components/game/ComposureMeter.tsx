'use client';

interface Props {
  score: number;
  label: string;
  isTilted: boolean;
}

function scoreToColor(score: number): string {
  if (score >= 80) return '#00ff88';
  if (score >= 50) return `hsl(${score * 0.8 + 20}, 100%, 55%)`;
  if (score >= 30) return '#f5a623';
  return '#ff3b5c';
}

export default function ComposureMeter({ score, label, isTilted }: Props) {
  const pct = Math.max(0, Math.min(100, score));
  const color = scoreToColor(pct);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
      <span style={{ fontSize: 9, color: '#666', letterSpacing: 2, whiteSpace: 'nowrap' }}>COMPOSURE</span>
      <div
        style={{
          flex: 1,
          height: 6,
          background: '#111',
          border: '1px solid #1a1a1a',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <div
          className="composure-fill"
          style={{
            height: '100%',
            width: `${pct}%`,
            background: color,
            boxShadow: `0 0 4px ${color}`,
          }}
        />
      </div>
      <span style={{ fontSize: 12, fontWeight: 700, color, minWidth: 34, textAlign: 'right' }}>
        {pct}%
      </span>
      <span
        style={{
          fontSize: 9,
          color: isTilted ? '#f5a623' : '#666',
          letterSpacing: 1,
          whiteSpace: 'nowrap',
          animation: isTilted ? 'tilt-pulse 1s ease-in-out infinite' : 'none',
        }}
      >
        {isTilted ? '⚠ TILT DETECTED' : label}
      </span>
    </div>
  );
}
