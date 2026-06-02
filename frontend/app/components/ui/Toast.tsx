'use client';
import { useEffect, useState } from 'react';

export interface ToastData {
  id: string;
  title: string;
  body: string;
  sub?: string;
  type: 'emotional' | 'info' | 'warning';
}

interface Props {
  toasts: ToastData[];
  onDismiss: (id: string) => void;
}

export default function Toast({ toasts, onDismiss }: Props) {
  return (
    <div style={{ position: 'fixed', bottom: 56, right: 16, zIndex: 8000, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }: { toast: ToastData; onDismiss: (id: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 5000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const borderColor = toast.type === 'emotional' ? '#ff3b5c' : toast.type === 'warning' ? '#f5a623' : '#4da6ff';

  return (
    <div
      onClick={() => onDismiss(toast.id)}
      style={{
        background: '#0a0a0a',
        border: `1px solid ${borderColor}`,
        borderRadius: 4,
        padding: '10px 14px',
        minWidth: 280,
        maxWidth: 360,
        cursor: 'pointer',
        animation: 'banner-in 0.3s ease',
      }}
    >
      <div style={{ color: borderColor, fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
        {toast.title}
      </div>
      <div style={{ color: '#e8e8e8', fontSize: 11 }}>{toast.body}</div>
      {toast.sub && (
        <div style={{ color: '#666', fontSize: 10, marginTop: 4, fontStyle: 'italic' }}>
          "{toast.sub}"
        </div>
      )}
    </div>
  );
}
