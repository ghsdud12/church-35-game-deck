import { motion } from 'framer-motion';
import Slide from '../deck/Slide';
import { useHostGame } from '../hooks/useGameSync';
import type { GameQuestion } from '../data/gameData';

export default function ResultSlide({
  question,
  nav,
  notes,
}: {
  question: GameQuestion;
  nav?: string;
  notes?: string;
}) {
  const { state, closeQuestion, reopenQuestion } = useHostGame();
  const closed = state.closedResults[question.id];

  const isBalance = question.kind === 'balance';
  const countA = closed?.counts?.A ?? 0;
  const countB = closed?.counts?.B ?? 0;
  const total = closed?.totalResponses ?? 0;
  const pctA = total > 0 ? Math.round((countA / total) * 100) : 50;
  const pctB = total > 0 ? 100 - pctA : 50;

  // Build concise result banner copy
  let bannerBg = '#2454FF';
  let bannerText = '';
  let bannerRight = '';

  if (closed) {
    if (isBalance) {
      if (closed.isTie) {
        bannerBg = '#111111';
        bannerText = `50:50 동률! A·B 선택자 모두 +1점`;
      } else if (closed.winningChoices[0] === 'A') {
        bannerBg = '#2454FF';
        bannerText = `소수파 승리 · A ${question.optionA} (+1점)`;
      } else if (closed.winningChoices[0] === 'B') {
        bannerBg = '#FF4D2E';
        bannerText = `소수파 승리 · B ${question.optionB} (+1점)`;
      } else {
        bannerBg = '#111111';
        bannerText = '응답자가 없습니다';
      }
      bannerRight = `A ${countA}명 (${pctA}%) : B ${countB}명 (${pctB}%)`;
    } else {
      const correctIdx = Number(question.correctOption) - 1;
      const correctLabel = question.options[correctIdx];
      const correctCount = closed.counts[question.correctOption] ?? 0;
      const correctPct =
        total > 0 ? Math.round((correctCount / total) * 100) : 0;
      bannerBg = '#00A86B';
      bannerText = `정답 ${question.correctOption}번 · ${correctLabel}`;
      bannerRight = `정답자 ${correctCount}명 / ${total}명 (${correctPct}%)`;
    }
  }

  const cumulativeVisible = closed ? closed.leaderboardTop10.slice(0, 10) : [];
  const cumulativeExtra = closed
    ? Math.max(0, closed.leaderboardTop10.length - cumulativeVisible.length)
    : 0;

  return (
    <Slide center nav={nav} notes={notes}>
      <div className="kv-board" style={{ gap: 'clamp(10px, 1.5vh, 16px)' }}>
        {/* Header Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <span className="kv-stamp">
            {isBalance
              ? `BALANCE ${String(question.partNumber).padStart(2, '0')} 결과`
              : `QUIZ ${String(question.partNumber).padStart(2, '0')} 결과`}
          </span>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <span className="kv-live-badge">
              {question.order} / 14번 · 총 {state.playerCount}명 참여 중
            </span>
            {closed && (
              <button
                type="button"
                className="kv-btn kv-btn-white"
                style={{ fontSize: 13.5, padding: '6px 12px', boxShadow: '3px 3px 0 #111111' }}
                onClick={(e) => {
                  e.stopPropagation();
                  reopenQuestion(question.id);
                }}
              >
                다시 열기
              </button>
            )}
          </div>
        </div>

        {!closed ? (
          /* If presenter jumped here before closing */
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#FFFFFF',
              border: '4px solid #111111',
              boxShadow: '6px 6px 0 #111111',
              padding: '48px 24px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <h3
              style={{
                fontFamily: "'Do Hyeon', sans-serif",
                fontSize: 30,
                color: '#111111',
                margin: 0,
              }}
            >
              아직 {question.order}번 문제가 마감되지 않았습니다!
            </h3>
            <p style={{ fontSize: 16, fontWeight: 600, color: '#3F3F46' }}>
              현재 {state.responseCounts[question.id] ?? 0} / {state.playerCount}명
              응답 완료
            </p>
            <button
              type="button"
              className="kv-btn kv-btn-yellow"
              onClick={(e) => {
                e.stopPropagation();
                closeQuestion(question.id);
              }}
            >
              지금 마감하고 결과·순위 공개
            </button>
          </div>
        ) : (
          <>
            {/* Result Summary Banner + Split Bar */}
            <div
              style={{
                background: bannerBg,
                color: '#FFFFFF',
                border: '4px solid #111111',
                boxShadow: '6px 6px 0 #111111',
                padding: 'clamp(10px, 1.4vw, 15px) clamp(14px, 2vw, 20px)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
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
                <span
                  style={{
                    fontFamily: "'Do Hyeon', sans-serif",
                    fontSize: 'clamp(19px, 2.2vw, 28px)',
                    color: '#FFFFFF',
                  }}
                >
                  {bannerText}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'clamp(13px, 1.25vw, 16px)',
                    fontWeight: 800,
                    background: '#111111',
                    color: '#FFD60A',
                    padding: '4px 12px',
                  }}
                >
                  {bannerRight}
                </span>
              </div>

              {isBalance ? (
                <div
                  style={{
                    width: '100%',
                    height: 10,
                    border: '2px solid #111111',
                    background: '#FFFFFF',
                    display: 'flex',
                    overflow: 'hidden',
                  }}
                >
                  <motion.div
                    initial={{ width: '50%' }}
                    animate={{ width: `${pctA}%` }}
                    transition={{ duration: 0.4 }}
                    style={{ height: '100%', background: '#FFD60A' }}
                  />
                  <motion.div
                    initial={{ width: '50%' }}
                    animate={{ width: `${pctB}%` }}
                    transition={{ duration: 0.4 }}
                    style={{ height: '100%', background: '#111111' }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    fontSize: 'clamp(13px, 1.2vw, 15px)',
                    fontWeight: 700,
                    color: '#FFF9EB',
                  }}
                >
                  {question.explanation}
                </div>
              )}
            </div>

            {/* Dual Side-by-Side TOP 10: LEFT = This Round 1~10, RIGHT = Cumulative 1~10 */}
            <div className="kv-dual-lb">
              {/* LEFT: 이번 문제 득점자 1~10위 */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: '3px solid #111111',
                  boxShadow: '6px 6px 0 #111111',
                  padding: '12px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  textAlign: 'left',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    borderBottom: '3px solid #111111',
                    paddingBottom: 6,
                    marginBottom: 2,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Do Hyeon', sans-serif",
                      fontSize: 'clamp(17px, 1.7vw, 22px)',
                      color: '#2454FF',
                    }}
                  >
                    이번 문제 득점자 1~10위
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#52525B',
                    }}
                  >
                    빠른 제출순 · 총 {closed.roundWinnerCount}명 득점
                  </span>
                </div>

                {closed.roundTop10.length === 0 ? (
                  <div
                    style={{
                      padding: '26px 10px',
                      textAlign: 'center',
                      color: '#52525B',
                      fontWeight: 700,
                    }}
                  >
                    이번 문제 득점자가 없습니다
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {closed.roundTop10.map((entry) => (
                      <div
                        key={entry.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '5px 8px',
                          background: entry.rank === 1 ? '#FFD60A' : '#FAFAFA',
                          border:
                            entry.rank === 1
                              ? '2px solid #111111'
                              : '1px solid #E4E4E7',
                          fontSize: 'clamp(13px, 1.25vw, 15.5px)',
                          fontWeight: 700,
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <span
                            style={{
                              minWidth: 34,
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 800,
                              color: entry.rank <= 3 ? '#111111' : '#52525B',
                            }}
                          >
                            {entry.rank}위
                          </span>
                          <span style={{ color: '#111111', fontWeight: 800 }}>
                            {entry.name}
                          </span>
                          <span style={{ fontSize: '0.86em', color: '#52525B' }}>
                            {entry.cell}
                          </span>
                        </span>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.88em',
                            fontWeight: 800,
                            color: '#15803D',
                          }}
                        >
                          {entry.elapsedSec.toFixed(1)}초 · +1
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* RIGHT: 전체 누적 순위 1~10위 */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: '3px solid #111111',
                  boxShadow: '6px 6px 0 #111111',
                  padding: '12px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  textAlign: 'left',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    borderBottom: '3px solid #111111',
                    paddingBottom: 6,
                    marginBottom: 2,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Do Hyeon', sans-serif",
                      fontSize: 'clamp(17px, 1.7vw, 22px)',
                      color: '#FF4D2E',
                    }}
                  >
                    전체 누적 순위 1~10위
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#52525B',
                    }}
                  >
                    공동 순위 · {question.order}문제 합산
                  </span>
                </div>

                {cumulativeVisible.length === 0 ? (
                  <div
                    style={{
                      padding: '26px 10px',
                      textAlign: 'center',
                      color: '#52525B',
                      fontWeight: 700,
                    }}
                  >
                    아직 참가자가 없습니다
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {cumulativeVisible.map((entry) => (
                      <div
                        key={entry.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '5px 8px',
                          background: entry.rank === 1 ? '#FFD60A' : '#FAFAFA',
                          border:
                            entry.rank === 1
                              ? '2px solid #111111'
                              : '1px solid #E4E4E7',
                          fontSize: 'clamp(13px, 1.25vw, 15.5px)',
                          fontWeight: 700,
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <span
                            style={{
                              minWidth: 34,
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 800,
                              color: entry.rank <= 3 ? '#111111' : '#52525B',
                            }}
                          >
                            {entry.rank}위
                          </span>
                          <span style={{ color: '#111111', fontWeight: 800 }}>
                            {entry.name}
                          </span>
                          <span style={{ fontSize: '0.86em', color: '#52525B' }}>
                            {entry.cell}
                          </span>
                        </span>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            fontFamily: 'var(--font-mono)',
                            fontWeight: 800,
                          }}
                        >
                          {entry.lastDelta > 0 && (
                            <span
                              style={{
                                fontSize: '0.78em',
                                padding: '1px 5px',
                                background: '#111111',
                                color: '#22C55E',
                              }}
                            >
                              +1
                            </span>
                          )}
                          <span style={{ color: '#111111' }}>{entry.score}점</span>
                        </span>
                      </div>
                    ))}
                    {cumulativeExtra > 0 && (
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: '#52525B',
                          textAlign: 'right',
                          paddingTop: 2,
                        }}
                      >
                        + 공동 순위권 {cumulativeExtra}명 더 있음
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </Slide>
  );
}
