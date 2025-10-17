export function BetCardSkeleton() {
  return (
    <div style={{
      background: 'rgba(42, 42, 42, 0.6)',
      border: '1px solid rgba(255, 119, 51, 0.2)',
      borderRadius: '16px',
      padding: '20px',
      marginBottom: '16px',
      animation: 'pulse 1.5s ease-in-out infinite'
    }}>
      <div style={{
        height: '24px',
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '8px',
        marginBottom: '12px',
        width: '70%'
      }} />
      <div style={{
        height: '16px',
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '6px',
        marginBottom: '8px',
        width: '50%'
      }} />
      <div style={{
        height: '40px',
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '10px',
        marginTop: '16px'
      }} />
      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div style={{
      background: 'rgba(42, 42, 42, 0.6)',
      border: '1px solid rgba(255, 119, 51, 0.2)',
      borderRadius: '16px',
      padding: '20px'
    }}>
      {[1, 2, 3].map((i) => (
        <div key={i} style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          animation: 'pulse 1.5s ease-in-out infinite'
        }}>
          <div style={{
            height: '20px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '6px',
            width: '40%'
          }} />
          <div style={{
            height: '20px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '6px',
            width: '25%'
          }} />
        </div>
      ))}
      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
}
