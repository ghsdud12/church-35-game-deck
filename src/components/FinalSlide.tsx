import { useEffect } from 'react';
import Slide from '../deck/Slide';
import { useDeck } from '../deck/DeckContext';
import { useHostGame } from '../hooks/useGameSync';

export default function FinalSlide({
  nav,
  notes,
}: {
  nav?: string;
  notes?: string;
}) {
  const { isStatic } = useDeck();
  const { state, activateQuestion } = useHostGame();

  useEffect(() => {
    if (!isStatic) {
      activateQuestion(null);
    }
  }, [isStatic, activateQuestion]);

  const entries = state.overallLeaderboardTop10.slice(0, 12);
  const extra = Math.max(0, state.overallLeaderboardTop10.length - entries.length);

  return (
    <Slide center nav={nav} notes={notes}>
      <div className="kv-board">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span className="kv-stamp">FINAL HALL OF FAME · 최종 순위</span>
          <span className="kv-live-badge">
            {state.closedCount} / 14문제 완료 · 총 {state.playerCount}명 참여
          </span>
        </div>

        <h2
          style={{
            fontFamily: "'Do Hyeon', 'Black Han Sans', sans-serif",
            fontSize: 'clamp(30px, 4vw, 52px)',
            color: '#111111',
            margin: 0,
            textAlign: 'center',
          }}
        >
          함께 웃고 나눈 35교구,{' '}
          <span style={{ color: '#FF4D2E' }}>감사합니다!</span>
        </h2>

        <div
          style={{
            background: '#FFFFFF',
            border: '4px solid #111111',
            boxShadow: '6px 6px 0 #111111',
            padding: 'clamp(14px, 2vw, 22px)',
          }}
        >
          {entries.length === 0 ? (
            <div style={{ padding: 30, textAlign: 'center', fontWeight: 700 }}>
              아직 집계된 점수가 없습니다.
            </div>
          ) : (
            <div className="lb-grid-2col">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    background: entry.rank === 1 ? '#FFD60A' : '#FAFAFA',
                    border:
                      entry.rank === 1
                        ? '3px solid #111111'
                        : '2px solid #111111',
                    boxShadow: entry.rank === 1 ? '4px 4px 0 #111111' : 'none',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        minWidth: 42,
                        padding: '3px 6px',
                        background:
                          entry.rank === 1
                            ? '#111111'
                            : entry.rank <= 3
                            ? '#2454FF'
                            : '#E4E4E7',
                        color: entry.rank <= 3 ? '#FFFFFF' : '#111111',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 14,
                        fontWeight: 800,
                        textAlign: 'center',
                      }}
                    >
                      {entry.rank}위
                    </span>
                    <span
                      style={{
                        fontSize: 'clamp(16px, 1.7vw, 22px)',
                        fontWeight: 900,
                        color: '#111111',
                      }}
                    >
                      {entry.name}
                    </span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#52525B' }}>
                      {entry.cell}
                    </span>
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'clamp(18px, 2vw, 26px)',
                      fontWeight: 900,
                      color: '#111111',
                    }}
                  >
                    {entry.score}점
                  </span>
                </div>
              ))}
            </div>
          )}
          {extra > 0 && (
            <div
              style={{
                marginTop: 10,
                textAlign: 'center',
                fontSize: 13.5,
                fontWeight: 700,
                color: '#52525B',
              }}
            >
              + 공동 순위권 {extra}명 더 있음
            </div>
          )}
        </div>
      </div>
    </Slide>
  );
}
