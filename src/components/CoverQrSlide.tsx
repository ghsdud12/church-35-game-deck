import { useEffect, useState } from 'react';
import Slide from '../deck/Slide';
import Reveal from '../deck/Reveal';
import { useDeck } from '../deck/DeckContext';
import { useHostGame } from '../hooks/useGameSync';
import QrCodeSvg from './QrCodeSvg';

export default function CoverQrSlide({
  nav,
  notes,
}: {
  nav?: string;
  notes?: string;
}) {
  const { isStatic } = useDeck();
  const { state, connected, activateQuestion, resetGame } = useHostGame();
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isStatic) {
      activateQuestion(null);
    }
  }, [isStatic, activateQuestion]);

  const baseUrl =
    state.publicUrl ||
    (typeof window !== 'undefined' ? window.location.origin : '');
  const joinUrl = `${baseUrl.replace(/\/+$/, '')}/play`;

  return (
    <Slide center nav={nav} notes={notes}>
      <div className="kv-board">
        {/* Top Broadcast Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span className="kv-stamp">35교구 공동체 교제 · LIVE GAME SHOW</span>
          <span className="kv-live-badge">
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                background: connected ? '#22C55E' : '#FFD60A',
              }}
            />
            현재 {state.playerCount}명 입장 완료
          </span>
        </div>

        {/* Main Split: Title + QR */}
        <div className="cover-qr-layout" style={{ paddingBlock: 'clamp(8px, 2vh, 22px)' }}>
          <div
            className="cover-qr-text"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              textAlign: 'left',
              gap: 'clamp(12px, 2vh, 20px)',
            }}
          >
            <Reveal>
              <h1
                style={{
                  fontFamily: "'Do Hyeon', 'Black Han Sans', sans-serif",
                  fontSize: 'clamp(44px, 6.4vw, 88px)',
                  lineHeight: 1.06,
                  color: '#111111',
                  margin: 0,
                  textShadow: '4px 4px 0 #FFD60A',
                }}
              >
                35교구
                <br />
                <span style={{ color: '#2454FF' }}>게임</span>{' '}
                <span style={{ color: '#FF4D2E' }}>한마당</span>
              </h1>
            </Reveal>

            <Reveal delay={0.08}>
              <p
                style={{
                  fontSize: 'clamp(17px, 2vw, 24px)',
                  fontWeight: 800,
                  color: '#111111',
                  lineHeight: 1.45,
                }}
              >
                소수결 밸런스 7문제 + 35교구 퀴즈 7문제
              </p>
              <p
                style={{
                  fontSize: 'clamp(14px, 1.4vw, 18px)',
                  fontWeight: 600,
                  color: '#3F3F46',
                  marginTop: 6,
                }}
              >
                문제는 앞쪽 큰 화면으로 보고, 답만 휴대폰으로 제출하세요!
              </p>
            </Reveal>

            <Reveal delay={0.14}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  flexWrap: 'wrap',
                  marginTop: 4,
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {!confirmReset ? (
                  <button
                    type="button"
                    className="kv-btn kv-btn-white"
                    style={{ fontSize: 15, padding: '8px 16px' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmReset(true);
                    }}
                  >
                    세션 초기화
                  </button>
                ) : (
                  <div style={{ display: 'inline-flex', gap: 8 }}>
                    <button
                      type="button"
                      className="kv-btn"
                      style={{
                        background: '#FF4D2E',
                        color: '#FFFFFF',
                        fontSize: 15,
                        padding: '8px 16px',
                      }}
                      onClick={async (e) => {
                        e.stopPropagation();
                        await resetGame(false);
                        setConfirmReset(false);
                      }}
                    >
                      전체 초기화 확인
                    </button>
                    <button
                      type="button"
                      className="kv-btn kv-btn-white"
                      style={{ fontSize: 15, padding: '8px 14px' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmReset(false);
                      }}
                    >
                      취소
                    </button>
                  </div>
                )}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#FFFFFF',
                border: '4px solid #111111',
                boxShadow: '8px 8px 0 #111111',
                padding: 'clamp(16px, 2vw, 24px)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
                maxWidth: 310,
                marginInline: 'auto',
              }}
            >
              <div
                style={{
                  width: '100%',
                  background: '#111111',
                  color: '#FFD60A',
                  padding: '6px 10px',
                  fontFamily: "'Do Hyeon', sans-serif",
                  fontSize: 18,
                  textAlign: 'center',
                }}
              >
                QR 찍고 바로 입장!
              </div>
              <QrCodeSvg value={joinUrl} size={224} />
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: '#111111',
                  wordBreak: 'break-all',
                  textAlign: 'center',
                  background: '#FFF9EB',
                  border: '2px solid #111111',
                  padding: '5px 8px',
                  width: '100%',
                }}
              >
                {joinUrl}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Footer Shortcut Hint */}
        <div
          style={{
            borderTop: '3px solid #111111',
            paddingTop: 10,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            fontFamily: 'var(--font-mono)',
            fontSize: 12.5,
            fontWeight: 700,
            color: '#3F3F46',
          }}
        >
          <span>→ / Space 다음 · F 전체화면 · G 전체목록 · P 발표자 노트</span>
          <span>PART 01 (7) + PART 02 (7) = 14 ROUNDS</span>
        </div>
      </div>
    </Slide>
  );
}
