import { motion } from 'framer-motion';
import type { LeaderboardEntry } from '../hooks/useGameSync';

function rankBadgeStyle(rank: number): React.CSSProperties {
  if (rank === 1) {
    return {
      background: 'linear-gradient(135deg, #F59E0B, #D97706)',
      color: '#FFFFFF',
      boxShadow: '0 6px 14px -6px rgba(217, 119, 6, 0.7)',
    };
  }
  if (rank === 2) {
    return {
      background: 'linear-gradient(135deg, #64748B, #475569)',
      color: '#FFFFFF',
    };
  }
  if (rank === 3) {
    return {
      background: 'linear-gradient(135deg, #C2410C, #9A3412)',
      color: '#FFFFFF',
    };
  }
  return {
    background: 'rgba(26, 24, 22, 0.08)',
    color: '#1A1816',
  };
}

export default function LeaderboardPanel({
  title,
  subtitle,
  entries,
  playerCount,
  onClose,
}: {
  title: string;
  subtitle?: string;
  entries: LeaderboardEntry[];
  playerCount: number;
  onClose?: () => void;
}) {
  // Show up to 12 rows cleanly (handles ties around 10th place gracefully)
  const visible = entries.slice(0, 12);
  const extraCount = Math.max(0, entries.length - visible.length);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 8 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      onClick={(e) => e.stopPropagation()}
      style={{
        width: '100%',
        maxWidth: 1040,
        marginInline: 'auto',
        background: 'var(--surface)',
        border: '2px solid rgba(217, 119, 6, 0.32)',
        borderTop: '6px solid #D97706',
        borderRadius: 'var(--radius-lg)',
        padding: 'clamp(18px, 2.6vw, 32px) clamp(16px, 2.8vw, 34px)',
        boxShadow: '0 28px 70px -28px rgba(26, 24, 22, 0.24)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'clamp(14px, 2vh, 22px)',
        textAlign: 'left',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: 'var(--font-mono)',
              fontSize: 12.5,
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: '#B45309',
              marginBottom: 4,
            }}
          >
            <span>LIVE LEADERBOARD · TOP 10</span>
            <span style={{ color: 'var(--fg-faint)' }}>
              · 총 {playerCount}명 참여 중
            </span>
          </div>
          <h3
            style={{
              fontSize: 'clamp(22px, 2.8vw, 34px)',
              fontWeight: 800,
              color: 'var(--fg)',
              margin: 0,
            }}
          >
            {title}
          </h3>
          {subtitle && (
            <p
              style={{
                fontSize: 'clamp(13px, 1.25vw, 16px)',
                color: 'var(--fg-muted)',
                marginTop: 4,
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            style={{
              padding: '9px 18px',
              borderRadius: 999,
              border: '1px solid var(--hair)',
              background: '#1A1816',
              color: '#FAF7F2',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            문제로 돌아가기
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <div
          style={{
            padding: '36px 20px',
            textAlign: 'center',
            color: 'var(--fg-muted)',
            fontSize: 17,
            fontWeight: 600,
            background: 'var(--bg)',
            borderRadius: 'var(--radius)',
          }}
        >
          아직 집계된 참가자가 없습니다.
        </div>
      ) : (
        <div className="lb-grid">
          {visible.map((entry) => (
            <div
              key={entry.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: 'clamp(10px, 1.2vw, 14px) clamp(12px, 1.5vw, 18px)',
                borderRadius: 16,
                background:
                  entry.rank === 1
                    ? 'linear-gradient(90deg, rgba(245, 158, 11, 0.14), rgba(255, 255, 255, 0.9))'
                    : 'var(--bg)',
                border:
                  entry.rank === 1
                    ? '1.5px solid rgba(217, 119, 6, 0.45)'
                    : '1px solid var(--hair)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  minWidth: 0,
                }}
              >
                <span
                  style={{
                    minWidth: 44,
                    height: 36,
                    paddingInline: 8,
                    borderRadius: 10,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 15,
                    fontWeight: 800,
                    flexShrink: 0,
                    ...rankBadgeStyle(entry.rank),
                  }}
                >
                  {entry.rank}위
                </span>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 'clamp(16px, 1.7vw, 22px)',
                      fontWeight: 800,
                      color: 'var(--fg)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {entry.name}
                  </div>
                  <div
                    style={{
                      fontSize: 'clamp(12px, 1.1vw, 14px)',
                      fontWeight: 600,
                      color: 'var(--fg-muted)',
                    }}
                  >
                    {entry.cell}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  flexShrink: 0,
                }}
              >
                {entry.lastDelta > 0 && (
                  <span
                    style={{
                      padding: '3px 8px',
                      borderRadius: 999,
                      background: 'rgba(22, 163, 74, 0.14)',
                      color: '#15803D',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 12.5,
                      fontWeight: 800,
                    }}
                  >
                    +{entry.lastDelta}
                  </span>
                )}
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'clamp(18px, 2vw, 26px)',
                    fontWeight: 800,
                    color: entry.rank === 1 ? '#B45309' : 'var(--fg)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {entry.score}점
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {extraCount > 0 && (
        <div
          style={{
            textAlign: 'center',
            fontSize: 13.5,
            fontWeight: 600,
            color: 'var(--fg-muted)',
          }}
        >
          외 공동 순위권 {extraCount}명 더 있음
        </div>
      )}
    </motion.div>
  );
}
