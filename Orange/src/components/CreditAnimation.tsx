import { useEffect, useState } from 'react';

export function CreditAnimation({ amount, onComplete }: { amount: number; onComplete: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onComplete();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: 10001,
      animation: 'creditPop 2s ease-out',
      pointerEvents: 'none'
    }}>
      <div style={{
        fontSize: '48px',
        fontWeight: '800',
        color: amount > 0 ? '#10B981' : '#EF4444',
        textShadow: `0 0 40px ${amount > 0 ? 'rgba(16, 185, 129, 0.8)' : 'rgba(239, 68, 68, 0.8)'}`,
        letterSpacing: '-0.02em'
      }}>
        {amount > 0 ? '+' : ''}{amount}
      </div>
      <style>{`
        @keyframes creditPop {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.5);
          }
          20% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.2);
          }
          80% {
            opacity: 1;
            transform: translate(-50%, -60%) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -80%) scale(0.8);
          }
        }
      `}</style>
    </div>
  );
}
