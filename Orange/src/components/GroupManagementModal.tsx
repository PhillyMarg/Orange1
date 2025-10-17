import { useState } from 'react';
import { X, Trash2, LogOut, Plus } from 'lucide-react';

interface GroupData {
  id: string;
  name: string;
  members: string[];
  activeBets: number;
  recentActivity: string;
  bets: any[];
  leaderboard: any[];
  creatorId?: string;
  archivedAt?: string | null;
}

export function GroupManagementModal({
  isOpen,
  onClose,
  onCreate,
  onDelete,
  onLeave,
  currentUserId,
  groups
}: {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
  onDelete: (groupId: string) => void;
  onLeave: (groupId: string) => void;
  currentUserId: string;
  groups: GroupData[];
}) {
  const [newGroupName, setNewGroupName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  if (!isOpen) return null;

  const handleCreate = () => {
    if (newGroupName.trim()) {
      onCreate(newGroupName.trim());
      setNewGroupName('');
      setShowCreateForm(false);
    }
  };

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
        maxWidth: '600px',
        width: '100%',
        maxHeight: '80vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        boxShadow: '0 20px 60px rgba(255, 119, 51, 0.3)'
      }}>
        <div style={{
          padding: '24px',
          borderBottom: '1px solid rgba(255, 119, 51, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{
            fontSize: '24px',
            fontWeight: '700',
            color: '#fff'
          }}>
            Manage Groups
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.6)',
              cursor: 'pointer',
              padding: '8px'
            }}
          >
            <X size={24} />
          </button>
        </div>

        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px'
        }}>
          {!showCreateForm && (
            <button
              onClick={() => setShowCreateForm(true)}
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
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 0 30px rgba(255, 119, 51, 0.4)'
              }}
            >
              <Plus size={20} />
              Create New Group
            </button>
          )}

          {showCreateForm && (
            <div style={{
              background: 'rgba(42, 42, 42, 0.6)',
              border: '1px solid rgba(255, 119, 51, 0.3)',
              borderRadius: '12px',
              padding: '20px',
              marginBottom: '24px'
            }}>
              <div style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#fff',
                marginBottom: '12px'
              }}>
                New Group Name
              </div>
              <input
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Enter group name..."
                onKeyPress={(e) => e.key === 'Enter' && handleCreate()}
                style={{
                  width: '100%',
                  background: 'rgba(42, 42, 42, 0.6)',
                  border: '1px solid rgba(255, 119, 51, 0.3)',
                  borderRadius: '10px',
                  padding: '14px',
                  fontSize: '16px',
                  color: '#fff',
                  outline: 'none',
                  marginBottom: '12px'
                }}
              />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => {
                    setShowCreateForm(false);
                    setNewGroupName('');
                  }}
                  style={{
                    flex: 1,
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '10px',
                    padding: '12px',
                    color: '#fff',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!newGroupName.trim()}
                  style={{
                    flex: 1,
                    background: newGroupName.trim() ? 'linear-gradient(135deg, #FF7733 0%, #FF8C4D 100%)' : 'rgba(255, 119, 51, 0.2)',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '12px',
                    color: '#fff',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: newGroupName.trim() ? 'pointer' : 'not-allowed',
                    boxShadow: newGroupName.trim() ? '0 0 20px rgba(255, 119, 51, 0.4)' : 'none'
                  }}
                >
                  Create
                </button>
              </div>
            </div>
          )}

          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: 'rgba(255, 255, 255, 0.6)',
            marginBottom: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Your Groups ({groups.length})
          </div>

          {groups.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: '14px'
            }}>
              No groups yet. Create one to get started!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {groups.map((group) => {
                const isCreator = group.creatorId === currentUserId;
                return (
                  <div
                    key={group.id}
                    style={{
                      background: 'rgba(42, 42, 42, 0.6)',
                      border: '1px solid rgba(255, 119, 51, 0.3)',
                      borderRadius: '12px',
                      padding: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{
                        fontSize: '16px',
                        fontWeight: '600',
                        color: '#fff',
                        marginBottom: '4px'
                      }}>
                        {group.name}
                      </div>
                      <div style={{
                        fontSize: '13px',
                        color: 'rgba(255, 255, 255, 0.6)'
                      }}>
                        {group.members.length} members • {group.activeBets} active bets
                        {isCreator && (
                          <span style={{ color: '#FF7733', marginLeft: '8px' }}>
                            (Creator)
                          </span>
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {isCreator ? (
                        <button
                          onClick={() => {
                            if (confirm(`Archive "${group.name}"? This will hide it from the home page.`)) {
                              onDelete(group.id);
                            }
                          }}
                          style={{
                            background: 'rgba(239, 68, 68, 0.2)',
                            border: '1px solid rgba(239, 68, 68, 0.4)',
                            borderRadius: '8px',
                            padding: '10px',
                            color: '#EF4444',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                          title="Archive Group"
                        >
                          <Trash2 size={18} />
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            if (confirm(`Leave "${group.name}"?`)) {
                              onLeave(group.id);
                            }
                          }}
                          style={{
                            background: 'rgba(239, 68, 68, 0.2)',
                            border: '1px solid rgba(239, 68, 68, 0.4)',
                            borderRadius: '8px',
                            padding: '10px',
                            color: '#EF4444',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                          title="Leave Group"
                        >
                          <LogOut size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
