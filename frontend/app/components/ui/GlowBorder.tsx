'use client';
import type { DeviationLevel } from '../../types/game';

interface Props {
  deviationLevel: DeviationLevel;
  children: React.ReactNode;
}

export default function GlowBorder({ deviationLevel, children }: Props) {
  return (
    <div
      className={`danger-glow-${deviationLevel}`}
      style={{ width: '100%', height: '100%', position: 'relative', transition: 'box-shadow 1s ease' }}
    >
      {children}
    </div>
  );
}
