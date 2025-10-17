import { useState, useEffect, useCallback, useRef } from 'react';
import { Users, TrendingUp, Plus, ChevronRight, Trophy, Clock, ArrowLeft, X, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { supabase } from './lib/supabase';
import { colors } from './lib/colors';
import { ToastContainer, ToastProps } from './components/Toast';
import { BetCardSkeleton, LeaderboardSkeleton } from './components/SkeletonLoader';
import { CreditAnimation } from './components/CreditAnimation';
import { OnboardingModal } from './components/OnboardingModal';
import { ConfirmationModal } from './components/ConfirmationModal';
import { GroupManagementModal } from './components/GroupManagementModal';

interface AppUser {
  id: string;
  name: string;
}

interface GroupData {
  id: string;
  name: string;
  members: string[];
  activeBets: number;
  recentActivity: string;
  bets: BetData[];
  leaderboard: LeaderboardEntry[];
  creatorId?: string;
  archivedAt?: string | null;
}

interface BetData {
  id: string;
  type: string;
  title: string;
  description: string;
  wager: number;
  line: string;
  deadline: number;
  settled: boolean;
  correctAnswer: string;
  creator: string;
  creatorId: string;
  participants: Array<{
    name: string;
    choice: string;
    value: string;
  }>;
  winners?: string[];
  closedAgo?: string;
  options?: string[];
}

interface LeaderboardEntry {
  name: string;
  credits: number;
  winStreak: number;
  loseStreak: number;
}

function LoginScreen({ onLogin }: { onLogin: (name: string) => void }) {
  const [name, setName] = useState('');

  const handleSubmit = () => {
    if (name.trim()) {
      onLogin(name.trim());
    }
  };

  return (
    <div style={{
      background: colors.bg.primary,
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif"
    }}>
      <div style={{
        background: colors.bg.secondary,
        backdropFilter: 'blur(20px)',
        border: `1px solid ${colors.border.secondary}`,
        borderRadius: '20px',
        padding: '32px',
        maxWidth: '380px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#fff',
          marginBottom: '8px',
          textAlign: 'center',
          letterSpacing: '-0.5px'
        }}>
          Welcome to SideBet
        </div>
        <div style={{
          fontSize: '14px',
          color: 'rgba(255, 255, 255, 0.5)',
          marginBottom: '24px',
          textAlign: 'center',
          letterSpacing: '-0.02em'
        }}>
          Enter your first name to continue
        </div>
        <div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && name.trim()) {
                handleSubmit();
              }
            }}
            placeholder="Your first name"
            autoFocus
            style={{
              width: '100%',
              background: 'rgba(42, 42, 42, 0.6)',
              border: '1px solid rgba(255, 119, 51, 0.2)',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '15px',
              color: '#fff',
              outline: 'none',
              marginBottom: '12px',
              letterSpacing: '-0.02em'
            }}
          />
          <button
            onClick={handleSubmit}
            disabled={!name.trim()}
            style={{
              width: '100%',
              background: name.trim() ? '#FF7733' : 'rgba(255, 119, 51, 0.2)',
              border: 'none',
              borderRadius: '12px',
              padding: '12px',
              fontSize: '15px',
              fontWeight: '600',
              color: '#fff',
              cursor: name.trim() ? 'pointer' : 'not-allowed',
              boxShadow: name.trim() ? '0 0 30px rgba(255, 119, 51, 0.3)' : 'none',
              letterSpacing: '-0.02em'
            }}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}

