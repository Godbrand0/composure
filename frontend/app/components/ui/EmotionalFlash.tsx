'use client';
import { useEffect, useState } from 'react';

interface Props {
  trigger: number; // increment to trigger flash
}

export default function EmotionalFlash({ trigger }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (trigger === 0) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 400);
    return () => clearTimeout(t);
  }, [trigger]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(255,59,92,0.22)',
        pointerEvents: 'none',
        zIndex: 9000,
        animation: 'emotional-flash 400ms ease forwards',
      }}
    />
  );
}
