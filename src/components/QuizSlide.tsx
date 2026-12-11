import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Slide from '../deck/Slide';
import Reveal from '../deck/Reveal';
import { useDeck } from '../deck/DeckContext';
import { useHostGame } from '../hooks/useGameSync';
import type { QuizQuestion } from '../data/gameData';

const OPTION_COLORS = ['#2454FF', '#FF4D2E', '#00A86B', '#7C3AED'] as const;

export default function QuizSlide({
  quiz,
  resultSlideNumber,
  nav,
  notes,
}: {
  quiz: QuizQuestion;
  resultSlideNumber: number;
  nav?: string;
  notes?: string;
}) {
  const { isStatic } = useDeck();
  const { state, activateQuestion, closeQuestion } = useHostGame();

  useEffect(() => {
    if (!isStatic) {
      activateQuestion(quiz.id);
    }
  }, [isStatic, quiz.id, activateQuestion]);

  const closed = state.closedResults[quiz.id];
  const responseCount = state.responseCounts[quiz.id] ?? 0;
  const pctResponded =
    state.playerCount > 0
      ? Math.min(100, Math.round((responseCount / state.playerCount) * 100))
      : 0;

  const handleCloseAndGo = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!closed) {
      await closeQuestion(quiz.id);
    }
    window.location.hash = `#${resultSlideNumber}`;
  };

  return (
    <Slide center nav={nav} notes={notes}>
      <div className="kv-board">
        {/* Top Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span className="kv-stamp">
            PART 02 · QUIZ {String(quiz.partNumber).padStart(2, '0')} /{' '}
            {String(quiz.totalInPart).padStart(2, '0')} · {quiz.category}
          </span>
          <span className="kv-live-badge">
            {closed
              ? `마감 완료 · ${closed.totalResponses}명 응답`
              : `LIVE ${responseCount} / ${state.playerCount}명 응답 (${pctResponded}%)`}
          </span>
        </div>

        {/* Question Headline */}
        <Reveal>
          <div
            style={{
              background: '#FFFFFF',
              border: '4px solid #111111',
              boxShadow: '6px 6px 0 #111111',
              padding: 'clamp(16px, 2.2vw, 28px) clamp(18px, 2.6vw, 32px)',
              textAlign: 'center',
            }}
          >
            <h2
              style={{
                fontFamily: "'Do Hyeon', sans-serif",
                fontSize: 'clamp(24px, 3.2vw, 42px)',
                lineHeight: 1.28,
                color: '#111111',
                margin: 0,
              }}
            >
              {quiz.question}
            </h2>
          </div>
        </Reveal>

        {/* 4-Choice Options (Question ONLY — answer & rankings on next slide!) */}
        <Reveal delay={0.08}>
          <div className="quiz-options-grid">
            {quiz.options.map((optText, idx) => {
              const num = idx + 1;
              const bg = OPTION_COLORS[idx];
              return (
                <div
                  key={num}
                  style={{
                    background: '#FFFFFF',
                    border: '4px solid #111111',
                    boxShadow: '6px 6px 0 #111111',
                    padding: 'clamp(14px, 1.8vw, 22px) clamp(14px, 2vw, 24px)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    textAlign: 'left',
                  }}
                >
                  <span
                    style={{
                      width: 46,
                      height: 46,
                      background: bg,
                      color: '#FFFFFF',
                      border: '3px solid #111111',
                      display: 'grid',
                      placeItems: 'center',
                      fontFamily: "'Black Han Sans', sans-serif",
                      fontSize: 24,
                      flexShrink: 0,
                    }}
                  >
                    {num}
                  </span>
                  <span
                    style={{
                      fontSize: 'clamp(18px, 2vw, 26px)',
                      fontWeight: 800,
                      color: '#111111',
                      lineHeight: 1.28,
                    }}
                  >
                    {optText}
                  </span>
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* Bottom Progress & Close Action */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            background: '#FFFFFF',
            border: '3px solid #111111',
            boxShadow: '5px 5px 0 #111111',
            padding: 'clamp(12px, 1.5vw, 16px) clamp(14px, 2vw, 20px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              flex: '1 1 240px',
              display: 'flex',
              flexDirection: 'column',
              gap: 7,
              textAlign: 'left',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 14,
                fontWeight: 800,
                color: '#111111',
              }}
            >
              <span>휴대폰에서 1~4번 선택 · 정답자 +1점</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>
                {responseCount} / {state.playerCount}명 ({pctResponded}%)
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 14,
                border: '3px solid #111111',
                background: '#F4F4F5',
                overflow: 'hidden',
              }}
            >
              <motion.div
                initial={false}
                animate={{ width: `${pctResponded}%` }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                style={{
                  height: '100%',
                  background: '#FFD60A',
                }}
              />
            </div>
          </div>

          <button
            type="button"
            className="kv-btn kv-btn-yellow"
            onClick={handleCloseAndGo}
          >
            {closed ? '정답·순위 페이지로 이동 →' : '마감하고 정답·순위 공개 →'}
          </button>
        </div>
      </div>
    </Slide>
  );
}