function Confetti() {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 9999,
      overflow: 'hidden'
    }}>
      {[...Array(50)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: '10px',
            height: '10px',
            background: ['#FF7733', '#FF8C4D', '#EC4899', '#F97316', '#10B981'][i % 5],
            left: `${Math.random() * 100}%`,
            top: '-10px',
            animation: `confetti-fall ${2 + Math.random() * 2}s linear forwards`,
            animationDelay: `${Math.random() * 0.5}s`,
            transform: `rotate(${Math.random() * 360}deg)`
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          to {
            top: 100vh;
            transform: translateX(${Math.random() * 200 - 100}px) rotate(${Math.random() * 720}deg);
          }
        }
      `}</style>
    </div>
  );
}

function CountdownTimer({ deadline }: { deadline: number }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const distance = deadline - now;

      if (distance < 0) {
        setTimeLeft('Closed');
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      } else if (minutes > 0) {
        setTimeLeft(`${minutes}m ${seconds}s`);
      } else {
        setTimeLeft(`${seconds}s`);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  if (timeLeft === 'Closed') {
    return <span>Closed</span>;
  }

  return <span>⏱️ Closes in {timeLeft}</span>;
}

function BetCard({ bet, isActive, onPlaceBet, onSettleBet, onDeleteBet, currentUser, placingBet, onConfirmBet }: {
  bet: BetData;
  isActive: boolean;
  onPlaceBet?: (betId: string, choice: string, value?: string) => void;
  onSettleBet?: (betId: string, answer: string) => void;
  onDeleteBet?: (betId: string) => void;
  currentUser: string;
  placingBet?: string | null;
  onConfirmBet?: (betId: string, choice: string, value?: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [guessValue, setGuessValue] = useState('');
  const [settleValue, setSettleValue] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date().getTime());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().getTime());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const participants = bet.participants || [];
  const totalPlayers = participants.length;
  const totalPot = totalPlayers * (bet.wager || 0);

  const hasUserBet = participants.some(p => p.name === currentUser);
  const userParticipation = participants.find(p => p.name === currentUser);
  const isCreator = bet.creator === currentUser;
  const userWon = bet.winners && bet.winners.includes(currentUser);
  const userLost = bet.settled && !userWon && hasUserBet;

  const isBetClosed = currentTime > bet.deadline;
  const canStillBet = isActive && !isBetClosed;
  const timeUntilDeadline = bet.deadline - currentTime;
  const isUrgent = timeUntilDeadline < 60 * 60 * 1000 && timeUntilDeadline > 0;
  const potentialWinnings = totalPlayers > 0 ? totalPot : bet.wager * 2;

  const getBorderColor = () => {
    if (userWon) return '2px solid rgba(16, 185, 129, 0.6)';
    if (userLost) return '2px solid rgba(239, 68, 68, 0.6)';
    if (canStillBet && isUrgent) return '2px solid rgba(251, 191, 36, 0.6)';
    if (canStillBet) return '2px solid rgba(16, 185, 129, 0.4)';
    if (isBetClosed && !bet.settled) return '2px solid rgba(251, 191, 36, 0.4)';
    return '1px solid rgba(255, 119, 51, 0.3)';
  };

  const getBoxShadow = () => {
    if (userWon) return '0 8px 32px rgba(16, 185, 129, 0.3), 0 0 20px rgba(16, 185, 129, 0.2)';
    if (userLost) return '0 8px 32px rgba(239, 68, 68, 0.2)';
    if (isBetClosed && !bet.settled) return '0 8px 32px rgba(251, 191, 36, 0.5), 0 0 40px rgba(251, 191, 36, 0.4), inset 0 0 60px rgba(251, 191, 36, 0.1)';
    if (canStillBet && isUrgent) return '0 8px 32px rgba(251, 191, 36, 0.3), 0 0 20px rgba(251, 191, 36, 0.2)';
    if (canStillBet) return '0 8px 32px rgba(16, 185, 129, 0.2)';
    return '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 20px rgba(255, 119, 51, 0.1)';
  };

  const yesCount = participants.filter(p => p.choice === 'yes').length;
  const noCount = participants.filter(p => p.choice === 'no').length;
  const yesPercent = totalPlayers > 0 ? Math.round((yesCount / totalPlayers) * 100) : 0;
  const noPercent = totalPlayers > 0 ? Math.round((noCount / totalPlayers) * 100) : 0;

  const overCount = participants.filter(p => p.choice === 'over').length;
  const underCount = participants.filter(p => p.choice === 'under').length;
  const overPercent = totalPlayers > 0 ? Math.round((overCount / totalPlayers) * 100) : 0;
  const underPercent = totalPlayers > 0 ? Math.round((underCount / totalPlayers) * 100) : 0;

  const handleGuessSubmit = () => {
    if (guessValue && !hasUserBet && canStillBet && onPlaceBet) {
      onPlaceBet(bet.id, 'guess', guessValue);
      setGuessValue('');
    }
  };

  const handleSettle = (answer: string) => {
    if ((settleValue || answer) && onSettleBet) {
      onSettleBet(bet.id, answer || settleValue);
      setSettleValue('');
    }
  };

  return (
    <div style={{
      background: 'rgba(42, 42, 42, 0.6)',
      backdropFilter: 'blur(20px)',
      border: getBorderColor(),
      borderRadius: '16px',
      boxShadow: getBoxShadow(),
      padding: '20px',
      marginBottom: '16px',
      position: 'relative',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
      animation: (isBetClosed && !bet.settled) || isUrgent ? 'pulse-glow 2s infinite' : 'none'
    }}>
      <style>{`
        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: ${getBoxShadow()};
          }
          50% {
            box-shadow: ${isBetClosed && !bet.settled
              ? '0 8px 32px rgba(251, 191, 36, 0.7), 0 0 60px rgba(251, 191, 36, 0.6), inset 0 0 80px rgba(251, 191, 36, 0.15)'
              : '0 8px 32px rgba(251, 191, 36, 0.4), 0 0 30px rgba(251, 191, 36, 0.3)'
            };
          }
        }
      `}</style>
      {userWon && (
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          background: 'rgba(16, 185, 129, 0.2)',
          border: '1px solid rgba(16, 185, 129, 0.5)',
          borderRadius: '8px',
          padding: '6px 12px',
          fontSize: '12px',
          fontWeight: '600',
          color: '#10B981',
          letterSpacing: '0.5px',
          boxShadow: '0 0 20px rgba(16, 185, 129, 0.3)'
        }}>
          WON
        </div>
      )}
      {userLost && (
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          background: 'rgba(239, 68, 68, 0.2)',
          border: '1px solid rgba(239, 68, 68, 0.5)',
          borderRadius: '8px',
          padding: '6px 12px',
          fontSize: '12px',
          fontWeight: '600',
          color: '#EF4444',
          letterSpacing: '0.5px'
        }}>
          LOST
        </div>
      )}

      <div style={{
        fontSize: '13px',
        color: bet.settled ? '#EF4444' : (isBetClosed ? 'rgba(255, 255, 255, 0.7)' : 'rgba(255, 255, 255, 0.7)'),
        marginBottom: '12px',
        fontWeight: bet.settled ? '600' : '500',
        letterSpacing: '0.3px'
      }}>
        {bet.settled ? '🔴 CLOSED' : (isBetClosed ? '🔒 Closed' : <CountdownTimer deadline={bet.deadline} />)}
      </div>

      <div style={{
        fontSize: '20px',
        fontWeight: '600',
        marginBottom: '6px',
        color: '#fff',
        letterSpacing: '-0.3px'
      }}>
        {bet.title}
      </div>

      <div style={{
        fontSize: '14px',
        color: 'rgba(255, 255, 255, 0.6)',
        marginBottom: '16px',
        letterSpacing: '0.2px'
      }}>
        {isActive && (
        <>
          Wager: {bet.wager} credits
          {!hasUserBet && canStillBet && (
            <span style={{ color: '#10B981', marginLeft: '8px' }}>
              • Win up to {potentialWinnings} credits
            </span>
          )}
        </>
      )}
      </div>

      {isActive && totalPlayers > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(255, 119, 51, 0.15), rgba(255, 140, 77, 0.15))',
          border: '1px solid rgba(255, 119, 51, 0.3)',
          borderRadius: '12px',
          padding: '14px',
          marginBottom: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 0 20px rgba(255, 119, 51, 0.2)'
        }}>
          <div>
            <div style={{
              fontSize: '12px',
              color: 'rgba(255, 255, 255, 0.6)',
              marginBottom: '4px',
              letterSpacing: '0.3px',
              textTransform: 'uppercase'
            }}>
              Total Pot
            </div>
            <div style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#FF7733',
              letterSpacing: '-1px'
            }}>
              {totalPot}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{
              fontSize: '12px',
              color: 'rgba(255, 255, 255, 0.6)',
              marginBottom: '4px',
              letterSpacing: '0.3px',
              textTransform: 'uppercase'
            }}>
              Players In
            </div>
            <div style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#fff',
              letterSpacing: '-1px'
            }}>
              {totalPlayers}
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'rgba(255, 119, 51, 0.9)',
          fontSize: '13px',
          cursor: 'pointer',
          padding: '4px 0',
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          fontWeight: '500',
          letterSpacing: '0.2px'
        }}
      >
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        Details
      </button>

      {expanded && (
        <div style={{
          background: 'rgba(255, 119, 51, 0.05)',
          border: '1px solid rgba(255, 119, 51, 0.2)',
          borderRadius: '12px',
          padding: '12px',
          marginBottom: '12px'
        }}>
          <div style={{
            fontSize: '12px',
            color: 'rgba(255, 255, 255, 0.5)',
            marginBottom: '6px',
            letterSpacing: '0.3px',
            textTransform: 'uppercase'
          }}>
            Creator
          </div>
          <div style={{
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.8)',
            marginBottom: bet.description ? '12px' : '0',
            letterSpacing: '0.2px'
          }}>
            {bet.creator}
          </div>

          {bet.description && (
            <>
              <div style={{
                fontSize: '12px',
                color: 'rgba(255, 255, 255, 0.5)',
                marginBottom: '6px',
                letterSpacing: '0.3px',
                textTransform: 'uppercase'
              }}>
                Description
              </div>
              <div style={{
                fontSize: '14px',
                color: 'rgba(255, 255, 255, 0.7)',
                lineHeight: '1.5',
                letterSpacing: '0.2px'
              }}>
                {bet.description}
              </div>
            </>
          )}
        </div>
      )}

      {isActive && !bet.settled ? (
        <>
          {bet.type === 'yesno' && (
            <>
              {totalPlayers > 0 && (
                <div style={{
                  marginBottom: '12px',
                  background: 'rgba(42, 42, 42, 0.6)',
                  borderRadius: '10px',
                  padding: '12px',
                  border: '1px solid rgba(255, 119, 51, 0.2)'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    fontSize: '13px',
                    fontWeight: '600',
                    letterSpacing: '0.3px'
                  }}>
                    <div style={{ color: '#FF8C4D' }}>YES {yesPercent}%</div>
                    <div style={{ color: '#EC4899' }}>NO {noPercent}%</div>
                  </div>
                  <div style={{
                    display: 'flex',
                    height: '8px',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    background: 'rgba(0, 0, 0, 0.3)'
                  }}>
                    <div style={{
                      width: `${yesPercent}%`,
                      background: 'linear-gradient(90deg, #FF8C4D, #6D28D9)',
                      boxShadow: '0 0 10px rgba(255, 140, 77, 0.5)'
                    }} />
                    <div style={{
                      width: `${noPercent}%`,
                      background: 'linear-gradient(90deg, #EC4899, #DB2777)',
                      boxShadow: '0 0 10px rgba(236, 72, 153, 0.5)'
                    }} />
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '6px',
                    fontSize: '11px',
                    color: 'rgba(255, 255, 255, 0.5)',
                    letterSpacing: '0.3px'
                  }}>
                    <div>{yesCount} votes</div>
                    <div>{noCount} votes</div>
                  </div>
                </div>
              )}

              {hasUserBet ? (
                <div style={{
                  background: userParticipation?.choice === 'yes'
                    ? 'linear-gradient(135deg, rgba(255, 140, 77, 0.3), rgba(109, 40, 217, 0.3))'
                    : 'linear-gradient(135deg, rgba(236, 72, 153, 0.3), rgba(219, 39, 119, 0.3))',
                  border: `2px solid ${userParticipation?.choice === 'yes' ? 'rgba(255, 140, 77, 0.6)' : 'rgba(236, 72, 153, 0.6)'}`,
                  borderRadius: '12px',
                  padding: '16px',
                  boxShadow: `0 0 30px ${userParticipation?.choice === 'yes' ? 'rgba(255, 140, 77, 0.3)' : 'rgba(236, 72, 153, 0.3)'}`,
                }}>
                  <div style={{
                    textAlign: 'center',
                    fontSize: '13px',
                    color: 'rgba(255, 255, 255, 0.7)',
                    marginBottom: '8px',
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase',
                    fontWeight: '600'
                  }}>
                    {bet.settled ? 'You Voted' : 'Bet Placed'}
                  </div>
                  <div style={{
                    textAlign: 'center',
                    fontSize: '24px',
                    fontWeight: '700',
                    color: '#fff',
                    letterSpacing: '-0.5px'
                  }}>
                    {userParticipation?.choice.toUpperCase()}
                  </div>
                  <div style={{
                    textAlign: 'center',
                    fontSize: '13px',
                    color: 'rgba(255, 255, 255, 0.6)',
                    marginTop: '8px',
                    letterSpacing: '0.3px'
                  }}>
                    Wagered {bet.wager} credits
                  </div>
                </div>
              ) : canStillBet ? (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => onConfirmBet && onConfirmBet(bet.id, 'yes')}
                    disabled={placingBet === bet.id}
                    style={{
                      flex: 1,
                      border: '1px solid rgba(255, 140, 77, 0.5)',
                      borderRadius: '10px',
                      padding: '14px 12px',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      background: placingBet === bet.id ? 'rgba(255, 140, 77, 0.2)' : 'linear-gradient(135deg, rgba(255, 140, 77, 0.4), rgba(109, 40, 217, 0.4))',
                      cursor: placingBet === bet.id ? 'not-allowed' : 'pointer',
                      opacity: placingBet === bet.id ? 0.6 : 1,
                      boxShadow: '0 0 20px rgba(255, 140, 77, 0.3)',
                      letterSpacing: '0.5px'
                    }}>
                    {placingBet === bet.id ? 'Placing...' : 'YES'}
                  </button>
                  <button
                    onClick={() => onConfirmBet && onConfirmBet(bet.id, 'no')}
                    disabled={placingBet === bet.id}
                    style={{
                      flex: 1,
                      border: '1px solid rgba(236, 72, 153, 0.5)',
                      borderRadius: '10px',
                      padding: '14px 12px',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      background: placingBet === bet.id ? 'rgba(236, 72, 153, 0.2)' : 'linear-gradient(135deg, rgba(236, 72, 153, 0.4), rgba(219, 39, 119, 0.4))',
                      cursor: placingBet === bet.id ? 'not-allowed' : 'pointer',
                      opacity: placingBet === bet.id ? 0.6 : 1,
                      boxShadow: '0 0 20px rgba(236, 72, 153, 0.3)',
                      letterSpacing: '0.5px'
                    }}>
                    {placingBet === bet.id ? 'Placing...' : 'NO'}
                  </button>
                </div>
              ) : null}
            </>
          )}

          {bet.type === 'overunder' && (
            <>
              <div style={{
                fontSize: '14px',
                color: 'rgba(255, 255, 255, 0.6)',
                marginBottom: '12px',
                letterSpacing: '0.2px'
              }}>
                Line: {bet.line}
              </div>

              {totalPlayers > 0 && (
                <div style={{
                  marginBottom: '12px',
                  background: 'rgba(42, 42, 42, 0.6)',
                  borderRadius: '10px',
                  padding: '12px',
                  border: '1px solid rgba(255, 119, 51, 0.2)'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    fontSize: '13px',
                    fontWeight: '600',
                    letterSpacing: '0.3px'
                  }}>
                    <div style={{ color: '#FF8C4D' }}>OVER {overPercent}%</div>
                    <div style={{ color: '#F97316' }}>UNDER {underPercent}%</div>
                  </div>
                  <div style={{
                    display: 'flex',
                    height: '8px',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    background: 'rgba(0, 0, 0, 0.3)'
                  }}>
                    <div style={{
                      width: `${overPercent}%`,
                      background: 'linear-gradient(90deg, #FF8C4D, #6D28D9)',
                      boxShadow: '0 0 10px rgba(255, 140, 77, 0.5)'
                    }} />
                    <div style={{
                      width: `${underPercent}%`,
                      background: 'linear-gradient(90deg, #F97316, #EA580C)',
                      boxShadow: '0 0 10px rgba(249, 115, 22, 0.5)'
                    }} />
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '6px',
                    fontSize: '11px',
                    color: 'rgba(255, 255, 255, 0.5)',
                    letterSpacing: '0.3px'
                  }}>
                    <div>{overCount} votes</div>
                    <div>{underCount} votes</div>
                  </div>
                </div>
              )}

              {hasUserBet ? (
                <div style={{
                  background: userParticipation?.choice === 'over'
                    ? 'linear-gradient(135deg, rgba(255, 140, 77, 0.3), rgba(109, 40, 217, 0.3))'
                    : 'linear-gradient(135deg, rgba(249, 115, 22, 0.3), rgba(234, 88, 12, 0.3))',
                  border: `2px solid ${userParticipation?.choice === 'over' ? 'rgba(255, 140, 77, 0.6)' : 'rgba(249, 115, 22, 0.6)'}`,
                  borderRadius: '12px',
                  padding: '16px',
                  boxShadow: `0 0 30px ${userParticipation?.choice === 'over' ? 'rgba(255, 140, 77, 0.3)' : 'rgba(249, 115, 22, 0.3)'}`,
                }}>
                  <div style={{
                    textAlign: 'center',
                    fontSize: '13px',
                    color: 'rgba(255, 255, 255, 0.7)',
                    marginBottom: '8px',
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase',
                    fontWeight: '600'
                  }}>
                    {bet.settled ? 'You Voted' : 'Bet Placed'}
                  </div>
                  <div style={{
                    textAlign: 'center',
                    fontSize: '24px',
                    fontWeight: '700',
                    color: '#fff',
                    letterSpacing: '-0.5px'
                  }}>
                    {userParticipation?.choice.toUpperCase()}
                  </div>
                  <div style={{
                    textAlign: 'center',
                    fontSize: '13px',
                    color: 'rgba(255, 255, 255, 0.6)',
                    marginTop: '8px',
                    letterSpacing: '0.3px'
                  }}>
                    Wagered {bet.wager} credits
                  </div>
                </div>
              ) : canStillBet ? (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => onConfirmBet && onConfirmBet(bet.id, 'over')}
                    disabled={placingBet === bet.id}
                    style={{
                      flex: 1,
                      border: '1px solid rgba(255, 119, 51, 0.4)',
                      borderRadius: '10px',
                      padding: '14px 12px',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      background: placingBet === bet.id ? 'rgba(255, 119, 51, 0.1)' : 'rgba(255, 119, 51, 0.2)',
                      cursor: placingBet === bet.id ? 'not-allowed' : 'pointer',
                      opacity: placingBet === bet.id ? 0.6 : 1,
                      boxShadow: '0 0 20px rgba(255, 119, 51, 0.2)',
                      letterSpacing: '0.5px'
                    }}>
                    {placingBet === bet.id ? 'Placing...' : 'OVER'}
                  </button>
                  <button
                    onClick={() => onConfirmBet && onConfirmBet(bet.id, 'under')}
                    disabled={placingBet === bet.id}
                    style={{
                      flex: 1,
                      border: '1px solid rgba(249, 115, 22, 0.4)',
                      borderRadius: '10px',
                      padding: '14px 12px',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      background: placingBet === bet.id ? 'rgba(249, 115, 22, 0.1)' : 'rgba(249, 115, 22, 0.2)',
                      cursor: placingBet === bet.id ? 'not-allowed' : 'pointer',
                      opacity: placingBet === bet.id ? 0.6 : 1,
                      boxShadow: '0 0 20px rgba(249, 115, 22, 0.2)',
                      letterSpacing: '0.5px'
                    }}>
                    {placingBet === bet.id ? 'Placing...' : 'UNDER'}
                  </button>
                </div>
              ) : null}
            </>
          )}

          {bet.type === 'guess' && (
            <>
              {!hasUserBet && canStillBet && (
                <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
                  <input
                    type="number"
                    value={guessValue}
                    onChange={(e) => setGuessValue(e.target.value)}
                    placeholder="Enter guess"
                    style={{
                      flex: 1,
                      border: '1px solid rgba(255, 119, 51, 0.3)',
                      background: 'rgba(42, 42, 42, 0.6)',
                      borderRadius: '10px',
                      padding: '14px',
                      fontSize: '15px',
                      outline: 'none',
                      color: '#fff',
                      letterSpacing: '0.3px'
                    }}
                  />
                  <button
                    onClick={handleGuessSubmit}
                    disabled={!guessValue}
                    style={{
                      border: '1px solid rgba(255, 119, 51, 0.5)',
                      borderRadius: '10px',
                      padding: '14px 24px',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      background: guessValue ? 'rgba(255, 119, 51, 0.3)' : 'rgba(255, 119, 51, 0.1)',
                      cursor: guessValue ? 'pointer' : 'not-allowed',
                      boxShadow: guessValue ? '0 0 20px rgba(255, 119, 51, 0.3)' : 'none',
                      letterSpacing: '0.5px'
                    }}>
                    Submit
                  </button>
                </div>
              )}

              {hasUserBet && (
                <>
                  <div style={{
                    background: 'linear-gradient(135deg, rgba(255, 119, 51, 0.3), rgba(255, 140, 77, 0.3))',
                    border: '2px solid rgba(255, 119, 51, 0.6)',
                    borderRadius: '12px',
                    padding: '16px',
                    marginBottom: '12px',
                    boxShadow: '0 0 30px rgba(255, 119, 51, 0.3)',
                  }}>
                    <div style={{
                      textAlign: 'center',
                      fontSize: '13px',
                      color: 'rgba(255, 255, 255, 0.7)',
                      marginBottom: '8px',
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase',
                      fontWeight: '600'
                    }}>
                      {bet.settled ? 'Your Guess' : 'Bet Placed'}
                    </div>
                    <div style={{
                      textAlign: 'center',
                      fontSize: '24px',
                      fontWeight: '700',
                      color: '#fff',
                      letterSpacing: '-0.5px'
                    }}>
                      {userParticipation?.value}
                    </div>
                    <div style={{
                      textAlign: 'center',
                      fontSize: '13px',
                      color: 'rgba(255, 255, 255, 0.6)',
                      marginTop: '8px',
                      letterSpacing: '0.3px'
                    }}>
                      Wagered {bet.wager} credits
                    </div>
                  </div>

                  {totalPlayers > 0 && (
                    <div style={{
                      background: 'rgba(42, 42, 42, 0.6)',
                      border: '1px solid rgba(255, 119, 51, 0.2)',
                      borderRadius: '10px',
                      padding: '12px',
                      marginBottom: '12px'
                    }}>
                      <div style={{
                        fontSize: '13px',
                        fontWeight: '600',
                        color: 'rgba(255, 255, 255, 0.8)',
                        marginBottom: '8px',
                        letterSpacing: '0.3px'
                      }}>
                        All Guesses ({totalPlayers}):
                      </div>
                      {participants.map((p, i) => (
                        <div key={i} style={{
                          padding: '6px 0',
                          borderBottom: i < participants.length - 1 ? '1px solid rgba(255, 119, 51, 0.1)' : 'none',
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '13px',
                          color: 'rgba(255, 255, 255, 0.7)'
                        }}>
                          <span>{p.name}</span>
                          <span style={{ fontWeight: '600', color: '#FF7733' }}>{p.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {bet.type === 'multiplechoice' && (
            <>
              {!hasUserBet && canStillBet && (
                <div style={{ marginBottom: '12px' }}>
                  <div style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    color: 'rgba(255, 255, 255, 0.8)',
                    marginBottom: '10px',
                    letterSpacing: '0.3px',
                    textTransform: 'uppercase'
                  }}>
                    Choose One:
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {bet.options?.map((option: string, index: number) => (
                      <button
                        key={index}
                        onClick={() => onConfirmBet && onConfirmBet(bet.id, option)}
                        disabled={placingBet === bet.id}
                        style={{
                          width: '100%',
                          border: '1px solid rgba(255, 119, 51, 0.3)',
                          borderRadius: '10px',
                          padding: '14px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#fff',
                          background: placingBet === bet.id ? 'rgba(255, 119, 51, 0.2)' : 'rgba(255, 119, 51, 0.15)',
                          cursor: placingBet === bet.id ? 'not-allowed' : 'pointer',
                          opacity: placingBet === bet.id ? 0.6 : 1,
                          boxShadow: '0 0 15px rgba(255, 119, 51, 0.2)',
                          letterSpacing: '0.3px',
                          textAlign: 'left',
                          transition: 'all 0.2s'
                        }}>
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {hasUserBet && (
                <>
                  <div style={{
                    background: 'linear-gradient(135deg, rgba(255, 119, 51, 0.3), rgba(255, 140, 77, 0.3))',
                    border: '2px solid rgba(255, 119, 51, 0.6)',
                    borderRadius: '12px',
                    padding: '16px',
                    marginBottom: '12px',
                    boxShadow: '0 0 30px rgba(255, 119, 51, 0.3)',
                  }}>
                    <div style={{
                      textAlign: 'center',
                      fontSize: '13px',
                      color: 'rgba(255, 255, 255, 0.7)',
                      marginBottom: '8px',
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase',
                      fontWeight: '600'
                    }}>
                      {bet.settled ? 'You Chose' : 'Bet Placed'}
                    </div>
                    <div style={{
                      textAlign: 'center',
                      fontSize: '18px',
                      fontWeight: '700',
                      color: '#fff',
                      letterSpacing: '-0.02em'
                    }}>
                      {userParticipation?.choice}
                    </div>
                    <div style={{
                      textAlign: 'center',
                      fontSize: '13px',
                      color: 'rgba(255, 255, 255, 0.6)',
                      marginTop: '8px',
                      letterSpacing: '0.3px'
                    }}>
                      Wagered {bet.wager} credits
                    </div>
                  </div>

                  {totalPlayers > 0 && (
                    <div style={{
                      background: 'rgba(42, 42, 42, 0.6)',
                      border: '1px solid rgba(255, 119, 51, 0.2)',
                      borderRadius: '10px',
                      padding: '12px',
                      marginBottom: '12px'
                    }}>
                      <div style={{
                        fontSize: '13px',
                        fontWeight: '600',
                        color: 'rgba(255, 255, 255, 0.8)',
                        marginBottom: '10px',
                        letterSpacing: '0.3px'
                      }}>
                        Vote Distribution ({totalPlayers} total):
                      </div>
                      {bet.options?.map((option: string) => {
                        const optionVotes = participants.filter(p => p.choice === option).length;
                        const percent = totalPlayers > 0 ? Math.round((optionVotes / totalPlayers) * 100) : 0;
                        return (
                          <div key={option} style={{ marginBottom: '8px' }}>
                            <div style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              marginBottom: '4px',
                              fontSize: '12px',
                              color: 'rgba(255, 255, 255, 0.7)'
                            }}>
                              <span>{option}</span>
                              <span style={{ fontWeight: '600', color: '#FF7733' }}>{optionVotes} ({percent}%)</span>
                            </div>
                            <div style={{
                              height: '6px',
                              borderRadius: '3px',
                              background: 'rgba(0, 0, 0, 0.3)',
                              overflow: 'hidden'
                            }}>
                              <div style={{
                                width: `${percent}%`,
                                height: '100%',
                                background: 'linear-gradient(90deg, #FF7733, #FF8C4D)',
                                boxShadow: '0 0 8px rgba(255, 119, 51, 0.5)'
                              }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {isCreator && isBetClosed && !bet.settled && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.2), rgba(245, 158, 11, 0.2))',
              border: '2px solid rgba(251, 191, 36, 0.6)',
              borderRadius: '12px',
              padding: '20px',
              marginBottom: '12px',
              marginTop: '12px',
              boxShadow: '0 0 30px rgba(251, 191, 36, 0.3)'
            }}>
              <div style={{
                fontSize: '15px',
                fontWeight: '700',
                color: '#FCD34D',
                marginBottom: '16px',
                letterSpacing: '0.5px',
                textAlign: 'center',
                textTransform: 'uppercase'
              }}>
                ⚠️ Settle This Bet
              </div>
              <div style={{
                fontSize: '14px',
                fontWeight: '600',
                color: 'rgba(255, 255, 255, 0.9)',
                marginBottom: '12px',
                letterSpacing: '0.2px',
                textAlign: 'center'
              }}>
                Provide the correct answer:
              </div>

              {(bet.type === 'yesno' || bet.type === 'overunder' || bet.type === 'multiplechoice') ? (
                <div style={{ display: 'flex', gap: '10px', flexDirection: bet.type === 'multiplechoice' ? 'column' : 'row' }}>
                  {bet.type === 'multiplechoice' && bet.options?.map((option: string, index: number) => (
                    <button
                      key={index}
                      onClick={() => handleSettle(option)}
                      style={{
                        width: '100%',
                        background: 'linear-gradient(135deg, rgba(255, 119, 51, 0.5), rgba(255, 140, 77, 0.5))',
                        border: '2px solid rgba(255, 119, 51, 0.8)',
                        borderRadius: '10px',
                        padding: '14px',
                        color: '#fff',
                        fontSize: '14px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        letterSpacing: '0.3px',
                        boxShadow: '0 0 20px rgba(255, 119, 51, 0.4)',
                        transition: 'all 0.2s',
                        textAlign: 'left'
                      }}
                    >
                      {option}
                    </button>
                  ))}
                  {bet.type === 'yesno' && (
                    <>
                      <button
                        onClick={() => handleSettle('yes')}
                        style={{
                          flex: 1,
                          background: 'linear-gradient(135deg, rgba(255, 140, 77, 0.5), rgba(109, 40, 217, 0.5))',
                          border: '2px solid rgba(255, 140, 77, 0.8)',
                          borderRadius: '10px',
                          padding: '16px',
                          color: '#fff',
                          fontSize: '16px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          letterSpacing: '0.5px',
                          boxShadow: '0 0 20px rgba(255, 140, 77, 0.4)',
                          transition: 'all 0.2s'
                        }}
                      >
                        YES
                      </button>
                      <button
                        onClick={() => handleSettle('no')}
                        style={{
                          flex: 1,
                          background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.5), rgba(219, 39, 119, 0.5))',
                          border: '2px solid rgba(236, 72, 153, 0.8)',
                          borderRadius: '10px',
                          padding: '16px',
                          color: '#fff',
                          fontSize: '16px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          letterSpacing: '0.5px',
                          boxShadow: '0 0 20px rgba(236, 72, 153, 0.4)',
                          transition: 'all 0.2s'
                        }}
                      >
                        NO
                      </button>
                    </>
                  )}
                  {bet.type === 'overunder' && (
                    <>
                      <button
                        onClick={() => handleSettle('over')}
                        style={{
                          flex: 1,
                          background: 'linear-gradient(135deg, rgba(255, 140, 77, 0.5), rgba(109, 40, 217, 0.5))',
                          border: '2px solid rgba(255, 140, 77, 0.8)',
                          borderRadius: '10px',
                          padding: '16px',
                          color: '#fff',
                          fontSize: '16px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          letterSpacing: '0.5px',
                          boxShadow: '0 0 20px rgba(255, 140, 77, 0.4)',
                          transition: 'all 0.2s'
                        }}
                      >
                        OVER
                      </button>
                      <button
                        onClick={() => handleSettle('under')}
                        style={{
                          flex: 1,
                          background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.5), rgba(234, 88, 12, 0.5))',
                          border: '2px solid rgba(249, 115, 22, 0.8)',
                          borderRadius: '10px',
                          padding: '16px',
                          color: '#fff',
                          fontSize: '16px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          letterSpacing: '0.5px',
                          boxShadow: '0 0 20px rgba(249, 115, 22, 0.4)',
                          transition: 'all 0.2s'
                        }}
                      >
                        UNDER
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="number"
                    value={settleValue}
                    onChange={(e) => setSettleValue(e.target.value)}
                    placeholder="Enter correct value"
                    style={{
                      flex: 1,
                      background: 'rgba(42, 42, 42, 0.8)',
                      border: '2px solid rgba(255, 119, 51, 0.5)',
                      borderRadius: '10px',
                      padding: '16px',
                      fontSize: '16px',
                      color: '#fff',
                      outline: 'none',
                      letterSpacing: '0.3px',
                      fontWeight: '600'
                    }}
                  />
                  <button
                    onClick={() => handleSettle('')}
                    disabled={!settleValue}
                    style={{
                      background: settleValue ? 'linear-gradient(135deg, rgba(255, 119, 51, 0.5), rgba(255, 140, 77, 0.5))' : 'rgba(255, 119, 51, 0.1)',
                      border: settleValue ? '2px solid rgba(255, 119, 51, 0.8)' : '1px solid rgba(255, 119, 51, 0.3)',
                      borderRadius: '10px',
                      padding: '16px 24px',
                      color: '#fff',
                      fontSize: '16px',
                      fontWeight: '700',
                      cursor: settleValue ? 'pointer' : 'not-allowed',
                      letterSpacing: '0.5px',
                      boxShadow: settleValue ? '0 0 20px rgba(255, 119, 51, 0.4)' : 'none',
                      opacity: settleValue ? 1 : 0.5,
                      transition: 'all 0.2s'
                    }}
                  >
                    Settle
                  </button>
                </div>
              )}
            </div>
          )}

          {isCreator && !isBetClosed && (
            <button
              onClick={() => onDeleteBet && onDeleteBet(bet.id)}
              style={{
                width: '100%',
                marginTop: '12px',
                background: 'rgba(239, 68, 68, 0.2)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                borderRadius: '10px',
                padding: '12px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#EF4444',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              Delete Bet
            </button>
          )}

          {!isBetClosed && (
            <div style={{
              fontSize: '12px',
              color: 'rgba(255, 255, 255, 0.5)',
              marginTop: '12px',
              textAlign: 'center',
              letterSpacing: '0.3px'
            }}>
              💬 Tap for details or comments
            </div>
          )}
        </>
      ) : (
        <>
          {bet.settled && (
            <>
              <div style={{
                textAlign: 'center',
                borderRadius: '10px',
                padding: '14px 0',
                color: '#fff',
                fontWeight: '600',
                background: userWon ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(5, 150, 105, 0.3))' : 'rgba(107, 114, 128, 0.3)',
                border: `1px solid ${userWon ? 'rgba(16, 185, 129, 0.5)' : 'rgba(107, 114, 128, 0.3)'}`,
                boxShadow: userWon ? '0 0 20px rgba(16, 185, 129, 0.3)' : 'none',
                letterSpacing: '0.3px',
                marginBottom: '12px'
              }}>
                {bet.type === 'yesno' && `Correct Answer: ${bet.correctAnswer.toUpperCase()}`}
                {bet.type === 'overunder' && `Correct Answer: ${bet.correctAnswer.toUpperCase()}`}
                {bet.type === 'guess' && `Correct Answer: ${bet.correctAnswer}`}
                {bet.type === 'multiplechoice' && `Correct Answer: ${bet.correctAnswer}`}
              </div>

              {bet.winners && bet.winners.length > 0 && (
                <div style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '10px',
                  padding: '12px',
                  marginBottom: '12px'
                }}>
                  <div style={{
                    fontSize: '12px',
                    color: 'rgba(255, 255, 255, 0.5)',
                    marginBottom: '6px',
                    letterSpacing: '0.3px',
                    textTransform: 'uppercase'
                  }}>
                    Winners ({bet.winners.length})
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#10B981',
                    fontWeight: '600',
                    letterSpacing: '0.2px'
                  }}>
                    {bet.winners.join(', ')}
                  </div>
                </div>
              )}
            </>
          )}

          <div style={{
            fontSize: '12px',
            color: 'rgba(255, 255, 255, 0.5)',
            marginTop: '12px',
            textAlign: 'center',
            letterSpacing: '0.3px'
          }}>
            Settled {bet.closedAgo}
          </div>
        </>
      )}
    </div>
  );
}

function CreateBetModal({ isOpen, onClose, currentGroup, onCreateBet, currentUser }: {
  isOpen: boolean;
  onClose: () => void;
  currentGroup: string;
  onCreateBet: (betData: any) => void;
  currentUser: string;
}) {
  const [step, setStep] = useState(1);
  const [betType, setBetType] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [wager, setWager] = useState('50');
  const [line, setLine] = useState('');
  const [timeValue, setTimeValue] = useState('24');
  const [timeUnit, setTimeUnit] = useState('hours');
  const [selectedGroups, setSelectedGroups] = useState([currentGroup]);
  const [mcOptions, setMcOptions] = useState(['', '', '', '']);

  const allGroups = ['ETFU'];

  const resetForm = () => {
    setStep(1);
    setBetType('');
    setTitle('');
    setDescription('');
    setWager('50');
    setLine('');
    setTimeValue('24');
    setTimeUnit('hours');
    setSelectedGroups([currentGroup]);
    setMcOptions(['', '', '', '']);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleCreate = () => {
    if (!title || (betType === 'overunder' && !line)) return;

    if (betType === 'multiplechoice') {
      const validOptions = mcOptions.filter(opt => opt.trim() !== '');
      if (validOptions.length < 3 || validOptions.length > 6) return;
    }

    const now = new Date().getTime();
    const multiplier = timeUnit === 'hours' ? 60 * 60 * 1000 : 60 * 1000;
    const deadline = now + (parseInt(timeValue) * multiplier);

    const betData: any = {
      type: betType,
      title,
      description,
      wager: parseInt(wager),
      line,
      deadline,
      creator: currentUser,
      groups: selectedGroups,
      participants: []
    };

    if (betType === 'multiplechoice') {
      betData.options = mcOptions.filter(opt => opt.trim() !== '');
    }

    onCreateBet(betData);

    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif"
    }}>
      <div style={{
        background: '#1a1a1a',
        border: '1px solid rgba(255, 119, 51, 0.3)',
        borderRadius: '20px',
        maxWidth: '500px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(255, 119, 51, 0.2)'
      }}>
        <div style={{
          padding: '24px',
          borderBottom: '1px solid rgba(255, 119, 51, 0.2)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          background: '#1a1a1a',
          zIndex: 10
        }}>
          <div style={{
            fontSize: '24px',
            fontWeight: '600',
            color: '#fff',
            letterSpacing: '-0.5px'
          }}>
            Create New Bet
          </div>
          <button
            onClick={handleClose}
            style={{
              background: 'rgba(255, 119, 51, 0.2)',
              border: '1px solid rgba(255, 119, 51, 0.3)',
              borderRadius: '10px',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={20} color="#fff" />
          </button>
        </div>

        <div style={{ padding: '24px' }}>
          {step === 1 && (
            <div>
              <div style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#fff',
                marginBottom: '16px',
                letterSpacing: '0.2px'
              }}>
                Choose Bet Type
              </div>

              {[
                { type: 'yesno', label: 'Yes/No', emoji: '✅', description: 'Simple yes or no question' },
                { type: 'overunder', label: 'Over/Under', emoji: '📊', description: 'Predict above or below a number' },
                { type: 'guess', label: 'Closest Guess', emoji: '🎯', description: 'Guess the exact number' },
                { type: 'multiplechoice', label: 'Multiple Choice', emoji: '🎲', description: 'Choose from 3-6 options' }
              ].map((option) => (
                <button
                  key={option.type}
                  onClick={() => {
                    setBetType(option.type);
                    setStep(2);
                  }}
                  style={{
                    width: '100%',
                    background: 'rgba(42, 42, 42, 0.6)',
                    border: '1px solid rgba(255, 119, 51, 0.2)',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    marginBottom: '10px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    boxShadow: '0 0 15px rgba(255, 119, 51, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <div style={{ fontSize: '24px', flexShrink: 0 }}>
                    {option.emoji}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      marginBottom: '2px',
                      letterSpacing: '-0.02em'
                    }}>
                      {option.label}
                    </div>
                    <div style={{
                      fontSize: '13px',
                      color: 'rgba(255, 255, 255, 0.5)',
                      letterSpacing: '-0.02em'
                    }}>
                      {option.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div>
              <button
                onClick={() => setStep(1)}
                style={{
                  background: 'rgba(255, 119, 51, 0.2)',
                  border: '1px solid rgba(255, 119, 51, 0.3)',
                  borderRadius: '10px',
                  padding: '10px 16px',
                  color: '#fff',
                  fontSize: '14px',
                  cursor: 'pointer',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: '500',
                  letterSpacing: '0.3px'
                }}
              >
                <ArrowLeft size={16} /> Back
              </button>

              <div style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#fff',
                marginBottom: '20px',
                letterSpacing: '0.2px'
              }}>
                Bet Details
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  marginBottom: '8px',
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}>
                  Question/Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    betType === 'yesno' ? 'Will Joe be late?' :
                    betType === 'overunder' ? "Baby's Weight" :
                    "Guess the baby's weight"
                  }
                  style={{
                    width: '100%',
                    background: 'rgba(42, 42, 42, 0.6)',
                    border: '1px solid rgba(255, 119, 51, 0.3)',
                    borderRadius: '10px',
                    padding: '14px',
                    fontSize: '16px',
                    color: '#fff',
                    outline: 'none',
                    letterSpacing: '0.3px'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  marginBottom: '8px',
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}>
                  Description (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 240))}
                  placeholder="Add context or details about the bet..."
                  maxLength={240}
                  style={{
                    width: '100%',
                    background: 'rgba(42, 42, 42, 0.6)',
                    border: '1px solid rgba(255, 119, 51, 0.3)',
                    borderRadius: '10px',
                    padding: '14px',
                    fontSize: '15px',
                    color: '#fff',
                    outline: 'none',
                    minHeight: '80px',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                    letterSpacing: '0.3px'
                  }}
                />
                <div style={{
                  fontSize: '12px',
                  color: 'rgba(255, 255, 255, 0.5)',
                  marginTop: '6px',
                  textAlign: 'right',
                  letterSpacing: '0.3px'
                }}>
                  {description.length}/240
                </div>
              </div>

              {betType === 'overunder' && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '13px',
                    color: 'rgba(255, 255, 255, 0.8)',
                    marginBottom: '8px',
                    fontWeight: '500',
                    letterSpacing: '0.3px',
                    textTransform: 'uppercase'
                  }}>
                    Line (Number)
                  </label>
                  <input
                    type="text"
                    value={line}
                    onChange={(e) => setLine(e.target.value)}
                    placeholder="7.5 lbs"
                    style={{
                      width: '100%',
                      background: 'rgba(42, 42, 42, 0.6)',
                      border: '1px solid rgba(255, 119, 51, 0.3)',
                      borderRadius: '10px',
                      padding: '14px',
                      fontSize: '16px',
                      color: '#fff',
                      outline: 'none',
                      letterSpacing: '0.3px'
                    }}
                  />
                </div>
              )}

              {betType === 'multiplechoice' && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '13px',
                    color: 'rgba(255, 255, 255, 0.8)',
                    marginBottom: '8px',
                    fontWeight: '500',
                    letterSpacing: '0.3px',
                    textTransform: 'uppercase'
                  }}>
                    Options (3-6 choices)
                  </label>
                  {mcOptions.map((option, index) => (
                    <div key={index} style={{ marginBottom: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...mcOptions];
                          newOptions[index] = e.target.value;
                          setMcOptions(newOptions);
                        }}
                        placeholder={`Option ${index + 1}${index < 3 ? ' (required)' : ''}`}
                        style={{
                          flex: 1,
                          background: 'rgba(42, 42, 42, 0.6)',
                          border: '1px solid rgba(255, 119, 51, 0.3)',
                          borderRadius: '10px',
                          padding: '12px',
                          fontSize: '14px',
                          color: '#fff',
                          outline: 'none',
                          letterSpacing: '0.3px'
                        }}
                      />
                      {index >= 3 && index === mcOptions.length - 1 && mcOptions.length < 6 && (
                        <button
                          onClick={() => setMcOptions([...mcOptions, ''])}
                          style={{
                            background: 'rgba(255, 119, 51, 0.2)',
                            border: '1px solid rgba(255, 119, 51, 0.3)',
                            borderRadius: '8px',
                            padding: '12px',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: '18px',
                            fontWeight: '600'
                          }}
                        >
                          +
                        </button>
                      )}
                      {index >= 3 && (
                        <button
                          onClick={() => setMcOptions(mcOptions.filter((_, i) => i !== index))}
                          style={{
                            background: 'rgba(239, 68, 68, 0.2)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '8px',
                            padding: '12px',
                            color: '#EF4444',
                            cursor: 'pointer',
                            fontSize: '18px',
                            fontWeight: '600'
                          }}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <div style={{
                    fontSize: '12px',
                    color: 'rgba(255, 255, 255, 0.5)',
                    marginTop: '6px',
                    letterSpacing: '0.3px'
                  }}>
                    {mcOptions.filter(opt => opt.trim() !== '').length} of 3-6 options filled
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  marginBottom: '8px',
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}>
                  Wager (credits)
                </label>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  {[10, 50, 100].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setWager(amount.toString())}
                      style={{
                        flex: 1,
                        background: wager === amount.toString() ? 'linear-gradient(135deg, #FF7733 0%, #FF8C4D 100%)' : 'rgba(255, 119, 51, 0.2)',
                        border: '1px solid rgba(255, 119, 51, 0.3)',
                        borderRadius: '8px',
                        padding: '12px',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#fff',
                        cursor: 'pointer',
                        boxShadow: wager === amount.toString() ? '0 0 20px rgba(255, 119, 51, 0.3)' : 'none'
                      }}
                    >
                      +{amount}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={wager}
                  onChange={(e) => setWager(e.target.value)}
                  placeholder="Custom amount"
                  style={{
                    width: '100%',
                    background: 'rgba(42, 42, 42, 0.6)',
                    border: '1px solid rgba(255, 119, 51, 0.3)',
                    borderRadius: '10px',
                    padding: '14px',
                    fontSize: '16px',
                    color: '#fff',
                    outline: 'none',
                    letterSpacing: '0.3px'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  marginBottom: '8px',
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}>
                  Closes in
                </label>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  {[{label: '+1 min', value: 1, unit: 'minutes'}, {label: '+5 min', value: 5, unit: 'minutes'}, {label: '+30 min', value: 30, unit: 'minutes'}, {label: '+1 hr', value: 1, unit: 'hours'}].map((option) => (
                    <button
                      key={option.label}
                      onClick={() => {
                        setTimeValue(option.value.toString());
                        setTimeUnit(option.unit);
                      }}
                      style={{
                        flex: 1,
                        background: timeValue === option.value.toString() && timeUnit === option.unit ? 'linear-gradient(135deg, #FF7733 0%, #FF8C4D 100%)' : 'rgba(255, 119, 51, 0.2)',
                        border: '1px solid rgba(255, 119, 51, 0.3)',
                        borderRadius: '8px',
                        padding: '12px',
                        fontSize: '13px',
                        fontWeight: '600',
                        color: '#fff',
                        cursor: 'pointer',
                        boxShadow: timeValue === option.value.toString() && timeUnit === option.unit ? '0 0 20px rgba(255, 119, 51, 0.3)' : 'none'
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="number"
                    value={timeValue}
                    onChange={(e) => setTimeValue(e.target.value)}
                    placeholder="Custom"
                    style={{
                      flex: 1,
                      background: 'rgba(42, 42, 42, 0.6)',
                      border: '1px solid rgba(255, 119, 51, 0.3)',
                      borderRadius: '10px',
                      padding: '14px',
                      fontSize: '16px',
                      color: '#fff',
                      outline: 'none',
                      letterSpacing: '0.3px'
                    }}
                  />
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      onClick={() => setTimeUnit('minutes')}
                      style={{
                        background: timeUnit === 'minutes' ? 'linear-gradient(135deg, #FF7733 0%, #FF8C4D 100%)' : 'rgba(255, 119, 51, 0.2)',
                        border: '1px solid rgba(255, 119, 51, 0.3)',
                        borderRadius: '8px',
                        padding: '14px 20px',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#fff',
                        cursor: 'pointer',
                        boxShadow: timeUnit === 'minutes' ? '0 0 20px rgba(255, 119, 51, 0.3)' : 'none',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      Min
                    </button>
                    <button
                      onClick={() => setTimeUnit('hours')}
                      style={{
                        background: timeUnit === 'hours' ? 'linear-gradient(135deg, #FF7733 0%, #FF8C4D 100%)' : 'rgba(255, 119, 51, 0.2)',
                        border: '1px solid rgba(255, 119, 51, 0.3)',
                        borderRadius: '8px',
                        padding: '14px 20px',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#fff',
                        cursor: 'pointer',
                        boxShadow: timeUnit === 'hours' ? '0 0 20px rgba(255, 119, 51, 0.3)' : 'none',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      Hrs
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  marginBottom: '8px',
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}>
                  Post to Groups
                </label>
                {allGroups.map((group) => (
                  <button
                    key={group}
                    onClick={() => {
                      if (selectedGroups.includes(group)) {
                        setSelectedGroups(selectedGroups.filter(g => g !== group));
                      } else {
                        setSelectedGroups([...selectedGroups, group]);
                      }
                    }}
                    style={{
                      width: '100%',
                      background: selectedGroups.includes(group)
                        ? 'rgba(255, 119, 51, 0.3)'
                        : 'rgba(42, 42, 42, 0.6)',
                      border: selectedGroups.includes(group)
                        ? '2px solid #FF7733'
                        : '1px solid rgba(255, 119, 51, 0.3)',
                      borderRadius: '10px',
                      padding: '14px',
                      marginBottom: '8px',
                      cursor: 'pointer',
                      color: '#fff',
                      fontSize: '16px',
                      fontWeight: '500',
                      textAlign: 'left',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      letterSpacing: '0.2px'
                    }}
                  >
                    {group}
                    {selectedGroups.includes(group) && <span>✓</span>}
                  </button>
                ))}
              </div>

              <button
                onClick={handleCreate}
                disabled={
                  !title ||
                  (betType === 'overunder' && !line) ||
                  (betType === 'multiplechoice' && (mcOptions.filter(opt => opt.trim() !== '').length < 3 || mcOptions.filter(opt => opt.trim() !== '').length > 6))
                }
                style={{
                  width: '100%',
                  background: (
                    !title ||
                    (betType === 'overunder' && !line) ||
                    (betType === 'multiplechoice' && (mcOptions.filter(opt => opt.trim() !== '').length < 3 || mcOptions.filter(opt => opt.trim() !== '').length > 6))
                  )
                    ? 'rgba(255, 119, 51, 0.2)'
                    : '#FF7733',
                  border: '1px solid rgba(255, 119, 51, 0.5)',
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '18px',
                  fontWeight: '600',
                  color: '#fff',
                  cursor: (
                    !title ||
                    (betType === 'overunder' && !line) ||
                    (betType === 'multiplechoice' && (mcOptions.filter(opt => opt.trim() !== '').length < 3 || mcOptions.filter(opt => opt.trim() !== '').length > 6))
                  ) ? 'not-allowed' : 'pointer',
                  boxShadow: '0 0 30px rgba(255, 119, 51, 0.4)',
                  letterSpacing: '0.5px'
                }}
              >
                Create Bet
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function HomePageView({ groups, archivedGroups, onGroupClick, onCreateBet, currentUser, onLogout, onManageGroups }: {
  groups: GroupData[];
  archivedGroups: GroupData[];
  onGroupClick: (group: GroupData) => void;
  onCreateBet: (betData: any) => void;
  currentUser: string;
  onLogout: () => void;
  onManageGroups: () => void;
}) {
  const [showCreateBet, setShowCreateBet] = useState(false);
  const [showArchivedGroups, setShowArchivedGroups] = useState(false);

  return (
    <div style={{
      background: '#1a1a1a',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
      minHeight: '100vh',
      padding: '20px'
    }}>
      <div style={{
        maxWidth: '600px',
        margin: '0 auto',
        marginBottom: '32px',
        paddingTop: '20px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '8px'
        }}>
          <div style={{ flex: 1 }}>
            <div style={{
              fontSize: '40px',
              fontWeight: '700',
              color: '#fff',
              marginBottom: '8px',
              letterSpacing: '-1px'
            }}>
              SideBet
            </div>
            <div style={{
              fontSize: '16px',
              color: 'rgba(255, 255, 255, 0.6)',
              letterSpacing: '0.3px',
              marginBottom: '8px'
            }}>
              Welcome back, {currentUser}!
            </div>
            <div style={{
              display: 'inline-block',
              background: 'linear-gradient(135deg, rgba(255, 119, 51, 0.3), rgba(255, 140, 77, 0.3))',
              border: '1px solid rgba(255, 119, 51, 0.5)',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#FF7733'
            }}>
              {groups.length > 0 && groups[0].leaderboard.find(u => u.name === currentUser)?.credits || 1000} credits
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={onManageGroups}
              style={{
                background: 'rgba(255, 119, 51, 0.2)',
                border: '1px solid rgba(255, 119, 51, 0.4)',
                borderRadius: '10px',
                padding: '10px 16px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#FF7733',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              Manage Groups
            </button>
            <button
              onClick={onLogout}
              style={{
                background: 'rgba(239, 68, 68, 0.2)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                borderRadius: '10px',
                padding: '10px 16px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#EF4444',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div style={{
        maxWidth: '600px',
        margin: '0 auto'
      }}>
        {(() => {
          const allActiveBets: Array<{ bet: BetData; groupName: string; groupId: string }> = [];
          groups.forEach(group => {
            const activeBets = (group.bets || []).filter(b => !b.settled && b.participants.some(p => p.name === currentUser));
            activeBets.forEach(bet => {
              allActiveBets.push({ bet, groupName: group.name, groupId: group.id });
            });
          });

          if (allActiveBets.length > 0) {
            return (
              <div style={{ marginBottom: '32px' }}>
                <div style={{
                  fontSize: '20px',
                  fontWeight: '600',
                  color: '#fff',
                  marginBottom: '16px',
                  letterSpacing: '0.2px'
                }}>
                  Active Bets
                </div>
                {allActiveBets.map(({ bet, groupName, groupId }) => {
                  const now = new Date().getTime();
                  const timeUntilDeadline = bet.deadline - now;
                  const isUrgent = timeUntilDeadline < 60 * 60 * 1000 && timeUntilDeadline > 0;
                  const userParticipation = bet.participants.find(p => p.name === currentUser);

                  return (
                    <div
                      key={bet.id}
                      onClick={() => onGroupClick(groups.find(g => g.id === groupId)!)}
                      style={{
                        background: 'rgba(42, 42, 42, 0.6)',
                        backdropFilter: 'blur(20px)',
                        border: isUrgent
                          ? '1px solid rgba(251, 191, 36, 0.5)'
                          : '1px solid rgba(16, 185, 129, 0.4)',
                        borderRadius: '12px',
                        padding: '16px',
                        marginBottom: '12px',
                        cursor: 'pointer',
                        boxShadow: isUrgent
                          ? '0 4px 20px rgba(251, 191, 36, 0.2)'
                          : '0 4px 20px rgba(16, 185, 129, 0.15)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{
                            fontSize: '16px',
                            fontWeight: '600',
                            color: '#fff',
                            marginBottom: '4px'
                          }}>
                            {bet.title}
                          </div>
                          <div style={{
                            fontSize: '12px',
                            color: 'rgba(255, 255, 255, 0.5)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}>
                            <Users size={12} />
                            {groupName}
                          </div>
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: isUrgent ? '#FBB91B' : 'rgba(255, 255, 255, 0.6)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontWeight: '600'
                        }}>
                          <Clock size={12} />
                          <CountdownTimer deadline={bet.deadline} />
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <div style={{
                          fontSize: '13px',
                          color: 'rgba(255, 255, 255, 0.7)',
                          background: 'rgba(255, 119, 51, 0.15)',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: '1px solid rgba(255, 119, 51, 0.3)'
                        }}>
                          Your bet: <span style={{ color: '#FF7733', fontWeight: '600' }}>
                            {userParticipation?.choice === 'yes' || userParticipation?.choice === 'no'
                              ? userParticipation.choice.toUpperCase()
                              : userParticipation?.value || userParticipation?.choice}
                          </span>
                        </div>
                        <div style={{
                          fontSize: '13px',
                          color: '#EF4444',
                          fontWeight: '600'
                        }}>
                          {bet.wager} credits
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          }
          return null;
        })()}

        <button
          onClick={() => setShowCreateBet(true)}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #FF7733 0%, #FF8C4D 100%)',
            border: '1px solid rgba(255, 119, 51, 0.5)',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '32px',
            cursor: 'pointer',
            boxShadow: '0 0 40px rgba(255, 119, 51, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            fontSize: '18px',
            fontWeight: '600',
            color: '#fff',
            letterSpacing: '0.5px'
          }}
        >
          <Plus size={24} />
          Create New Bet
        </button>

        <div style={{ marginBottom: '32px' }}>
          <div style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#fff',
            marginBottom: '16px',
            letterSpacing: '0.2px'
          }}>
            Your Groups
          </div>

          {groups.map((group) => {
            const userStats = group.leaderboard.find(u => u.name === currentUser);
            return (
              <div
                key={group.id}
                onClick={() => onGroupClick(group)}
                style={{
                  background: 'rgba(42, 42, 42, 0.6)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 119, 51, 0.3)',
                  borderRadius: '16px',
                  padding: '24px',
                  marginBottom: '16px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3), 0 0 20px rgba(255, 119, 51, 0.1)'
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '20px'
                }}>
                  <div>
                    <div style={{
                      fontSize: '24px',
                      fontWeight: '600',
                      color: '#fff',
                      marginBottom: '6px',
                      letterSpacing: '-0.5px'
                    }}>
                      {group.name}
                    </div>
                    <div style={{
                      fontSize: '14px',
                      color: 'rgba(255, 255, 255, 0.6)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      letterSpacing: '0.2px'
                    }}>
                      <Users size={14} />
                      {group.members.length} members
                    </div>
                  </div>
                  <div style={{
                    background: 'rgba(255, 119, 51, 0.2)',
                    border: '1px solid rgba(255, 119, 51, 0.3)',
                    borderRadius: '10px',
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <ChevronRight size={20} color="#FF7733" />
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '12px',
                  marginBottom: '16px'
                }}>
                  <div style={{
                    flex: 1,
                    background: 'rgba(255, 119, 51, 0.1)',
                    border: '1px solid rgba(255, 119, 51, 0.2)',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center'
                  }}>
                    <div style={{
                      fontSize: '24px',
                      fontWeight: '700',
                      color: '#fff',
                      letterSpacing: '-0.5px'
                    }}>
                      {group.activeBets}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: 'rgba(255, 255, 255, 0.5)',
                      marginTop: '4px',
                      letterSpacing: '0.3px'
                    }}>
                      Active Bets
                    </div>
                  </div>
                  <div style={{
                    flex: 1,
                    background: 'rgba(255, 119, 51, 0.1)',
                    border: '1px solid rgba(255, 119, 51, 0.2)',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center'
                  }}>
                    <div style={{
                      fontSize: '24px',
                      fontWeight: '700',
                      color: '#FF7733',
                      letterSpacing: '-0.5px'
                    }}>
                      {userStats ? userStats.credits : 1000}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: 'rgba(255, 255, 255, 0.5)',
                      marginTop: '4px',
                      letterSpacing: '0.3px'
                    }}>
                      Your Credits
                    </div>
                  </div>
                </div>

                <div style={{
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.7)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  letterSpacing: '0.2px'
                }}>
                  <TrendingUp size={14} />
                  {group.recentActivity}
                </div>
              </div>
            );
          })}
        </div>

        {archivedGroups.length > 0 && (
          <div style={{ marginTop: '32px' }}>
            <button
              onClick={() => setShowArchivedGroups(!showArchivedGroups)}
              style={{
                width: '100%',
                background: 'rgba(255, 119, 51, 0.1)',
                border: '1px solid rgba(255, 119, 51, 0.3)',
                borderRadius: '12px',
                padding: '16px',
                color: '#FF7733',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: showArchivedGroups ? '16px' : '0'
              }}
            >
              <span>Archived Groups ({archivedGroups.length})</span>
              {showArchivedGroups ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>

            {showArchivedGroups && archivedGroups.map((group) => (
              <div
                key={group.id}
                style={{
                  background: 'rgba(42, 42, 42, 0.4)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 119, 51, 0.2)',
                  borderRadius: '12px',
                  padding: '16px',
                  marginBottom: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    color: 'rgba(255, 255, 255, 0.7)',
                    marginBottom: '4px'
                  }}>
                    {group.name}
                  </div>
                  <div style={{
                    fontSize: '13px',
                    color: 'rgba(255, 255, 255, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <Users size={12} />
                    {group.members.length} members • Archived {new Date(group.archivedAt!).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CreateBetModal
        isOpen={showCreateBet}
        onClose={() => setShowCreateBet(false)}
        currentGroup={groups[0]?.name || 'Degenerate Gamblers'}
        onCreateBet={onCreateBet}
        currentUser={currentUser}
      />
    </div>
  );
}

function GroupPageView({ group, onBack, onCreateBet, onPlaceBet, onSettleBet, onDeleteBet, currentUser, betFilter, setBetFilter, searchQuery, setSearchQuery, placingBet, confirmBet, setConfirmBet }: {
  group: GroupData;
  onBack: () => void;
  onCreateBet: (betData: any) => void;
  onPlaceBet: (betId: string, choice: string, value?: string) => void;
  onSettleBet: (betId: string, answer: string) => void;
  onDeleteBet: (betId: string) => void;
  currentUser: string;
  betFilter: 'all' | 'active' | 'won' | 'lost';
  setBetFilter: (filter: 'all' | 'active' | 'won' | 'lost') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  placingBet: string | null;
  confirmBet: { betId: string; choice: string; value?: string } | null;
  setConfirmBet: (bet: { betId: string; choice: string; value?: string } | null) => void;
}) {
  const [showCreateBet, setShowCreateBet] = useState(false);
  const [showAllLeaderboard, setShowAllLeaderboard] = useState(false);

  const allBets = group.bets || [];
  const activeBets = allBets.filter(b => !b.settled);
  const closedBets = allBets.filter(b => b.settled);
  const wonBets = closedBets.filter(b => b.winners?.includes(currentUser));
  const lostBets = closedBets.filter(b => !b.winners?.includes(currentUser) && b.participants.some(p => p.name === currentUser));

  const getFilteredBets = () => {
    let bets = allBets;
    if (betFilter === 'active') bets = activeBets;
    if (betFilter === 'won') bets = wonBets;
    if (betFilter === 'lost') bets = lostBets;

    if (searchQuery) {
      bets = bets.filter(b =>
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return bets;
  };

  const filteredBets = getFilteredBets();
  const displayActiveBets = filteredBets.filter(b => !b.settled);
  const displayClosedBets = filteredBets.filter(b => b.settled);

  const handleConfirmBet = (betId: string, choice: string, value?: string) => {
    const bet = allBets.find(b => b.id === betId);
    if (!bet) return;

    setConfirmBet({ betId, choice, value });
  };

  const sortedLeaderboard = [...(group.leaderboard || [])].sort((a, b) => b.credits - a.credits);

  return (
    <div style={{
      background: '#1a1a1a',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
      minHeight: '100vh',
      paddingBottom: '80px'
    }}>
      <div style={{
        padding: '20px',
        background: 'rgba(42, 42, 42, 0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 119, 51, 0.2)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
      }}>
        <button
          onClick={onBack}
          style={{
            background: 'rgba(255, 119, 51, 0.2)',
            border: '1px solid rgba(255, 119, 51, 0.3)',
            borderRadius: '10px',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <ArrowLeft size={20} color="#fff" />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: '24px',
            fontWeight: '600',
            color: '#fff',
            marginBottom: '4px',
            letterSpacing: '-0.5px'
          }}>
            {group.name}
          </div>
          <div style={{
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.6)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            letterSpacing: '0.2px'
          }}>
            <Users size={16} />
            <span>{group.members.length} members</span>
          </div>
        </div>
        <div style={{
          background: 'linear-gradient(135deg, rgba(255, 119, 51, 0.3), rgba(255, 140, 77, 0.3))',
          border: '1px solid rgba(255, 119, 51, 0.5)',
          borderRadius: '12px',
          padding: '12px 16px',
          textAlign: 'center',
          boxShadow: '0 0 20px rgba(255, 119, 51, 0.2)'
        }}>
          <div style={{
            fontSize: '11px',
            color: 'rgba(255, 255, 255, 0.6)',
            marginBottom: '4px',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            fontWeight: '600'
          }}>
            Your Credits
          </div>
          <div style={{
            fontSize: '20px',
            fontWeight: '700',
            color: '#FF7733',
            letterSpacing: '-0.5px'
          }}>
            {sortedLeaderboard.find(u => u.name === currentUser)?.credits || 1000}
          </div>
        </div>
      </div>

      <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>

        <div style={{ marginBottom: '24px' }}>
          <div style={{
            background: 'rgba(42, 42, 42, 0.6)',
            border: '1px solid rgba(255, 119, 51, 0.3)',
            borderRadius: '12px',
            padding: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px'
          }}>
            <Search size={20} color="rgba(255, 255, 255, 0.5)" />
            <input
              type="text"
              placeholder="Search bets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#fff',
                fontSize: '15px',
                padding: '4px'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {(['all', 'active', 'won', 'lost'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setBetFilter(filter)}
                style={{
                  background: betFilter === filter ? 'linear-gradient(135deg, #FF7733 0%, #FF8C4D 100%)' : 'rgba(255, 119, 51, 0.2)',
                  border: '1px solid rgba(255, 119, 51, 0.3)',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#fff',
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  boxShadow: betFilter === filter ? '0 0 20px rgba(255, 119, 51, 0.3)' : 'none'
                }}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {betFilter === 'all' && (
          <div style={{ marginBottom: '40px' }}>
            <div style={{
              fontSize: '22px',
              fontWeight: '600',
              color: '#fff',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              letterSpacing: '0.2px'
            }}>
              <Trophy size={24} />
              Leaderboard
            </div>

            <div style={{
              background: 'rgba(42, 42, 42, 0.6)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 119, 51, 0.3)',
              borderRadius: '16px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 20px rgba(255, 119, 51, 0.1)',
              overflow: 'hidden'
            }}>
              {sortedLeaderboard.slice(0, showAllLeaderboard ? undefined : 3).map((user, index) => (
              <div
                key={user.name}
                style={{
                  padding: '16px 20px',
                  borderBottom: index < sortedLeaderboard.length - 1 ? '1px solid rgba(255, 119, 51, 0.2)' : 'none',
                  background: user.name === currentUser ? 'rgba(255, 119, 51, 0.1)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px'
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: index === 0 ? 'linear-gradient(135deg, #F59E0B, #D97706)' :
                             index === 1 ? 'linear-gradient(135deg, #9CA3AF, #6B7280)' :
                             index === 2 ? 'linear-gradient(135deg, #CD7F32, #8B4513)' :
                             'rgba(255, 119, 51, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: '700',
                  color: '#fff',
                  flexShrink: 0
                }}>
                  {index + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#fff',
                    marginBottom: '4px',
                    letterSpacing: '0.2px'
                  }}>
                    {user.name}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: 'rgba(255, 255, 255, 0.6)',
                    letterSpacing: '0.2px'
                  }}>
                    {user.winStreak > 0 && `🔥 ${user.winStreak} win streak`}
                    {user.loseStreak > 0 && `❄️ ${user.loseStreak} loss streak`}
                    {user.winStreak === 0 && user.loseStreak === 0 && '—'}
                  </div>
                </div>
                <div style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#FF7733',
                  letterSpacing: '-0.5px'
                }}>
                  {user.credits}
                </div>
              </div>
              ))}
              {sortedLeaderboard.length > 3 && (
                <button
                  onClick={() => setShowAllLeaderboard(!showAllLeaderboard)}
                  style={{
                    width: '100%',
                    padding: '16px',
                    background: 'rgba(255, 119, 51, 0.1)',
                    border: 'none',
                    borderTop: '1px solid rgba(255, 119, 51, 0.2)',
                    color: '#FF7733',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  {showAllLeaderboard ? (
                    <>
                      <ChevronUp size={16} />
                      Show Less
                    </>
                  ) : (
                    <>
                      <ChevronDown size={16} />
                      Show {sortedLeaderboard.length - 3} More
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        <div style={{ marginBottom: '40px' }}>
          <div style={{
            fontSize: '22px',
            fontWeight: '600',
            color: '#fff',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            letterSpacing: '0.2px'
          }}>
            <Clock size={24} />
            {betFilter === 'all' ? `Active Bets (${displayActiveBets.length})` : `Filtered Bets (${filteredBets.length})`}
          </div>

          {displayActiveBets.length === 0 && betFilter === 'all' ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: '16px'
            }}>
              No active bets yet. Create one to get started!
            </div>
          ) : displayActiveBets.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: '16px'
            }}>
              No bets match your filter
            </div>
          ) : (
            displayActiveBets.map(bet => (
              <BetCard
                key={bet.id}
                bet={bet}
                isActive={true}
                onPlaceBet={onPlaceBet}
                onSettleBet={onSettleBet}
                onDeleteBet={onDeleteBet}
                currentUser={currentUser}
                placingBet={placingBet}
                onConfirmBet={handleConfirmBet}
              />
            ))
          )}
        </div>

        {displayClosedBets.length > 0 && (() => {
          const [showAllClosed, setShowAllClosed] = useState(false);
          const recentClosed = displayClosedBets.slice(0, 3);
          const olderClosed = displayClosedBets.slice(3);

          return (
            <div style={{ marginBottom: '40px' }}>
              <div style={{
                fontSize: '22px',
                fontWeight: '600',
                color: '#fff',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                letterSpacing: '0.2px'
              }}>
                <TrendingUp size={24} />
                Recently Closed ({displayClosedBets.length})
              </div>

              {recentClosed.map(bet => {
                const userWon = bet.winners && bet.winners.includes(currentUser);
                const userLost = bet.settled && !userWon && bet.participants.some(p => p.name === currentUser);
                const userParticipation = bet.participants.find(p => p.name === currentUser);

                return (
                  <div
                    key={bet.id}
                    style={{
                      background: 'rgba(42, 42, 42, 0.6)',
                      backdropFilter: 'blur(20px)',
                      border: userWon
                        ? '1px solid rgba(16, 185, 129, 0.4)'
                        : userLost
                        ? '1px solid rgba(239, 68, 68, 0.4)'
                        : '1px solid rgba(255, 119, 51, 0.3)',
                      borderRadius: '12px',
                      padding: '16px',
                      marginBottom: '12px',
                      boxShadow: userWon
                        ? '0 4px 20px rgba(16, 185, 129, 0.2)'
                        : userLost
                        ? '0 4px 20px rgba(239, 68, 68, 0.2)'
                        : '0 4px 20px rgba(0, 0, 0, 0.3)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{
                          fontSize: '16px',
                          fontWeight: '600',
                          color: '#fff',
                          marginBottom: '4px'
                        }}>
                          {bet.title}
                        </div>
                        <div style={{
                          fontSize: '13px',
                          color: 'rgba(255, 255, 255, 0.6)',
                          marginBottom: '8px'
                        }}>
                          {bet.description}
                        </div>
                      </div>
                      {userWon && (
                        <div style={{
                          background: 'rgba(16, 185, 129, 0.2)',
                          border: '1px solid rgba(16, 185, 129, 0.4)',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          fontSize: '12px',
                          fontWeight: '600',
                          color: '#10B981',
                          marginLeft: '12px'
                        }}>
                          WON
                        </div>
                      )}
                      {userLost && (
                        <div style={{
                          background: 'rgba(239, 68, 68, 0.2)',
                          border: '1px solid rgba(239, 68, 68, 0.4)',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          fontSize: '12px',
                          fontWeight: '600',
                          color: '#EF4444',
                          marginLeft: '12px'
                        }}>
                          LOST
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      {userParticipation && (
                        <div style={{
                          fontSize: '12px',
                          color: 'rgba(255, 255, 255, 0.7)',
                          background: 'rgba(255, 119, 51, 0.15)',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: '1px solid rgba(255, 119, 51, 0.3)'
                        }}>
                          Your bet: <span style={{ color: '#FF7733', fontWeight: '600' }}>
                            {userParticipation.choice === 'yes' || userParticipation.choice === 'no'
                              ? userParticipation.choice.toUpperCase()
                              : userParticipation.value || userParticipation.choice}
                          </span>
                        </div>
                      )}
                      <div style={{
                        fontSize: '12px',
                        color: 'rgba(255, 255, 255, 0.6)'
                      }}>
                        Answer: <span style={{ color: '#fff', fontWeight: '600' }}>{bet.correctAnswer}</span>
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: 'rgba(255, 255, 255, 0.5)'
                      }}>
                        {bet.participants.length} participants
                      </div>
                    </div>
                  </div>
                );
              })}

              {olderClosed.length > 0 && (
                <div style={{ marginTop: '12px' }}>
                  <button
                    onClick={() => setShowAllClosed(!showAllClosed)}
                    style={{
                      width: '100%',
                      background: 'rgba(255, 119, 51, 0.1)',
                      border: '1px solid rgba(255, 119, 51, 0.3)',
                      borderRadius: '10px',
                      padding: '12px',
                      color: '#FF7733',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      marginBottom: showAllClosed ? '12px' : '0'
                    }}
                  >
                    {showAllClosed ? 'Hide' : `Show ${olderClosed.length} More`}
                    {showAllClosed ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  {showAllClosed && olderClosed.map(bet => {
                    const userWon = bet.winners && bet.winners.includes(currentUser);
                    const userLost = bet.settled && !userWon && bet.participants.some(p => p.name === currentUser);

                    return (
                      <div
                        key={bet.id}
                        style={{
                          background: 'rgba(42, 42, 42, 0.4)',
                          border: '1px solid rgba(255, 119, 51, 0.2)',
                          borderRadius: '8px',
                          padding: '12px 16px',
                          marginBottom: '8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{
                            fontSize: '14px',
                            fontWeight: '600',
                            color: '#fff',
                            marginBottom: '2px'
                          }}>
                            {bet.title}
                          </div>
                          <div style={{
                            fontSize: '12px',
                            color: 'rgba(255, 255, 255, 0.5)'
                          }}>
                            Answer: {bet.correctAnswer} • {bet.participants.length} participants
                          </div>
                        </div>
                        {userWon && (
                          <div style={{
                            fontSize: '12px',
                            fontWeight: '600',
                            color: '#10B981',
                            marginLeft: '12px'
                          }}>
                            WON
                          </div>
                        )}
                        {userLost && (
                          <div style={{
                            fontSize: '12px',
                            fontWeight: '600',
                            color: '#EF4444',
                            marginLeft: '12px'
                          }}>
                            LOST
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      <button
        onClick={() => setShowCreateBet(true)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          border: '1px solid rgba(255, 119, 51, 0.5)',
          background: 'linear-gradient(135deg, #FF7733 0%, #FF8C4D 100%)',
          color: '#fff',
          fontSize: '32px',
          fontWeight: '700',
          cursor: 'pointer',
          boxShadow: '0 8px 32px rgba(255, 119, 51, 0.5), 0 0 40px rgba(255, 119, 51, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Plus size={28} />
      </button>

      {confirmBet && (() => {
        const bet = allBets.find(b => b.id === confirmBet.betId);
        if (!bet) return null;
        const totalPlayers = (bet.participants?.length || 0) + 1;
        const potentialWinnings = totalPlayers * bet.wager;
        return (
          <ConfirmationModal
            isOpen={true}
            title="Confirm Your Bet"
            message={`Are you sure you want to bet on "${bet.title}"?`}
            wager={bet.wager}
            potentialWinnings={potentialWinnings}
            onConfirm={() => {
              onPlaceBet(confirmBet.betId, confirmBet.choice, confirmBet.value);
              setConfirmBet(null);
            }}
            onCancel={() => setConfirmBet(null)}
          />
        );
      })()}

      <CreateBetModal
        isOpen={showCreateBet}
        onClose={() => setShowCreateBet(false)}
        currentGroup={group.name}
        onCreateBet={onCreateBet}
        currentUser={currentUser}
      />
    </div>
  );
}

export default function SideBetApp() {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [currentView, setCurrentView] = useState('home');
  const [selectedGroup, setSelectedGroup] = useState<GroupData | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [groups, setGroups] = useState<GroupData[]>([]);
  const [archivedGroups, setArchivedGroups] = useState<GroupData[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastProps[]>([]);
  const [creditAnimation, setCreditAnimation] = useState<{ amount: number } | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [betFilter, setBetFilter] = useState<'all' | 'active' | 'won' | 'lost'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [placingBet, setPlacingBet] = useState<string | null>(null);
  const [confirmBet, setConfirmBet] = useState<{ betId: string; choice: string; value?: string } | null>(null);
  const [showGroupManagement, setShowGroupManagement] = useState(false);
  const subscriptionRef = useRef<any>(null);

  useEffect(() => {
    loadData();
    const hasSeenOnboarding = localStorage.getItem('sidebet_onboarding');
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
      localStorage.setItem('sidebet_onboarding', 'true');
    }
  }, []);

  useEffect(() => {
    if (!currentUser || !selectedGroup) return;

    const channel = supabase
      .channel(`group-${selectedGroup.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bets',
          filter: `group_id=eq.${selectedGroup.id}`
        },
        () => {
          loadData();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bet_participants'
        },
        () => {
          loadData();
        }
      )
      .subscribe();

    subscriptionRef.current = channel;

    return () => {
      if (subscriptionRef.current) {
        supabase.removeChannel(subscriptionRef.current);
      }
    };
  }, [currentUser, selectedGroup]);

  const addToast = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    const id = Math.random().toString(36).substring(7);
    setToasts(prev => [...prev, { id, type, message, onClose: removeToast }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const loadData = async () => {
    try {
      const { data: groupsData } = await supabase
        .from('groups')
        .select('*')
        .is('archived_at', null)
        .order('name');

      if (groupsData) {
        const groupsWithData = await Promise.all(
          groupsData.map(async (g) => {
            const { data: members } = await supabase
              .from('group_members')
              .select(`
                credits,
                win_streak,
                lose_streak,
                users (name)
              `)
              .eq('group_id', g.id);

            const { data: betsData } = await supabase
              .from('bets')
              .select('*')
              .eq('group_id', g.id)
              .order('created_at', { ascending: false });

            const bets: BetData[] = await Promise.all(
              (betsData || []).map(async (bet) => {
                const { data: participants } = await supabase
                  .from('bet_participants')
                  .select(`
                    choice,
                    value,
                    is_winner,
                    users (name)
                  `)
                  .eq('bet_id', bet.id);

                const { data: creatorData } = await supabase
                  .from('users')
                  .select('name')
                  .eq('id', bet.creator_id)
                  .maybeSingle();

                const winners = (participants || [])
                  .filter(p => p.is_winner)
                  .map(p => (p.users as any)?.name || '');

                return {
                  id: bet.id,
                  type: bet.type,
                  title: bet.title,
                  description: bet.description || '',
                  wager: bet.wager,
                  line: bet.line || '',
                  deadline: new Date(bet.deadline).getTime(),
                  settled: bet.settled,
                  correctAnswer: bet.correct_answer || '',
                  creator: creatorData?.name || 'Unknown',
                  creatorId: bet.creator_id,
                  participants: (participants || []).map(p => ({
                    name: (p.users as any)?.name || '',
                    choice: p.choice,
                    value: p.value || ''
                  })),
                  winners: winners.length > 0 ? winners : undefined,
                  closedAgo: bet.settled ? 'just now' : undefined,
                  options: bet.options || []
                };
              })
            );

            const leaderboard: LeaderboardEntry[] = (members || []).map(m => ({
              name: (m.users as any)?.name || '',
              credits: m.credits,
              winStreak: m.win_streak,
              loseStreak: m.lose_streak
            }));

            const activeBets = bets.filter(b => !b.settled).length;

            return {
              id: g.id,
              name: g.name,
              members: leaderboard.map(l => l.name),
              activeBets,
              recentActivity: activeBets > 0 ? `${activeBets} active bet${activeBets !== 1 ? 's' : ''}` : 'No activity yet',
              bets,
              leaderboard,
              creatorId: g.creator_id,
              archivedAt: g.archived_at
            };
          })
        );

        setGroups(groupsWithData);
      }

      const { data: archivedGroupsData } = await supabase
        .from('groups')
        .select('*')
        .not('archived_at', 'is', null)
        .order('archived_at', { ascending: false });

      if (archivedGroupsData && currentUser) {
        const archivedGroupsWithData = await Promise.all(
          archivedGroupsData
            .filter(g => g.creator_id === currentUser.id)
            .map(async (g) => {
              const { data: members } = await supabase
                .from('group_members')
                .select(`
                  credits,
                  win_streak,
                  lose_streak,
                  users (name)
                `)
                .eq('group_id', g.id);

              const leaderboard: LeaderboardEntry[] = (members || []).map(m => ({
                name: (m.users as any)?.name || '',
                credits: m.credits,
                winStreak: m.win_streak,
                loseStreak: m.lose_streak
              }));

              return {
                id: g.id,
                name: g.name,
                members: leaderboard.map(l => l.name),
                activeBets: 0,
                recentActivity: 'Archived',
                bets: [],
                leaderboard,
                creatorId: g.creator_id,
                archivedAt: g.archived_at
              };
            })
        );

        setArchivedGroups(archivedGroupsWithData);
      } else {
        setArchivedGroups([]);
      }

      const savedUser = localStorage.getItem('sidebet_currentUser');
      if (savedUser) {
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('name', savedUser)
          .maybeSingle();

        if (userData) {
          setCurrentUser({ id: userData.id, name: userData.name });
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (username: string) => {
    try {
      let { data: user } = await supabase
        .from('users')
        .select('*')
        .eq('name', username)
        .maybeSingle();

      if (!user) {
        const { data: newUser } = await supabase
          .from('users')
          .insert([{ name: username }])
          .select()
          .single();

        user = newUser;

        if (user) {
          for (const group of groups) {
            await supabase
              .from('group_members')
              .insert([{
                group_id: group.id,
                user_id: user.id,
                credits: 1000,
                win_streak: 0,
                lose_streak: 0
              }]);
          }
        }
      }

      if (user) {
        setCurrentUser({ id: user.id, name: user.name });
        localStorage.setItem('sidebet_currentUser', user.name);
        await loadData();
        addToast('success', `Welcome back, ${user.name}!`);
      }
    } catch (error) {
      console.error('Error logging in:', error);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('sidebet_currentUser');
    setCurrentView('home');
    setSelectedGroup(null);
  };

  const handleGroupClick = (group: GroupData) => {
    setSelectedGroup(group);
    setCurrentView('group');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setSelectedGroup(null);
    loadData();
  };

  const handleCreateBet = async (betData: any) => {
    if (!currentUser) return;

    try {
      for (const groupName of betData.groups) {
        const group = groups.find(g => g.name === groupName);
        if (!group) continue;

        await supabase
          .from('bets')
          .insert([{
            group_id: group.id,
            creator_id: currentUser.id,
            type: betData.type,
            title: betData.title,
            description: betData.description,
            wager: betData.wager,
            line: betData.line,
            deadline: new Date(betData.deadline).toISOString(),
            settled: false,
            correct_answer: '',
            options: betData.options || []
          }]);
      }

      addToast('success', 'Bet created successfully!');
      await loadData();
    } catch (error) {
      console.error('Error creating bet:', error);
      addToast('error', 'Failed to create bet. Please try again.');
    }
  };

  const handlePlaceBet = async (betId: string, choice: string, value?: string) => {
    if (!currentUser) return;

    try {
      setPlacingBet(betId);

      const { data: participant } = await supabase
        .from('bet_participants')
        .select('*')
        .eq('bet_id', betId)
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (participant) {
        addToast('error', 'You have already placed a bet on this!');
        return;
      }

      const bet = selectedGroup?.bets.find(b => b.id === betId);
      if (!bet) return;

      const userStats = selectedGroup?.leaderboard.find(u => u.name === currentUser.name);
      if (!userStats || userStats.credits < bet.wager) {
        addToast('error', 'Insufficient credits to place this bet!');
        setPlacingBet(null);
        return;
      }

      await supabase
        .from('bet_participants')
        .insert([{
          bet_id: betId,
          user_id: currentUser.id,
          choice,
          value: value || '',
          is_winner: false
        }]);

      const { data: memberData } = await supabase
        .from('group_members')
        .select('credits')
        .eq('group_id', selectedGroup!.id)
        .eq('user_id', currentUser.id)
        .single();

      if (memberData) {
        await supabase
          .from('group_members')
          .update({ credits: memberData.credits - bet.wager })
          .eq('group_id', selectedGroup!.id)
          .eq('user_id', currentUser.id);
      }

      setCreditAnimation({ amount: -bet.wager });

      addToast('success', `Bet placed successfully! -${bet.wager} credits`);
      await loadData();
    } catch (error) {
      console.error('Error placing bet:', error);
      addToast('error', 'Failed to place bet. Please try again.');
    } finally {
      setPlacingBet(null);
    }
  };

  const handleSettleBet = async (betId: string, correctAnswer: string) => {
    if (!currentUser) return;

    try {
      const bet = selectedGroup?.bets.find(b => b.id === betId);
      if (!bet) return;

      const { data: participants } = await supabase
        .from('bet_participants')
        .select('*, users(name)')
        .eq('bet_id', betId);

      let winners: any[] = [];

      if (bet.type === 'yesno' || bet.type === 'overunder' || bet.type === 'multiplechoice') {
        winners = (participants || []).filter(p => p.choice === correctAnswer);
      } else if (bet.type === 'guess') {
        const target = parseFloat(correctAnswer);
        let closest = null;
        let minDiff = Infinity;

        (participants || []).forEach(p => {
          const diff = Math.abs(parseFloat(p.value) - target);
          if (diff < minDiff) {
            minDiff = diff;
            closest = p;
          }
        });

        winners = closest ? [closest] : [];
      }

      if (winners.length > 0) {
        const totalPot = (participants?.length || 0) * bet.wager;
        const winnerPayout = totalPot / winners.length;

        for (const winner of winners) {
          await supabase
            .from('bet_participants')
            .update({ is_winner: true })
            .eq('id', winner.id);

          const { data: winnerMember } = await supabase
            .from('group_members')
            .select('credits, win_streak')
            .eq('group_id', selectedGroup!.id)
            .eq('user_id', winner.user_id)
            .single();

          if (winnerMember) {
            await supabase
              .from('group_members')
              .update({
                credits: winnerMember.credits + winnerPayout,
                win_streak: winnerMember.win_streak + 1,
                lose_streak: 0
              })
              .eq('group_id', selectedGroup!.id)
              .eq('user_id', winner.user_id);
          }
        }

        const loserIds = (participants || [])
          .filter(p => !winners.find(w => w.id === p.id))
          .map(p => p.user_id);

        for (const loserId of loserIds) {
          const { data: loserMember } = await supabase
            .from('group_members')
            .select('lose_streak')
            .eq('group_id', selectedGroup!.id)
            .eq('user_id', loserId)
            .single();

          if (loserMember) {
            await supabase
              .from('group_members')
              .update({
                win_streak: 0,
                lose_streak: loserMember.lose_streak + 1
              })
              .eq('group_id', selectedGroup!.id)
              .eq('user_id', loserId);
          }
        }

        const userIsWinner = winners.some((w: any) => w.user_id === currentUser.id);
        if (userIsWinner) {
          const userWinAmount = winnerPayout;
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 3000);
          setCreditAnimation({ amount: Math.floor(userWinAmount) });
          addToast('success', `You won ${Math.floor(userWinAmount)} credits!`);
        } else if ((participants || []).some(p => p.user_id === currentUser.id)) {
          addToast('info', 'Better luck next time!');
        }
      }

      await supabase
        .from('bets')
        .update({
          settled: true,
          correct_answer: correctAnswer
        })
        .eq('id', betId);

      addToast('success', 'Bet settled successfully!');
      await loadData();
    } catch (error) {
      console.error('Error settling bet:', error);
      addToast('error', 'Failed to settle bet. Please try again.');
    }
  };

  const handleDeleteBet = async (betId: string) => {
    if (!currentUser) return;

    try {
      const bet = selectedGroup?.bets.find(b => b.id === betId);
      if (!bet) return;

      const { data: participants } = await supabase
        .from('bet_participants')
        .select('user_id')
        .eq('bet_id', betId);

      for (const participant of participants || []) {
        const { data: memberData } = await supabase
          .from('group_members')
          .select('credits')
          .eq('group_id', selectedGroup!.id)
          .eq('user_id', participant.user_id)
          .single();

        if (memberData) {
          await supabase
            .from('group_members')
            .update({ credits: memberData.credits + bet.wager })
            .eq('group_id', selectedGroup!.id)
            .eq('user_id', participant.user_id);
        }
      }

      await supabase
        .from('bets')
        .delete()
        .eq('id', betId);

      addToast('success', 'Bet deleted and credits refunded');
      await loadData();
    } catch (error) {
      console.error('Error deleting bet:', error);
      addToast('error', 'Failed to delete bet. Please try again.');
    }
  };

  const handleCreateGroup = async (groupName: string) => {
    if (!currentUser) return;

    try {
      const { data: newGroup } = await supabase
        .from('groups')
        .insert([{
          name: groupName,
          creator_id: currentUser.id
        }])
        .select()
        .single();

      if (newGroup) {
        await supabase
          .from('group_members')
          .insert([{
            group_id: newGroup.id,
            user_id: currentUser.id,
            credits: 1000,
            win_streak: 0,
            lose_streak: 0
          }]);

        addToast('success', `Group "${groupName}" created successfully!`);
        await loadData();
      }
    } catch (error) {
      console.error('Error creating group:', error);
      addToast('error', 'Failed to create group. Please try again.');
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (!currentUser) return;

    try {
      await supabase
        .from('groups')
        .update({ archived_at: new Date().toISOString() })
        .eq('id', groupId)
        .eq('creator_id', currentUser.id);

      if (selectedGroup?.id === groupId) {
        setSelectedGroup(null);
      }

      addToast('success', 'Group archived successfully');
      await loadData();
      setShowGroupManagement(false);
    } catch (error) {
      console.error('Error archiving group:', error);
      addToast('error', 'Failed to archive group. Please try again.');
    }
  };

  const handleLeaveGroup = async (groupId: string) => {
    if (!currentUser) return;

    try {
      await supabase
        .from('group_members')
        .delete()
        .eq('group_id', groupId)
        .eq('user_id', currentUser.id);

      if (selectedGroup?.id === groupId) {
        setSelectedGroup(null);
      }

      addToast('success', 'Left group successfully');
      await loadData();
      setShowGroupManagement(false);
    } catch (error) {
      console.error('Error leaving group:', error);
      addToast('error', 'Failed to leave group. Please try again.');
    }
  };

  if (loading) {
    return (
      <div style={{
        background: '#1a1a1a',
        minHeight: '100vh',
        padding: '20px'
      }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', paddingTop: '40px' }}>
          <div style={{
            fontSize: '40px',
            fontWeight: '700',
            color: '#fff',
            marginBottom: '32px',
            textAlign: 'center'
          }}>
            SideBet
          </div>
          <BetCardSkeleton />
          <BetCardSkeleton />
          <LeaderboardSkeleton />
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  if (currentView === 'group' && selectedGroup) {
    const updatedGroup = groups.find(g => g.id === selectedGroup.id) || selectedGroup;
    return (
      <>
        {showConfetti && <Confetti />}
        {creditAnimation && (
          <CreditAnimation
            amount={creditAnimation.amount}
            onComplete={() => setCreditAnimation(null)}
          />
        )}
        <ToastContainer toasts={toasts} onClose={removeToast} />
        <OnboardingModal
          isOpen={showOnboarding}
          onClose={() => setShowOnboarding(false)}
        />
        <GroupPageView
          group={updatedGroup}
          onBack={handleBackToHome}
          onCreateBet={handleCreateBet}
          onPlaceBet={handlePlaceBet}
          onSettleBet={handleSettleBet}
          onDeleteBet={handleDeleteBet}
          currentUser={currentUser.name}
          betFilter={betFilter}
          setBetFilter={setBetFilter}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          placingBet={placingBet}
          confirmBet={confirmBet}
          setConfirmBet={setConfirmBet}
        />
      </>
    );
  }

  return (
    <>
      {showConfetti && <Confetti />}
      {creditAnimation && (
        <CreditAnimation
          amount={creditAnimation.amount}
          onComplete={() => setCreditAnimation(null)}
        />
      )}
      <ToastContainer toasts={toasts} onClose={removeToast} />
      <OnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
      />
      <GroupManagementModal
        isOpen={showGroupManagement}
        onClose={() => setShowGroupManagement(false)}
        onCreate={handleCreateGroup}
        onDelete={handleDeleteGroup}
        onLeave={handleLeaveGroup}
        currentUserId={currentUser.id}
        groups={groups}
      />
      <HomePageView
        groups={groups}
        archivedGroups={archivedGroups}
        onGroupClick={handleGroupClick}
        onCreateBet={handleCreateBet}
        currentUser={currentUser.name}
        onLogout={handleLogout}
        onManageGroups={() => setShowGroupManagement(true)}
      />
    </>
  );
}
