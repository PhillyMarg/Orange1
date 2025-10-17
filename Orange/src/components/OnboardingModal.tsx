import { X } from 'lucide-react';

export function OnboardingModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '20px'
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)',
        border: '2px solid rgba(255, 119, 51, 0.5)',
        borderRadius: '20px',
        maxWidth: '500px',
        width: '100%',
        padding: '32px',
        position: 'relative',
        boxShadow: '0 20px 60px rgba(255, 119, 51, 0.3)'
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            color: 'rgba(255, 255, 255, 0.6)',
            cursor: 'pointer',
            padding: '8px'
          }}
        >
          <X size={24} />
        </button>

        <div style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#FF7733',
          marginBottom: '24px',
          textAlign: 'center'
        }}>
          Welcome to SideBet!
        </div>

        <div style={{
          color: 'rgba(255, 255, 255, 0.8)',
          lineHeight: '1.6',
          marginBottom: '20px'
        }}>
          <p style={{ marginBottom: '16px' }}>
            Make predictions with friends and earn credits when you are right!
          </p>

          <div style={{ marginBottom: '12px' }}>
            <strong style={{ color: '#FF7733' }}>Create Bets:</strong> Set up fun predictions on anything
          </div>

          <div style={{ marginBottom: '12px' }}>
            <strong style={{ color: '#FF7733' }}>Place Wagers:</strong> Bet your credits on outcomes
          </div>

          <div style={{ marginBottom: '12px' }}>
            <strong style={{ color: '#FF7733' }}>Win Big:</strong> Winners split the pot evenly
          </div>
        </div>

        <button
          onClick={onClose}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #FF7733 0%, #FF8C4D 100%)',
            border: 'none',
            borderRadius: '12px',
            padding: '16px',
            color: '#fff',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 0 30px rgba(255, 119, 51, 0.4)'
          }}
        >
          Get Started
        </button>
      </div>
    </div>
  );
}
