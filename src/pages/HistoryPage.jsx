import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  Play,
  Trash2,
  RotateCcw,
  Film,
  Search,
  AlertCircle,
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

function getAuthHeaders() {
  let token =
    localStorage.getItem('accessToken') ||
    localStorage.getItem('token') ||
    localStorage.getItem('access_token') ||
    localStorage.getItem('authToken') ||
    sessionStorage.getItem('accessToken');

  if (!token) {
    const rawUser = localStorage.getItem('user') || localStorage.getItem('auth');
    if (rawUser) {
      try {
        const parsed = JSON.parse(rawUser);
        token = parsed.accessToken || parsed.token || parsed.jwt || '';
      } catch (_) {
        // ignore JSON parse error
      }
    }
  }

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function formatDuration(totalSeconds) {
  const sec = Math.max(0, Number(totalSeconds) || 0);
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const remSec = Math.floor(sec % 60);

  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  if (mins > 0) {
    return `${mins}m ${remSec}s`;
  }
  return `${remSec}s`;
}

function formatWatchedTime(dateValue) {
  if (!dateValue) return 'Recently watched';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Recently watched';

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

function normalizeHistoryItem(item, index) {
  const videoId = item.videoId ?? item.id ?? index;
  const progressSeconds = Math.max(0, Number(item.progressSeconds ?? 0));
  const durationSeconds = Math.max(
    0,
    Number(
      item.durationSeconds ??
        (item.durationMinutes ? item.durationMinutes * 60 : 0)
    )
  );

  const computedPct =
    item.progressPercentage != null
      ? Math.min(100, Math.max(0, Number(item.progressPercentage)))
      : durationSeconds > 0
      ? Math.min(100, Math.max(0, (progressSeconds * 100) / durationSeconds))
      : 0;

  return {
    id: item.id ?? `${videoId}-${index}`,
    videoId,
    title: item.title ?? item.video?.title ?? 'Untitled',
    type: item.type ?? item.video?.type ?? 'VIDEO',
    posterUrl: item.posterUrl ?? item.video?.posterUrl ?? '',
    progressSeconds,
    durationSeconds,
    progressPercentage: Math.round(computedPct * 10) / 10,
    lastWatchedAt: item.lastWatchedAt ?? item.updatedAt ?? null,
    isCompleted: durationSeconds > 0 && progressSeconds >= durationSeconds * 0.95,
  };
}

export default function HistoryPage() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL'); // ALL | IN_PROGRESS | COMPLETED
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/library/continue-watching`, {
        headers: getAuthHeaders(),
      });

      if (res.status === 401) {
        setError('Please sign in to view your watch history.');
        setItems([]);
        return;
      }

      if (!res.ok) {
        throw new Error(`Failed to load history (${res.status})`);
      }

      const data = await res.json();
      const list = Array.isArray(data) ? data : data.content ?? data.items ?? [];
      setItems(list.map(normalizeHistoryItem));
    } catch (err) {
      setError(err.message || 'Could not load watch history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesFilter =
        filter === 'ALL'
          ? true
          : filter === 'COMPLETED'
          ? item.isCompleted
          : !item.isCompleted;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        String(item.type).toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [items, filter, searchQuery]);

  const handlePlay = (item) => {
    navigate(`/watch/${item.videoId}`, {
      state: {
        startAtSeconds: item.isCompleted ? 0 : item.progressSeconds,
        video: item,
      },
    });
  };

  const handleResetProgress = async (item) => {
    setBusyId(item.videoId);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/library/progress`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          videoId: item.videoId,
          progressSeconds: 0,
          durationSeconds: item.durationSeconds || undefined,
        }),
      });

      if (!res.ok) {
        throw new Error(`Failed to reset progress (${res.status})`);
      }

      setItems((prev) =>
        prev.map((row) =>
          row.videoId === item.videoId
            ? {
                ...row,
                progressSeconds: 0,
                progressPercentage: 0,
                isCompleted: false,
                lastWatchedAt: new Date().toISOString(),
              }
            : row
        )
      );
    } catch (err) {
      setError(err.message || 'Unable to reset progress.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveFromHistory = async (item) => {
    setBusyId(item.videoId);
    setError('');
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/library/progress/${item.videoId}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders(),
        }
      );

      
      if (!res.ok && res.status !== 404 && res.status !== 405) {
        throw new Error(`Failed to remove item (${res.status})`);
      }

      setItems((prev) => prev.filter((row) => row.videoId !== item.videoId));
    } catch (err) {
      setError(err.message || 'Unable to remove item from history.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section
      style={{
        flex: 1,
        minHeight: '100vh',
        backgroundColor: 'var(--bg)',
        color: '#fff',
        padding: '28px 32px',
        boxSizing: 'border-box',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Clock size={22} color="var(--accent)" />
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700 }}>
              Watch History
            </h1>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: '14px', color: 'var(--text-dim)' }}>
            Pick up right where you left off across movies and TV shows.
          </p>
        </div>

        {/* Search */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'var(--bg-alt)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            padding: '8px 12px',
            minWidth: '240px',
          }}
        >
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search history..."
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#fff',
              fontSize: '14px',
              width: '100%',
            }}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {[
          { key: 'ALL', label: `All (${items.length})` },
          {
            key: 'IN_PROGRESS',
            label: `In Progress (${items.filter((i) => !i.isCompleted).length})`,
          },
          {
            key: 'COMPLETED',
            label: `Watched (${items.filter((i) => i.isCompleted).length})`,
          },
        ].map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                color: active ? '#fff' : 'var(--text-dim)',
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-alt)',
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                transition: 'all 0.2s ease',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Error Banner */}
      {error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#fca5a5',
            fontSize: '14px',
            marginBottom: '20px',
          }}
        >
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '18px',
          }}
        >
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              style={{
                height: '240px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-alt)',
                border: '1px solid var(--border)',
                opacity: 0.65,
              }}
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        /* Empty State */
        <div
          style={{
            textAlign: 'center',
            padding: '56px 20px',
            backgroundColor: 'var(--bg-alt)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          <Film size={36} color="var(--text-muted)" style={{ marginBottom: '12px' }} />
          <h3 style={{ margin: '0 0 6px', fontSize: '18px' }}>No watch history found</h3>
          <p style={{ margin: '0 0 18px', fontSize: '14px', color: 'var(--text-dim)' }}>
            {searchQuery || filter !== 'ALL'
              ? 'Try clearing your search or switching filter tabs.'
              : 'Videos you start watching will appear here.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              padding: '10px 18px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: 'var(--accent)',
              color: '#fff',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Browse Catalog
          </button>
        </div>
      ) : (
        /* History Grid */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '18px',
          }}
        >
          {filteredItems.map((item) => {
            const isBusy = busyId === item.videoId;

            return (
              <article
                key={item.id}
                style={{
                  backgroundColor: 'var(--bg-alt)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Poster + Progress Bar */}
                <div
                  onClick={() => handlePlay(item)}
                  style={{
                    position: 'relative',
                    aspectRatio: '16 / 9',
                    backgroundColor: '#111',
                    cursor: 'pointer',
                    overflow: 'hidden',
                  }}
                >
                  {item.posterUrl ? (
                    <img
                      src={item.posterUrl}
                      alt={item.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <Film size={28} />
                    </div>
                  )}

                  {/* Progress Bar */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: 0,
                      height: '4px',
                      backgroundColor: 'rgba(255, 255, 255, 0.18)',
                    }}
                  >
                    <div
                      style={{
                        width: `${item.progressPercentage}%`,
                        height: '100%',
                        backgroundColor: 'var(--accent)',
                        transition: 'width 0.25s ease',
                      }}
                    />
                  </div>
                </div>

                {/* Details */}
                <div
                  style={{
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    flex: 1,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '11px',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      fontWeight: 600,
                    }}
                  >
                    <span>{item.type}</span>
                    <span>{formatWatchedTime(item.lastWatchedAt)}</span>
                  </div>

                  <h3
                    onClick={() => handlePlay(item)}
                    style={{
                      margin: 0,
                      fontSize: '15px',
                      fontWeight: 600,
                      color: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    {item.title}
                  </h3>

                  <div
                    style={{
                      fontSize: '12px',
                      color: 'var(--text-dim)',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>
                      {item.durationSeconds > 0
                        ? `${formatDuration(item.progressSeconds)} / ${formatDuration(item.durationSeconds)}`
                        : `${formatDuration(item.progressSeconds)} watched`}
                    </span>
                    <span>{item.progressPercentage}%</span>
                  </div>

                  {/* Actions */}
                  <div
                    style={{
                      display: 'flex',
                      gap: '8px',
                      marginTop: 'auto',
                      paddingTop: '6px',
                    }}
                  >
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handlePlay(item)}
                      style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-sm)',
                        border: 'none',
                        backgroundColor: 'var(--accent)',
                        color: '#fff',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <Play size={14} />
                      <span>{item.isCompleted ? 'Watch Again' : 'Resume'}</span>
                    </button>

                    <button
                      type="button"
                      title="Reset progress"
                      disabled={isBusy}
                      onClick={() => handleResetProgress(item)}
                      style={{
                        padding: '8px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        backgroundColor: 'transparent',
                        color: 'var(--text-dim)',
                        cursor: 'pointer',
                      }}
                    >
                      <RotateCcw size={14} />
                    </button>

                    <button
                      type="button"
                      title="Remove from history"
                      disabled={isBusy}
                      onClick={() => handleRemoveFromHistory(item)}
                      style={{
                        padding: '8px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        backgroundColor: 'transparent',
                        color: '#f87171',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}