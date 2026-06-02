'use client';
import type { DeviationLevel } from '../../types/game';

interface Props {
  bpm: number;
  deviationLevel: DeviationLevel;
  isCalibrating: boolean;
}

const LEVEL_COLORS: Record<DeviationLevel, string> = {
  calm:     '#00ff88',
  mild:     '#00dd66',
  elevated: '#f5a623',
  spiking:  '#ff3b5c',
  critical: '#ff3b5c',
};

export default function HeartRateDisplay({ bpm, deviationLevel, isCalibrating }: Props) {
  const color = LEVEL_COLORS[deviationLevel];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span
        style={{
          display: 'inline-block',
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: color,
          boxShadow: `0 0 6px ${color}`,
          animation: isCalibrating ? 'none' : 'heartbeat 0.85s ease-in-out infinite',
        }}
      />
      <span
        style={{
          fontSize: 18,
          fontWeight: 700,
          color,
          textShadow: `0 0 8px ${color}44`,
          animation: isCalibrating ? 'none' : 'heartbeat 0.85s ease-in-out infinite',
          display: 'inline-block',
          minWidth: 40,
          textAlign: 'right',
        }}
      >
        {isCalibrating ? '--' : bpm}
      </span>
      <span style={{ fontSize: 10, color: '#666' }}>bpm</span>
    </div>
  );
}
