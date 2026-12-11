import { useState } from 'react';
import { motion } from 'framer-motion';
import { usePlayerGame } from '../hooks/useGameSync';

const QUIZ_COLORS = ['#2454FF', '#FF4D2E', '#00A86B', '#7C3AED'] as const;

export default function PlayerApp() {
  const {
    saved,
    snapshot,
    connected,
    submitting,
    error,
    join,
    submitAnswer,
    leave,
  } = usePlayerGame();

  const [cell, setCell] = useState('');
  const [name, setName] = useState('');

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cell.trim() || !name.trim()) return;
    await join(cell.trim(), name.trim());
  };

  return (
    <div
      style={{
        minHeight: '100svh',
        width: '100%',
        background: '#141625',
        color: '#FFF9EB',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '18px 16px 26px',
        overflowY: 'auto',
      }}
    >
      {/* Top Studio Header */}
      <header
        style={{
          width: '100%',
          maxWidth: 440,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div
          style={{
            fontFamily: "'Do Hyeon', sans-serif",
            fontSize: 20,
            color: '#FFD60A',
            letterSpacing: '0.02em',
          }}
        >
          35교구 게임 한마당
        </div>

        {saved && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 10px',
                background: '#FFF9EB',
                color: '#111111',
                border: '2px solid #111111',
                boxShadow: '3px 3px 0 #FFD60A',
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: connected ? '#16A34A' : '#FF4D2E',
                }}
              />
              {saved.cell} · {saved.name}
            </span>
            <button
              type="button"
              onClick={leave}
              style={{
                padding: '5px 9px',
                border: '2px solid #FFF9EB',
                background: 'transparent',
                color: '#FFF9EB',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              변경
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main
        style={{
          width: '100%',
          maxWidth: 440,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingBlock: 20,
        }}
      >
        {!saved ? (
          /* 1. Join Form */
          <motion.form
            onSubmit={handleJoin}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: '#FFF9EB',
              color: '#111111',
              border: '4px solid #111111',
              boxShadow: '8px 8px 0 #FFD60A',
              padding: '26px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <span
                className="kv-stamp"
                style={{ fontSize: 14, marginBottom: 12 }}
              >
                LIVE PLAYER ENTRY
              </span>
              <h1
                style={{
                  fontFamily: "'Do Hyeon', sans-serif",
                  fontSize: 32,
                  color: '#111111',
                  margin: '8px 0 6px',
                }}
              >
                참가자 입장
              </h1>
              <p style={{ fontSize: 14.5, fontWeight: 600, color: '#3F3F46' }}>
                소속 셀과 이름을 입력해 주세요.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 14, fontWeight: 800 }}>소속 셀</span>
                <input
                  type="text"
                  required
                  maxLength={20}
                  value={cell}
                  onChange={(e) => setCell(e.target.value)}
                  placeholder="예: 3셀"
                  style={{
                    width: '100%',
                    padding: '13px 14px',
                    border: '3px solid #111111',
                    background: '#FFFFFF',
                    color: '#111111',
                    fontSize: 17,
                    fontWeight: 700,
                    fontFamily: 'var(--font-body)',
                  }}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 14, fontWeight: 800 }}>이름</span>
                <input
                  type="text"
                  required
                  maxLength={20}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 홍길동"
                  style={{
                    width: '100%',
                    padding: '13px 14px',
                    border: '3px solid #111111',
                    background: '#FFFFFF',
                    color: '#111111',
                    fontSize: 17,
                    fontWeight: 700,
                    fontFamily: 'var(--font-body)',
                  }}
                />
              </label>
            </div>

            {error && (
              <div
                style={{
                  padding: '10px 12px',
                  border: '2px solid #111111',
                  background: '#FF4D2E',
                  color: '#FFFFFF',
                  fontSize: 13.5,
                  fontWeight: 700,
                  textAlign: 'center',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !cell.trim() || !name.trim()}
              className="kv-btn kv-btn-yellow"
              style={{
                width: '100%',
                fontSize: 22,
                padding: '14px',
                opacity: !cell.trim() || !name.trim() ? 0.5 : 1,
              }}
            >
              {submitting ? '입장 중...' : '입장하기 →'}
            </button>
          </motion.form>
        ) : snapshot.activePhase === 'idle' || !snapshot.activeQuestionId ? (
          /* 2. Waiting Screen */
          <motion.div
            key="idle"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              background: '#FFF9EB',
              color: '#111111',
              border: '4px solid #111111',
              boxShadow: '8px 8px 0 #FFD60A',
              padding: '34px 22px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <span className="kv-stamp">READY · 입장 완료</span>
            <h2
              style={{
                fontFamily: "'Do Hyeon', sans-serif",
                fontSize: 28,
                color: '#111111',
                margin: 0,
              }}
            >
              앞쪽 큰 화면을 주목해 주세요!
            </h2>
            <p style={{ fontSize: 15.5, fontWeight: 600, color: '#3F3F46', lineHeight: 1.55 }}>
              진행자가 문제를 띄우면
              <br />
              여기에 선택 버튼이 자동으로 나타납니다.
            </p>
          </motion.div>
        ) : snapshot.activePhase === 'closed' ? (
          /* 3. Closed Screen (NO leaderboard shown on phone!) */
          <motion.div
            key={`closed-${snapshot.activeQuestionId}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              background: '#FFF9EB',
              color: '#111111',
              border: '4px solid #111111',
              boxShadow: '8px 8px 0 #FFD60A',
              padding: '32px 22px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <span className="kv-stamp">
              {snapshot.activeKind === 'balance'
                ? `BALANCE Q${snapshot.activePartNumber} 마감`
                : `QUIZ Q${snapshot.activePartNumber} 마감`}
            </span>

            <h2
              style={{
                fontFamily: "'Do Hyeon', sans-serif",
                fontSize: 28,
                color: '#111111',
                margin: 0,
              }}
            >
              응답이 마감되었습니다!
            </h2>

            <div
              style={{
                padding: '10px 18px',
                background: '#111111',
                color: '#FFD60A',
                fontFamily: 'var(--font-mono)',
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              내 제출:{' '}
              {snapshot.myChoice
                ? snapshot.activeKind === 'balance'
                  ? `${snapshot.myChoice} 선택`
                  : `${snapshot.myChoice}번 선택`
                : '미제출'}
            </div>

            <p style={{ fontSize: 15.5, fontWeight: 700, color: '#3F3F46', lineHeight: 1.55 }}>
              앞쪽 큰 화면에서 이번 문제 결과와
              <br />
              1~10위 순위를 확인하세요!
            </p>
          </motion.div>
        ) : snapshot.activeKind === 'balance' ? (
          /* 4. Open Balance Question — Big A / B Remote Buttons */
          <motion.div
            key={`open-${snapshot.activeQuestionId}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: '#FFF9EB',
              color: '#111111',
              border: '4px solid #111111',
              boxShadow: '8px 8px 0 #FFD60A',
              padding: '22px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              textAlign: 'center',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="kv-stamp" style={{ fontSize: 15 }}>
                BALANCE {String(snapshot.activePartNumber).padStart(2, '0')} /{' '}
                {String(snapshot.activeTotalInPart).padStart(2, '0')}
              </span>
              <span className="kv-live-badge" style={{ fontSize: 13 }}>
                소수파 +1점
              </span>
            </div>

            <p style={{ fontSize: 17, fontWeight: 800, color: '#111111' }}>
              앞쪽 큰 화면을 보고 선택하세요!
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 14,
              }}
            >
              {(['A', 'B'] as const).map((choice) => {
                const isA = choice === 'A';
                const color = isA ? '#2454FF' : '#FF4D2E';
                const selected = snapshot.myChoice === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={submitting}
                    onClick={() => submitAnswer(choice)}
                    style={{
                      minHeight: 185,
                      border: '4px solid #111111',
                      boxShadow: selected
                        ? '2px 2px 0 #111111'
                        : '6px 6px 0 #111111',
                      transform: selected ? 'translate(3px, 3px)' : 'none',
                      background: selected ? color : '#FFFFFF',
                      color: selected ? '#FFFFFF' : color,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                      cursor: 'pointer',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Black Han Sans', sans-serif",
                        fontSize: 60,
                        lineHeight: 1,
                      }}
                    >
                      {choice}
                    </span>
                    <span
                      style={{
                        padding: '3px 10px',
                        background: selected ? '#FFD60A' : '#111111',
                        color: selected ? '#111111' : '#FFFFFF',
                        fontSize: 13.5,
                        fontWeight: 800,
                      }}
                    >
                      {selected ? '선택 완료!' : '터치 선택'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                minHeight: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 800,
                color: snapshot.myChoice ? '#15803D' : '#3F3F46',
              }}
            >
              {error
                ? error
                : snapshot.myChoice
                ? `${snapshot.myChoice} 제출 완료! 마감 전까지 변경 가능합니다.`
                : '더 적은 사람이 고를 것 같은 쪽을 선택해 보세요.'}
            </div>
          </motion.div>
        ) : (
          /* 5. Open Quiz Question — Big 1 / 2 / 3 / 4 Remote Buttons */
          <motion.div
            key={`open-${snapshot.activeQuestionId}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: '#FFF9EB',
              color: '#111111',
              border: '4px solid #111111',
              boxShadow: '8px 8px 0 #FFD60A',
              padding: '22px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              textAlign: 'center',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="kv-stamp" style={{ fontSize: 15 }}>
                QUIZ {String(snapshot.activePartNumber).padStart(2, '0')} /{' '}
                {String(snapshot.activeTotalInPart).padStart(2, '0')}
              </span>
              <span className="kv-live-badge" style={{ fontSize: 13 }}>
                정답 +1점
              </span>
            </div>

            <p style={{ fontSize: 17, fontWeight: 800, color: '#111111' }}>
              앞쪽 큰 화면의 보기를 보고 번호를 누르세요!
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 14,
              }}
            >
              {(['1', '2', '3', '4'] as const).map((num, idx) => {
                const color = QUIZ_COLORS[idx];
                const selected = snapshot.myChoice === num;
                return (
                  <button
                    key={num}
                    type="button"
                    disabled={submitting}
                    onClick={() => submitAnswer(num)}
                    style={{
                      minHeight: 126,
                      border: '4px solid #111111',
                      boxShadow: selected
                        ? '2px 2px 0 #111111'
                        : '6px 6px 0 #111111',
                      transform: selected ? 'translate(3px, 3px)' : 'none',
                      background: selected ? color : '#FFFFFF',
                      color: selected ? '#FFFFFF' : color,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      cursor: 'pointer',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Black Han Sans', sans-serif",
                        fontSize: 48,
                        lineHeight: 1,
                      }}
                    >
                      {num}
                    </span>
                    <span
                      style={{
                        padding: '2px 9px',
                        background: selected ? '#FFD60A' : '#111111',
                        color: selected ? '#111111' : '#FFFFFF',
                        fontSize: 12.5,
                        fontWeight: 800,
                      }}
                    >
                      {selected ? '선택됨' : `${num}번`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                minHeight: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 800,
                color: snapshot.myChoice ? '#15803D' : '#3F3F46',
              }}
            >
              {error
                ? error
                : snapshot.myChoice
                ? `${snapshot.myChoice}번 제출 완료! 마감 전까지 변경 가능합니다.`
                : '정답 번호 하나를 선택해 주세요.'}
            </div>
          </motion.div>
        )}
      </main>

      <footer
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: '#94A3B8',
          textAlign: 'center',
        }}
      >
        순위는 앞쪽 메인 화면에서만 공개됩니다
      </footer>
    </div>
  );
}
