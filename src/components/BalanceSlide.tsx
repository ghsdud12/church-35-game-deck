import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Slide from '../deck/Slide';
import Reveal from '../deck/Reveal';
import { useDeck } from '../deck/DeckContext';
import { useHostGame } from '../hooks/useGameSync';
import type { BalanceQuestion } from '../data/gameData';

export default function BalanceSlide({
  round,
  resultSlideNumber,
  nav,
  notes,
}: {
  round: BalanceQuestion;
  resultSlideNumber: number;
  nav?: string;
  notes?: string;
}) {
  const { isStatic } = useDeck();
  const { state, activateQuestion, closeQuestion } = useHostGame();

  useEffect(() => {
    if (!isStatic) {
      activateQuestion(round.id);
    }
  }, [isStatic, round.id, activateQuestion]);

  const closed = state.closedResults[round.id];
  const responseCount = state.responseCounts[round.id] ?? 0;
  const pctResponded =
    state.playerCount > 0
      ? Math.min(100, Math.round((responseCount / state.playerCount) * 100))
      : 0;

  const handleCloseAndGo = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!closed) {
      await closeQuestion(round.id);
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
            PART 01 · BALANCE {String(round.partNumber).padStart(2, '0')} /{' '}
            {String(round.totalInPart).padStart(2, '0')} · {round.category}
          </span>
          <span className="kv-live-badge">
            {closed
              ? `마감 완료 · ${closed.totalResponses}명 응답`
              : `LIVE ${responseCount} / ${state.playerCount}명 응답 (${pctResponded}%)`}
          </span>
        </div>

        {/* Main A vs B Arena (Question ONLY — results live on the next slide!) */}
        <Reveal>
          <div className="balance-arena" style={{ marginBlock: 'clamp(4px, 1.5vh, 14px)' }}>
            {/* Option A */}
            <div
              style={{
                background: '#2454FF',
                color: '#FFFFFF',
                border: '4px solid #111111',
                boxShadow: '8px 8px 0 #111111',
                padding: 'clamp(24px, 3.2vw, 44px) clamp(18px, 2.5vw, 32px)',
                minHeight: 'clamp(200px, 38vh, 340px)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                position: 'relative',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: 14,
                  left: 14,
                  background: '#111111',
                  color: '#FFD60A',
                  padding: '4px 12px',
                  fontFamily: "'Black Han Sans', sans-serif",
                  fontSize: 'clamp(18px, 2vw, 24px)',
                }}
              >
                A
              </span>
              <h2
                style={{
                  fontFamily: "'Do Hyeon', sans-serif",
                  fontSize: 'clamp(28px, 3.8vw, 54px)',
                  lineHeight: 1.22,
                  color: '#FFFFFF',
                  margin: 0,
                  maxWidth: '14ch',
                  textShadow: '3px 3px 0 rgba(0, 0, 0, 0.32)',
                }}
              >
                {round.optionA}
              </h2>
            </div>

            {/* Center VS Burst */}
            <div
              className="balance-vs-wrap"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2,
              }}
            >
              <div
                style={{
                  width: 'clamp(62px, 5.8vw, 82px)',
                  height: 'clamp(62px, 5.8vw, 82px)',
                  background: '#FFD60A',
                  color: '#111111',
                  border: '4px solid #111111',
                  boxShadow: '5px 5px 0 #111111',
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: "'Black Han Sans', sans-serif",
                  fontSize: 'clamp(24px, 2.6vw, 34px)',
                  transform: 'rotate(-6deg)',
                }}
              >
                VS
              </div>
            </div>

            {/* Option B */}
            <div
              style={{
                background: '#FF4D2E',
                color: '#FFFFFF',
                border: '4px solid #111111',
                boxShadow: '8px 8px 0 #111111',
                padding: 'clamp(24px, 3.2vw, 44px) clamp(18px, 2.5vw, 32px)',
                minHeight: 'clamp(200px, 38vh, 340px)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                position: 'relative',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: 14,
                  left: 14,
                  background: '#111111',
                  color: '#FFD60A',
                  padding: '4px 12px',
                  fontFamily: "'Black Han Sans', sans-serif",
                  fontSize: 'clamp(18px, 2vw, 24px)',
                }}
              >
                B
              </span>
              <h2
                style={{
                  fontFamily: "'Do Hyeon', sans-serif",
                  fontSize: 'clamp(28px, 3.8vw, 54px)',
                  lineHeight: 1.22,
                  color: '#FFFFFF',
                  margin: 0,
                  maxWidth: '14ch',
                  textShadow: '3px 3px 0 rgba(0, 0, 0, 0.32)',
                }}
              >
                {round.optionB}
              </h2>
            </div>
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
              <span>소수파 +1점 · 동률 시 모두 +1점</span>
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
                  background: '#22C55E',
                }}
              />
            </div>
          </div>

          <button
            type="button"
            className="kv-btn"
            onClick={handleCloseAndGo}
          >
            {closed ? '결과 페이지로 이동 →' : '마감하고 결과 페이지로 →'}
          </button>
        </div>
      </div>
    </Slide>
  );
}
